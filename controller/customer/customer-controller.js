const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const customerModel = {
    Name: 'required',
    Mobile: 'required',
};

// Manage Customer
exports.ManageCustomer = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, customerModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Mobile: req.body.Mobile,
            Address: req.body.Address,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Customer.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.CUSTOMER_DELETED : con.CUSTOMER_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.CUSTOMER_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.Customer.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.Customer,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Customer
exports.GetAllCustomer = async function (req, res) {
    try {
        let responseData = await db.Customer.findAndCountAll({
            where: { AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: [
                'Id',
                'Name',
                'Mobile',
                'Address',
                'CreatedOn',
                [
                    Sequelize.fn('concat', Sequelize.literal('CreatedByData.FirstName'), ' ', Sequelize.literal('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [
                    Sequelize.literal(`(
                    SELECT COALESCE(SUM(CASE WHEN Type = 0 THEN amount ELSE 0 END) - SUM(CASE WHEN type = 1 THEN amount ELSE 0 END), 0)
                    FROM payment
                    WHERE payment.CustomerId = Customer.Id
                    AND payment.IsDeleted = 0
                )`),
                    'AmountDifference',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.Customer,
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

//Get all Customer
exports.GetAllCustomerName = async function (req, res) {
    try {
        let responseData = await db.Customer.findAll({
            where: { AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Customer By Id
exports.GetIdeaCustomerById = async function (req, res) {
    try {
        const responseData = await db.Customer.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.Customer,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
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

//Get Payment By CustomerId
exports.GetPaymentByCustomerId = async function (req, res) {
    try {
        const responseData = await db.Payment.findAll({
            where: {
                CustomerId: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'CustomerId',
                'Remark',
                'Attachment',
                'Type',
                'Amount',
                'CreatedOn',
                [
                    Sequelize.fn('concat', Sequelize.literal('CreatedByData.FirstName'), ' ', Sequelize.literal('CreatedByData.LastName')),
                    'CreatedByName',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
        });

        responseData.forEach((data) => {
            data.Attachment = data.Attachment ? JSON.parse(data.Attachment) : null;
        });

        auditLog.addAuditLogs(
            AuditModules.Payment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            `${req.token.FirstName} ${req.token.LastName}`,
            responseData,
            responseData.Name,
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
