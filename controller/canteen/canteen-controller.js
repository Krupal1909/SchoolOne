var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models/index.js');
var Sequelize = require('sequelize');
var common = require('../../utilities/common-function.js');
const con = require('../../constant.js');
const enums = require('../../enum.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data.js');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');
const { createRazorpayOrder } = require('../webhooks/razorpay-controller.js');
const devExtremeFilters = require('../../utilities/dev-extreme-filters.js');

const menuModel = {
    Name: 'required',
    Details: 'required',
    Rate: 'required',
    StartDate: 'required',
    EndDate: 'required',
};

const GetAllMenuByStartDateAndEndDateModule = {
    StartDate: 'required',
    EndDate: 'required',
};

const cancelOrder = {
    OrderId: 'required',
};

// Manage Menu
exports.ManageCanteenMenu = async function (req, res) {
    try {
        var resMes = '';

        // validate request data

        let { isValidate, validationError } = await validator(req.body, menuModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // Check if Rate is negative
        if (req.body.Rate < 0) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: con.MENU_RATE_NEGATIVE,
            });
        }

        // Check if StartDate is greater than EndDate
        if (moment(req.body.StartDate).isAfter(moment(req.body.EndDate))) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: con.MENU_START_DATE_AFTER_END_DATE,
            });
        }

        // create object from request data

        let objToManage = new Object({
            Name: req.body.Name,
            Details: req.body.Details,
            Rate: Math.round(req.body.Rate),
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            IsPublished: req.body.IsPublished,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';

        // update menu
        if (req.body.Id) {
            // validate data before delete and update
            let errResponseData = await isAllowToDeleteAndUpdate(req.body.Id, res);
            if (errResponseData.length > 0)
                return res.json({
                    status: HttpStatusCode.MULTI_STATUS,
                    data: errResponseData,
                });

            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.CanteenMenu.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                },
            });

            resMes = objToManage.IsDeleted ? con.CANTEEN_MENU_DELETED : con.CANTEEN_MENU_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        }

        // create menu
        else {
            resMes = con.CANTEEN_MENU_CREATED;

            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.CanteenMenu.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }

        // auditLog create

        auditLog.addAuditLogs(
            AuditModules.CanteenMenu,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        // response

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Menu
exports.GetAllCanteenMenu = async function (req, res) {
    try {
        let whereCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        };

        if (req.query.IsPublished == 'true') {
            whereCond.IsPublished = true;

            const today = moment().startOf('day').format('YYYY-MM-DD');
            const tomorrow = moment().add(1, 'day').startOf('day').format('YYYY-MM-DD');

            whereCond[Op.or] = [
                {
                    StartDate: { [Op.lte]: today },
                    EndDate: { [Op.gte]: today },
                },
                { StartDate: { [Op.gte]: tomorrow } },
            ];
        }

        let responseData = await db.CanteenMenu.findAndCountAll({
            where: whereCond,
            attributes: ['Id', 'Name', 'Details', 'Rate', 'StartDate', 'EndDate', 'IsPublished'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.CanteenMenu,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Menu By Id
exports.GetCanteenMenuById = async function (req, res) {
    try {
        const responseData = await db.CanteenMenu.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.CanteenMenu,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all menu By StartDate and EndDate
exports.GetAllCanteenMenuByStartDateAndEndDate = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, GetAllMenuByStartDateAndEndDateModule);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // get all menu by startDate and endDate
        let responseData = await db.CanteenMenu.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                IsPublished: true,
                StartDate: { [Sequelize.Op.gte]: new Date(req.body.StartDate) },
                EndDate: { [Sequelize.Op.lte]: new Date(req.body.EndDate) },
            },
            attributes: ['Id', 'Name', 'Details', 'Rate', 'StartDate', 'EndDate'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        // audit log
        auditLog.addAuditLogs(
            AuditModules.CanteenMenu,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // response
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get All Orders

exports.GetAllOrders = async function (req, res) {
    try {
        let whereCond = {
            BranchId: Number(req.token.BranchId),
        };

        // Filter by menuId if provided
        if (req.query.MenuId) {
            let menuIds = req.query.MenuId.split(',').map(Number);
            whereCond.MenuId = { [Op.in]: menuIds };
        }

        let canteenOrders = await db.CanteenOrder.findAndCountAll({
            where: whereCond,
        });

        let orderIds = canteenOrders.rows.map((order) => order.Id);

        if (orderIds.length === 0) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                message: 'No Order Found.',
            });
        }

        let dateRangeCond = {};
        if (req.query.StartDate && req.query.EndDate) {
            const startDate = moment(req.query.StartDate).format('YYYY-MM-DD');
            const endDate = moment(req.query.EndDate).format('YYYY-MM-DD');
            dateRangeCond.OrderDate = { [Op.between]: [startDate, endDate] };
        }

        let responseData = await db.CanteenOrderDate.findAndCountAll({
            where: {
                CanteenOrderId: {
                    [Op.in]: orderIds,
                },
                ...dateRangeCond,
            },
            attributes: [
                'Id',
                'OrderDate',
                'Status',
                'CanteenOrderId',
                [Sequelize.col('CanteenOrder.MenuId'), 'MenuId'],
                [Sequelize.col('CanteenOrder.CanteenMenu.Name'), 'MenuName'],
                [Sequelize.col('CanteenOrder.CanteenMenu.Details'), 'MenuDetails'],
                [Sequelize.col('CanteenOrder.CanteenMenu.Rate'), 'MenuRate'],
                [Sequelize.col('CanteenOrder.UserId'), 'UserId'],
                [Sequelize.col('CanteenOrder.UserIdData.UserRoleId'), 'UserRoleId'],
                [Sequelize.col('CanteenOrder.Amount'), 'Amount'],
                [Sequelize.col('CanteenOrder.Status'), 'OrderPaymentStatus'],
                [Sequelize.col('CanteenOrder.StudentAcademicYearMappingId'), 'StudentAcademicYearMappingId'],
                [Sequelize.col('CanteenOrder.BranchId'), 'BranchId'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('CanteenOrder.UserIdData.FirstName'),
                        ' ',
                        Sequelize.col('CanteenOrder.UserIdData.LastName')
                    ),
                    'OrderUserName',
                ],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('CanteenOrder.StudentAcademicYearMapping.Student.FirstName'),
                        ' ',
                        Sequelize.col('CanteenOrder.StudentAcademicYearMapping.Student.LastName')
                    ),
                    'StudentUserName',
                ],
            ],
            include: [
                {
                    model: db.CanteenOrder,
                    attributes: ['Id', 'MenuId', 'UserId', 'Amount', 'Status', 'StudentAcademicYearMappingId'],
                    include: [
                        {
                            model: db.CanteenMenu,
                            attributes: ['Name', 'Details', 'Rate'],
                        },
                        {
                            model: db.User,
                            as: 'UserIdData',
                            attributes: [],
                        },
                        {
                            model: db.StudentAcademicYearMapping,
                            attributes: [],
                            include: [
                                {
                                    model: db.Student,
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                },
            ],
            order: [['Id', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.CanteenOrder,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function isAllowToDeleteAndUpdate(Id, res) {
    try {
        let errResponseData = [];

        // Validate menu
        let dbMenuConflict = await db.CanteenOrder.findAll({
            where: {
                MenuId: Number(Id),
            },
        });

        if (dbMenuConflict.length > 0) {
            errResponseData.push(con.ERR_CANTEEN_MENU_ASSOCIATED_ORDER.replace('ORDERID', dbMenuConflict.map((e) => e.Id).join(', ')));
        }

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// Get All Menu Name

exports.GetAllMenuName = async function (req, res) {
    try {
        let responseData = await db.CanteenMenu.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsPublished: true,
            },
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.CanteenMenu,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Canteen Order

const placeCanteenOrderModule = {
    MenuId: 'required',
    Dates: 'required',
};

exports.PlaceCanteenOrder = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, placeCanteenOrderModule);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // Check menu exists
        const menu = await db.CanteenMenu.findOne({
            where: {
                Id: Number(req.body.MenuId),
                IsPublished: true,
            },
            transaction,
        });

        if (!menu) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.CANTEEN_MENU_NOT_FOUND,
            });
        }

        const now = moment.utc();
        // const today = now.format('YYYY-MM-DD');
        const tomorrow = now.clone().add(1, 'day').format('YYYY-MM-DD');
        const endDate = moment.utc(menu.EndDate);

        let availableDates = [];
        let currentDate = moment.utc().add(1, 'day');

        while (currentDate.isSameOrBefore(endDate, 'day')) {
            availableDates.push(currentDate.format('YYYY-MM-DD'));
            currentDate.add(1, 'day');
        }

        // If current UTC time is after 11:30, remove tomorrow from available dates
        const cutoffTime = moment.utc().set({ hour: 12, minute: 30, second: 0, millisecond: 0 });
        if (now.isSameOrAfter(cutoffTime)) {
            availableDates = availableDates.filter((date) => date !== tomorrow);
        }

        let start = menu.StartDate;
        let end = menu.EndDate;

        var holidayDates = await holidayDate(req, start, end);
        const holidayBlockedDates = req.body.Dates.filter((date) => holidayDates.includes(date));
        if (holidayBlockedDates.length > 0) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: `Orders cannot be placed on holiday(s): ${holidayBlockedDates.join(', ')}`,
            });
        }

        // Validate requested dates against available dates
        const invalidDates = req.body.Dates.filter((date) => !availableDates.includes(date));
        if (invalidDates.length > 0) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: `The following date(s) are no longer available for ordering : ${invalidDates.join(', ')}`,
            });
        }

        // Check if any of the requested dates are already booked for meal
        const existingOrders = await db.CanteenOrderDate.findAll({
            where: {
                OrderDate: req.body.Dates, // Check for requested dates
            },
            include: [
                {
                    model: db.CanteenOrder,
                    where: {
                        UserId: Number(req?.token?.StudentUserId ? req?.token?.StudentUserId : req.token.UserId),
                        MenuId: Number(req.body.MenuId),
                        BranchId: Number(req.token.BranchId),
                        Status: { [Op.in]: [enums.CanteenPaymentStatus.Paid.value, enums.CanteenPaymentStatus.Processing.value] },
                    },
                },
            ],
            transaction,
        });

        if (existingOrders.length > 0) {
            const bookedDates = existingOrders.map((order) => order.OrderDate).join(', ');
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.CONFLICT).json({
                status: HttpStatusCode.CONFLICT,
                data: con.ERR_CANTEEN_ORDER_ALREADY_BOOKED.replaceAll('BOOKEDDATES', bookedDates),
            });
        }

        // Calculate total amount
        const totalAmount = req.body.Dates.length * menu.Rate;

        //Razorpay Order Create
        const { Order, RazorpayConfig, dbRazorPayPayment, ...restRazorpay } = await createRazorpayOrder(
            req,
            totalAmount,
            enums.RazorpayOrderType.Canteen,
            { RazorPayCredentialType: enums.RazorPayCredentialType.Canteen },
            transaction
        );

        if (restRazorpay.status != HttpStatusCode.OK) {
            await common.rollbackTransaction(transaction);
            return res.status(restRazorpay.status).json({
                status: restRazorpay.status,
                data: restRazorpay.message,
            });
        }

        // Create order object
        let objToCreate = {
            MenuId: Number(req.body.MenuId),
            BranchId: Number(req.token.BranchId),
            StudentAcademicYearMappingId: Number(req.token.StudentAcademicYearMappingId)
                ? Number(req.token.StudentAcademicYearMappingId)
                : null,
            UserId: Number(req?.token?.StudentUserId ? req?.token?.StudentUserId : req.token.UserId),
            Amount: totalAmount,
            RazorPayPaymentId: dbRazorPayPayment.Id,
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
            UpdatedBy: req.token.UserId,
            UpdatedOn: moment().format(),
        };
        // Create canteen order
        const canteenOrder = await db.CanteenOrder.create(objToCreate, { transaction });

        // Prepare order dates for bulk insertion
        const orders = req.body.Dates.map((date) => ({
            CanteenOrderId: canteenOrder.Id,
            OrderDate: date,
        }));

        // Insert all order dates
        await db.CanteenOrderDate.bulkCreate(orders, { transaction });

        auditLog.addAuditLogs(
            AuditModules.CanteenOrder,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        await transaction.commit();

        // response
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            Order: Order,
            RazorpayConfig: RazorpayConfig,
            dbRazorPayPayment: dbRazorPayPayment,
            data: con.CANTEEN_ORDER_CREATED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

//getCanteenMenuForPlaceOrderById
exports.GetCanteenMenuForPlaceOrderById = async function (req, res) {
    try {
        // get canteen menu
        const responseData = await db.CanteenMenu.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            raw: true,
        });

        // Filter Booked Order Date
        const BookedDates = await db.CanteenOrder.findAll({
            where: {
                MenuId: Number(req.params.id),
                UserId: Number(req?.token?.StudentUserId ? req?.token?.StudentUserId : req.token.UserId),
                BranchId: Number(req.token.BranchId),
                Status: enums.CanteenPaymentStatus.Paid.value,
            },
            include: [
                {
                    model: db.CanteenOrderDate,
                    attributes: ['OrderDate'],
                },
            ],
            attributes: [],
        });

        const orderDates = BookedDates.flatMap((order) => order.CanteenOrderDates.map((date) => date.OrderDate));

        const receivedOrders = await db.CanteenOrderDate.findAll({
            where: {
                Status: enums.CanteenAttendanceStatus.Recieved.value,
            },
            attributes: ['Id', 'CanteenOrderId', 'OrderDate', 'Status'],
            include: [
                {
                    model: db.CanteenOrder,
                    attributes: [],
                    where: {
                        MenuId: Number(req.params.id),
                        UserId: Number(req?.token?.StudentUserId ? req?.token?.StudentUserId : req.token.UserId),
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });

        const receivedOrderDates = receivedOrders.map((order) => order.OrderDate);

        const razorPayMerchantName = await db.RazorPayCredentials.findOne({
            where: {
                InstituteId: req.token.InstituteId,
                RazorPayCredentialType: enums.RazorPayCredentialType.Canteen,
            },
            attributes: ['MerchantName'],
        });

        let start = responseData.StartDate;
        let end = responseData.EndDate;

        var holidayDates = await holidayDate(req, start, end);
        // const now = moment.utc();
        // const today = now.format('YYYY-MM-DD');
        // const tomorrow = now.add(1, 'day').format('YYYY-MM-DD');
        // const endDate = moment(responseData.EndDate);

        // // Generate available order dates
        // let availableDates = [];
        // let currentDate = moment.utc().add(1, 'day'); // Start from tomorrow

        // while (currentDate.format('YYYY-MM-DD') <= endDate.format('YYYY-MM-DD')) {
        //     availableDates.push(currentDate.format('YYYY-MM-DD'));
        //     currentDate.add(1, 'day');
        // }

        // // If today is the day before the first available order date, check the time
        // if (now.hours() >= 11 && now.minutes() >= 30) {
        //     availableDates = availableDates.filter((date) => date !== tomorrow);
        // }

        //audit log
        auditLog.addAuditLogs(
            AuditModules.CanteenMenu,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // response
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData,
            // availableDates: availableDates,
            holidayDates: holidayDates,
            bookedOrderDates: orderDates,
            receivedOrders: receivedOrderDates,
            razorPayMerchantName: razorPayMerchantName,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllCanteenOrders = async function (req, res) {
    try {
        let menuFilter = {};
        let orderDateFilter = {};

        if (req.query.MenuId) {
            let menuIds = req.query.MenuId.split(',').map(Number);
            menuFilter.MenuId = { [Op.in]: menuIds };
        }

        if (req.query.OrderDate) {
            orderDateFilter.OrderDate = req.query.OrderDate;
        }

        let responseData = await db.CanteenOrderDate.findAndCountAll({
            where: orderDateFilter,
            attributes: [
                'Id',
                'OrderDate',
                'Status',
                'CanteenOrderId',
                [Sequelize.col('CanteenOrder.MenuId'), 'MenuId'],
                [Sequelize.col('CanteenOrder.CanteenMenu.Name'), 'MenuName'],
                [Sequelize.col('CanteenOrder.UserId'), 'UserId'],
                [Sequelize.col('CanteenOrder.StudentAcademicYearMappingId'), 'StudentAcademicYearMappingId'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('CanteenOrder.UserIdData.FirstName'),
                        ' ',
                        Sequelize.col('CanteenOrder.UserIdData.LastName')
                    ),
                    'OrderUserName',
                ],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('CanteenOrder.StudentAcademicYearMapping.Student.FirstName'),
                        ' ',
                        Sequelize.col('CanteenOrder.StudentAcademicYearMapping.Student.LastName')
                    ),
                    'StudentUserName',
                ],
                [Sequelize.col('CanteenOrder.Amount'), 'Amount'],
                [Sequelize.col('CanteenOrder.Status'), 'PaymentStatus'],
                [Sequelize.col('CanteenOrder.StudentAcademicYearMapping.Class.Name'), 'Class Name'],
                [Sequelize.col('CanteenOrder.BranchId'), 'BranchId'],
                [Sequelize.col('CanteenOrder.CanteenMenu.Details'), 'MenuDetails'],
                [Sequelize.col('CanteenOrder.CanteenMenu.Rate'), 'MenuRate'],
            ],
            include: [
                {
                    model: db.CanteenOrder,
                    where: { Status: enums.CanteenPaymentStatus.Processing.value, ...menuFilter, BranchId: Number(req.token.BranchId) },
                    attributes: [],
                    include: [
                        {
                            model: db.CanteenMenu,
                            attributes: [],
                        },
                        {
                            model: db.User,
                            as: 'UserIdData',
                            attributes: [],
                        },
                        {
                            model: db.StudentAcademicYearMapping,
                            attributes: [],
                            include: [
                                {
                                    model: db.Student,
                                    attributes: [],
                                },
                                {
                                    model: db.Class,
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                },
            ],
        });

        responseData = JSON.parse(JSON.stringify(responseData));

        auditLog.addAuditLogs(
            AuditModules.CanteenMenu,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.UpdateAttendanceStatus = async function (req, res) {
    try {
        const { Ids } = req.body;

        if (!Ids || Ids.length === 0) {
            return res.status(400).json({ status: 400, message: 'No IDs provided' });
        }

        await db.CanteenOrderDate.update({ Status: 2 }, { where: { Id: { [Op.in]: Ids.map(Number) } } });

        auditLog.addAuditLogs(
            AuditModules.CanteenMenu,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: con.CANTEEN_ATTENDANCE_UPDATED_SUCCESSFULLY,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//DevExtreme Server Side Filtering

exports.GetAllCanteenMenuDevExtreme = async function (req, res) {
    try {
        const columnOptions = {};

        const modelIncludes = [];

        const attributes = ['Id', 'Name', 'Details', 'Rate', 'StartDate', 'EndDate', 'IsPublished'];

        var responseObj;
        if (req.body) {
            responseObj = await devExtremeFilters.devExtremeFilters(
                req.body,
                db.CanteenMenu.name,
                modelIncludes,
                columnOptions,
                attributes
            );
        }

        const canteenMenuCount = await db.CanteenMenu.count({
            where: {
                ...responseObj.dxCondition,
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            include: responseObj.includeWithoutAttributes,
        });

        let dbCanteenMenu = await db.CanteenMenu.findAll({
            where: {
                ...responseObj.dxCondition,
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            include: responseObj.include,
            attributes: responseObj.attributes,
            order: responseObj.order,
            group: responseObj.group,
            offset: responseObj.offset,
            limit: responseObj.limit,
            subQuery: false,
        });

        dbCanteenMenu = JSON.parse(JSON.stringify(dbCanteenMenu));

        // formatting for grouped
        if (req.body.group) {
            dbCanteenMenu = await devExtremeFilters.formattingGroupedData(req.body.group, dbCanteenMenu);
        }

        auditLog.addAuditLogs(
            AuditModules.CanteenMenu,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: dbCanteenMenu,
            total: canteenMenuCount,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllOrdersDevExtreme = async function (req, res) {
    try {
        const { customFilters, skip = 0, take } = req.body;

        // Filters
        let menuFilter = {};
        let dateFilter = {};

        if (customFilters?.StartDate && customFilters?.EndDate) {
            const startDate = moment(customFilters.StartDate).format('YYYY-MM-DD');
            const endDate = moment(customFilters.EndDate).format('YYYY-MM-DD');
            dateFilter.OrderDate = { [Op.between]: [startDate, endDate] };
        }

        if (customFilters?.MenuIds?.length > 0) {
            const menuIds = Array.isArray(customFilters.MenuIds)
                ? customFilters.MenuIds.map(Number)
                : customFilters.MenuIds.split(',').map(Number);
            menuFilter.MenuId = { [Op.in]: menuIds };
        }

        // DevExtreme Column Mapping
        const columnOptions = {
            OrderDates: {
                value: db.Sequelize.literal(`(
                    SELECT STRING_AGG(CONVERT(VARCHAR, cod.OrderDate, 23), ', ')
                    FROM CanteenOrderDate cod
                    WHERE cod.CanteenOrderId = CanteenOrder.Id
                )`),
            },
        };

        let modelIncludes = [
            {
                model: db.CanteenOrderDate,
                as: 'CanteenOrderDates',
                attributes: [],
                where: {
                    ...dateFilter,
                },
                required: true,
            },
            {
                model: db.CanteenMenu,
                as: 'CanteenMenu',
                attributes: ['Name', 'Details'],
            },
            {
                model: db.User,
                as: 'UserIdData',
                attributes: ['Id'],
                include: [
                    {
                        model: db.UserProfile,
                        as: 'UserProfileIdData',
                        attributes: ['FirstName', 'MiddleName', 'LastName', 'UserRoleId'],
                    },
                ],
            },
            {
                model: db.StudentAcademicYearMapping,
                attributes: ['Id'],
                include: [
                    {
                        model: db.Student,
                        attributes: ['Id'],
                        include: {
                            model: db.UserProfile,
                            as: 'UserProfileIdData',
                            attributes: ['FirstName', 'MiddleName', 'LastName', 'UserRoleId'],
                        },
                    },
                    {
                        model: db.Class,
                        attributes: ['Id', 'Name'],
                    },
                    {
                        model: db.StudentAcademicYearSectionMapping,
                        attributes: ['StudentAcademicYearMappingId'],
                        include: {
                            model: db.Section,
                            attributes: ['Id', 'Name'],
                        },
                    },
                ],
            },
        ];

        const attributes = ['Id', 'MenuId', 'UserId', 'Amount', 'StudentAcademicYearMappingId', 'BranchId', 'Status'];

        var responseObj;
        if (req.body) {
            responseObj = await devExtremeFilters.devExtremeFilters(
                req.body,
                db.CanteenOrder.name,
                modelIncludes,
                columnOptions,
                attributes,
                { createdBy: false, updatedBy: false },
                [['CreatedOn', 'DESC']]
            );
        }

        const orderCount = await db.CanteenOrder.count({
            distinct: true,
            col: 'Id',
            where: {
                BranchId: Number(req.token.BranchId),
                ...menuFilter,
                ...responseObj.dxCondition,
            },
            include: responseObj.includeWithoutAttributes,
        });

        let allOrders = await db.CanteenOrder.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                ...menuFilter,
                ...responseObj.dxCondition,
            },
            include: responseObj.include,
            attributes: responseObj.attributes,
            order: responseObj.order,
            group: responseObj.group,
            subQuery: false,
        });

        allOrders = JSON.parse(JSON.stringify(allOrders));

        if (req.body.group) {
            allOrders = await devExtremeFilters.formattingGroupedData(req.body.group, allOrders);
        }

        const dbOrder = allOrders.slice(skip, skip + (take || allOrders.length));

        // let groupedOrders = {};

        // dbOrder.forEach((order) => {
        //     const id = order.CanteenOrderId;
        //     if (!groupedOrders[id]) {
        //         groupedOrders[id] = {
        //             ...order,
        //             OrderDates: [order.OrderDate],
        //         };
        //     } else {
        //         groupedOrders[id].OrderDates.push(order.OrderDate);
        //     }
        // });

        // // Convert back to array and format dates as comma-separated string
        // dbOrder = Object.values(groupedOrders).map((order) => {
        //     order.OrderDate = order.OrderDates.join(', ');
        //     delete order.OrderDates;
        //     return order;
        // });

        auditLog.addAuditLogs(
            AuditModules.CanteenOrder,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: dbOrder,
            total: orderCount,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllCanteenOrdersDevExtreme = async function (req, res) {
    try {
        let menuFilter = {};
        let orderDateFilter = {};

        if (req.body.customFilters.MenuIds.length > 0) {
            let menuIds = Array.isArray(req.body.customFilters.MenuIds)
                ? req.body.customFilters.MenuIds.map(Number)
                : req.body.customFilters.MenuIds.split(',').map(Number);
            menuFilter.MenuId = { [Op.in]: menuIds };
        }

        if (req.body.customFilters.OrderDate) {
            orderDateFilter.OrderDate = req.body.customFilters.OrderDate;
        }

        const columnOptions = {};
        let modelIncludes = [
            {
                model: db.CanteenOrder,
                where: {
                    Status: enums.CanteenPaymentStatus.Paid.value,
                    BranchId: Number(req.token.BranchId),
                    ...menuFilter,
                },
                attributes: ['Id', 'MenuId', 'UserId', 'Amount', 'Status', 'StudentAcademicYearMappingId', 'BranchId', 'CreatedBy'],
                include: [
                    {
                        model: db.CanteenMenu,
                        attributes: ['Name', 'Details', 'Rate'],
                    },
                    {
                        model: db.User,
                        as: 'CreatedByData',
                        attributes: ['Id'],
                        include: [
                            {
                                model: db.UserProfile,
                                as: 'UserProfileIdData',
                                attributes: ['FirstName', 'MiddleName', 'LastName', 'UserRoleId'],
                            },
                        ],
                    },
                    {
                        model: db.StudentAcademicYearMapping,
                        attributes: ['Id'],
                        include: [
                            {
                                model: db.Student,
                                attributes: ['Id'],
                                include: {
                                    model: db.UserProfile,
                                    as: 'UserProfileIdData',
                                    attributes: ['FirstName', 'MiddleName', 'LastName', 'UserRoleId'],
                                },
                            },
                            {
                                model: db.Class,
                                attributes: ['Id', 'Name'],
                            },
                            {
                                model: db.StudentAcademicYearSectionMapping,
                                attributes: ['StudentAcademicYearMappingId'],
                                include: {
                                    model: db.Section,
                                    attributes: ['Id', 'Name'],
                                },
                            },
                        ],
                    },
                ],
            },
        ];

        const attributes = ['Id', 'OrderDate', 'Status', 'CanteenOrderId'];

        var responseObj;
        if (req.body) {
            responseObj = await devExtremeFilters.devExtremeFilters(
                req.body,
                db.CanteenOrderDate.name,
                modelIncludes,
                columnOptions,
                attributes,
                { CreatedBy: false, UpdatedBy: false },
                [['OrderDate', 'DESC']]
            );
        }

        const canteenOrderCount = await db.CanteenOrderDate.count({
            where: {
                ...orderDateFilter,
                ...responseObj.dxCondition,
            },
            include: responseObj.includeWithoutAttributes,
        });

        let dbCanteenOrder = await db.CanteenOrderDate.findAll({
            where: {
                ...orderDateFilter,
                ...responseObj.dxCondition,
            },
            include: responseObj.include,
            attributes: responseObj.attributes,
            order: responseObj.order,
            group: responseObj.group,
            offset: responseObj.offset,
            limit: responseObj.limit,
            subQuery: false,
        });

        dbCanteenOrder = JSON.parse(JSON.stringify(dbCanteenOrder));

        // formatting for grouped
        if (req.body.group) {
            dbCanteenOrder = await devExtremeFilters.formattingGroupedData(req.body.group, dbCanteenOrder);
        }

        auditLog.addAuditLogs(
            AuditModules.CanteenOrder,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: dbCanteenOrder,
            total: canteenOrderCount,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllConfirmOrders = async function (req, res) {
    try {
        let whereCond = {
            Status: { [Op.in]: [enums.CanteenPaymentStatus.Paid.value, enums.CanteenPaymentStatus.Processing.value] },
            BranchId: Number(req.token.BranchId),
        };

        if (req.token.UserId && !req.token.StudentAcademicYearMappingId) {
            whereCond.UserId = req.token.UserId;
        }

        if (req.token.UserId && req.token.StudentAcademicYearMappingId) {
            whereCond.StudentAcademicYearMappingId = req.token.StudentAcademicYearMappingId;
        }

        let responseData = await db.CanteenOrder.findAndCountAll({
            where: whereCond,
            attributes: ['Id', 'Status', 'UserId', 'Amount', 'StudentAcademicYearMappingId', 'BranchId', 'RazorPayPaymentId', 'MenuId'],
            include: [
                {
                    model: db.CanteenOrderDate,
                    attributes: ['CanteenOrderId', 'OrderDate'],
                },
                {
                    model: db.CanteenMenu,
                    attributes: ['Id', 'Name', 'Details', 'Rate', 'StartDate', 'EndDate', 'IsPublished'],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.CanteenOrder,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.CancelOrders = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, cancelOrder);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        const PaymentOrder = await db.RazorPayPayment.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
                OrderId: req.body.OrderId,
            },
        });

        if (!PaymentOrder) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                message: 'Payment Order Does not exist!',
            });
        }

        const dbCanteenOrder = await db.CanteenOrder.findOne({
            where: {
                RazorPayPaymentId: PaymentOrder.Id,
                Status: { [Op.ne]: enums.CanteenPaymentStatus.Paid.value },
            },
        });

        if (!dbCanteenOrder) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                message: 'Order Does not exist!',
            });
        }

        dbCanteenOrder.set({ Status: enums.CanteenPaymentStatus.Failed.value });
        await dbCanteenOrder.save();

        return res.json({
            status: HttpStatusCode.OK,
            data: 'Order Cancelled',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function holidayDate(req, start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);

    let dbHolidays = await db.Holiday.findAll({
        where: {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            [Op.or]: [
                {
                    StartDate: {
                        [Op.between]: [startDate, endDate],
                    },
                },
                {
                    EndDate: {
                        [Op.between]: [startDate, endDate],
                    },
                },
                {
                    StartDate: {
                        [Op.lte]: startDate,
                    },
                    EndDate: {
                        [Op.gte]: endDate,
                    },
                },
            ],
        },
        raw: true,
    });

    let holidayDatesFromDB = [];
    dbHolidays.forEach((holiday) => {
        const holidayStart = new Date(holiday.StartDate);
        const holidayEnd = holiday.EndDate ? new Date(holiday.EndDate) : holidayStart;
        const temp = new Date(holidayStart);

        while (temp <= holidayEnd) {
            const formatted = temp.toISOString().split('T')[0];
            if (temp >= startDate && temp <= endDate) {
                holidayDatesFromDB.push(formatted);
            }
            temp.setDate(temp.getDate() + 1);
        }
    });

    // Step 4: Sunday + 2nd/4th Saturday logic
    const weekendResult = [];
    let current = new Date(startDate);

    while (current <= endDate) {
        const day = current.getDay(); // 0 = Sunday, 6 = Saturday

        if (day === 0) {
            weekendResult.push(current.toISOString().split('T')[0]);
        } else if (day === 6) {
            const temp = new Date(current.getFullYear(), current.getMonth(), 1);
            let count = 0;

            while (temp <= current) {
                if (temp.getDay() === 6) count++;
                temp.setDate(temp.getDate() + 1);
            }

            // if (count === 2 || count === 4) {
            //     weekendResult.push(current.toISOString().split('T')[0]);
            // }
        }

        current.setDate(current.getDate() + 1);
    }

    const holidayDates = Array.from(new Set([...holidayDatesFromDB, ...weekendResult]));
    return holidayDates;
}