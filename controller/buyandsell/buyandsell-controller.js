var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
const db = require('../../models');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const con = require('../../constant.js');
const AuditModules = require('../../constants/AuditModules.js');

const documentCategoryModel = {
    Name: 'required',
};

const documentSubcategoryModel = {
    Name: 'required',
    // CategoryId: 'required',
};

const buyAndSellModel = {
    Title: 'required',
    City: 'required',
    ExpectedPrice: 'required',
    BuyAndSellCategoryId: 'required',
    BuyAndSellSubCategoryId: 'required',
    Condition: 'required',
    Brand: 'required',
    Features: 'required',
};

// Manage BuyAndSellCategory
exports.ManageBuyAndSellCategory = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, documentCategoryModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name.trim(),
            Description: req.body.Description,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.BuyAndSellCategory.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.BUYANDSELL_CATEGORY_DELETED : con.BUYANDSELL_CATEGORY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.BUYANDSELL_CATEGORY_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.BuyAndSellCategory.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.BuyAndSellCategory,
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

//Get all BuyAndSellCategory Category
exports.GetAllBuyAndSellCategory = async function (req, res) {
    try {
        let responseData = await db.BuyAndSellCategory.findAndCountAll({
            where: { AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name', 'Description'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        const total = responseData.count;

        auditLog.addAuditLogs(
            AuditModules.BuyAndSellCategory,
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
            total: total,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all BuyAndSellCategory
exports.GetAllBuyAndSellCategoryName = async function (req, res) {
    try {
        let responseData = await db.BuyAndSellCategory.findAll({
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

//Get BuyAndSellCategory By Id
exports.GetBuyAndSellCategoryById = async function (req, res) {
    try {
        const responseData = await db.BuyAndSellCategory.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.BuyAndSellCategory,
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

// Manage BuyAndSellSubCategory
exports.ManageBuyAndSellSubCategory = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, documentSubcategoryModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name.trim(),
            Description: req.body.Description,
            BuyAndSellCategoryId: req.body.BuyAndSellCategoryId,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.BuyAndSellSubCategory.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.BUYANDSELL_SUB_CATEGORY_DELETED : con.BUYANDSELL_SUB_CATEGORY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.BUYANDSELL_SUB_CATEGORY_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.BuyAndSellSubCategory.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.BuyAndSellSubCategory,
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

//Get all BuyAndSellSubCategory Category
exports.GetAllBuyAndSellSubCategoryByCategory = async function (req, res) {
    try {
        let responseData = await db.BuyAndSellSubCategory.findAndCountAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                BuyAndSellCategoryId: Number(req.params.id),
            },
            // attributes: ['Id', 'Name', 'Description','BuyAndSellCategoryId'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.BuyAndSellSubCategory,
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

//Get all BuyAndSellSubCategory Category
exports.GetAllBuyAndSellSubCategory = async function (req, res) {
    try {
        let responseData = await db.BuyAndSellSubCategory.findAndCountAll({
            where: { AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: [
                'Id',
                'Name',
                'Description',
                'BuyAndSellCategoryId',
                [Sequelize.col('BuyAndSellCategory.Name'), 'BuyAndSellCategoryName'],
            ],
            include: [
                {
                    model: db.BuyAndSellCategory,
                    as: 'BuyAndSellCategory',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.BuyAndSellSubCategory,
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

//Get BuyAndSellSubCategory By Id
exports.GetBuyAndSellSubCategoryById = async function (req, res) {
    try {
        const responseData = await db.BuyAndSellSubCategory.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.BuyAndSellSubCategory,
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

// Manage Ideas
exports.ManageBuyAndSell = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, buyAndSellModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Title: req.body.Title,
            City: req.body.City,
            Description: req.body.Description,
            ExpectedPrice: req.body.ExpectedPrice,
            PurchaseYear: req.body.PurchaseYear,
            Condition: req.body.Condition == enums.ConditionType.Old.value ? enums.ConditionType.Old.value : enums.ConditionType.New.value,
            UserId: req.token.UserId,
            BuyAndSellCategoryId: req.body.BuyAndSellCategoryId,
            BuyAndSellSubCategoryId: req.body.BuyAndSellSubCategoryId,
            Brand: req.body.Brand,
            Features: req.body.Features,
            Attachment1: req.body.Attachment1 ? JSON.stringify(req.body.Attachment1) : null,
            Attachment2: req.body.Attachment2 ? JSON.stringify(req.body.Attachment2) : null,
            Attachment3: req.body.Attachment3 ? JSON.stringify(req.body.Attachment3) : null,
            Attachment4: req.body.Attachment4 ? JSON.stringify(req.body.Attachment4) : null,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.BuyAndSell.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.BUY_ABD_SELL_DELETED : con.BUY_ABD_SELL_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.BUY_ABD_SELL_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.BuyAndSell.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.BuyAndSell,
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

//Get all BuyAndSell
exports.GetAllBuyAndSell = async function (req, res) {
    try {
        var whereCondition = {};
        if (req?.query?.BuyAndSellCategoryId) {
            whereCondition.BuyAndSellCategoryId = req?.query?.BuyAndSellCategoryId;
        }
        if (req?.query?.BuyAndSellSubCategoryId) {
            whereCondition.BuyAndSellSubCategoryId = req?.query?.BuyAndSellSubCategoryId;
        }
        if (req?.query?.Condition) {
            whereCondition.Condition = req?.query?.Condition;
        }
        const orderByField = req?.query?.orderByDirection ? 'ExpectedPrice' : 'CreatedOn';
        const orderByDirection = req?.query?.orderByDirection || 'DESC';

        const validOrderByFields = ['CreatedOn', 'ExpectedPrice'];
        const sanitizedOrderByField = validOrderByFields.includes(orderByField) ? orderByField : 'CreatedOn';

        const responseData = await db.BuyAndSell.findAndCountAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                ...whereCondition,
            },
            // order: [['CreatedOn', 'DESC']],
            order: [[sanitizedOrderByField, orderByDirection]],

            include: [
                {
                    model: db.BuyAndSellCategory,
                    as: 'BuyAndSellCategory',
                    attributes: ['Id', 'Name'],
                },
                {
                    model: db.BuyAndSellSubCategory,
                    as: 'BuyAndSellSubCategory',
                    attributes: ['Id', 'Name'],
                },
            ],
        });

        const userId = req.token.UserId;
        const sellData = [];
        const buyData = [];

        responseData.rows.forEach((item) => {
            // Parse attachments
            item.Attachment1 = item.Attachment1 ? JSON.parse(item.Attachment1) : null;
            item.Attachment2 = item.Attachment2 ? JSON.parse(item.Attachment2) : null;
            item.Attachment3 = item.Attachment3 ? JSON.parse(item.Attachment3) : null;
            item.Attachment4 = item.Attachment4 ? JSON.parse(item.Attachment4) : null;

            if (item.CreatedBy === userId) {
                sellData.push(item);
            } else {
                buyData.push(item);
            }
        });

        const transformedData = {
            sell: sellData,
            buy: buyData,
        };

        auditLog.addAuditLogs(
            AuditModules.BuyAndSell,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: transformedData,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get BuyAndSell By Id
exports.GetBuyAndSellById = async function (req, res) {
    try {
        const responseData = await db.BuyAndSell.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'Attachment1',
                'Attachment2',
                'Attachment3',
                'Attachment4',
                'Title',
                'City',
                'Description',
                'ExpectedPrice',
                'BuyAndSellCategoryId',
                'BuyAndSellSubCategoryId',
                'BranchId',
                'AcademicYearId',
                'PurchaseYear',
                'Condition',
                'UserId',
                'CreatedOn',
                'UpdatedOn',
                'Brand',
                'Features',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [Sequelize.col('CreatedByData.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('CreatedByData.UserProfile.UserProfileImage'), 'UserProfileImage'],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.BuyAndSellCategory,
                    as: 'BuyAndSellCategory',
                    attributes: ['Id', 'Name'],
                },
                {
                    model: db.BuyAndSellSubCategory,
                    as: 'BuyAndSellSubCategory',
                    attributes: ['Id', 'Name'],
                },
            ],
        });

        if (responseData) {
            // Parse attachments
            responseData.Attachment1 = responseData.Attachment1 ? JSON.parse(responseData.Attachment1) : null;
            responseData.Attachment2 = responseData.Attachment2 ? JSON.parse(responseData.Attachment2) : null;
            responseData.Attachment3 = responseData.Attachment3 ? JSON.parse(responseData.Attachment3) : null;
            responseData.Attachment4 = responseData.Attachment4 ? JSON.parse(responseData.Attachment4) : null;
        }

        auditLog.addAuditLogs(
            AuditModules.BuyAndSell,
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
