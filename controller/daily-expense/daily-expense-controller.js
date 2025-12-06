var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
var constants = require('../../constant');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const dailyExpenseModel = {
    Title: 'required',
    Date: 'required',
    ExpenseJSON: 'required',
    Total: 'required',
    OtherDetails: 'required',
};

//Manage Daily Expense
exports.ManageDailyExpense = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, dailyExpenseModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let objToManage = new Object({
            Title: req.body.Title,
            Description: req.body.Description,
            Category: req.body.Category,
            Date: req.body.Date,
            ExpenseJSON: JSON.stringify(req.body.ExpenseJSON),
            Total: req.body.Total,
            OtherDetails: req.body.OtherDetails,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            await db.sequelize.transaction(async (t) => {
                if (req.body.IsDeleted) resMes = constants.SUCCESS_DELETE_DAILY_EXPENSE;
                else resMes = constants.SUCCESS_UPDATE_DAILY_EXPENSE;
                objToManage.UpdatedBy = req.token.UserId;
                objToManage.UpdatedOn = moment().format();
                objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

                await db.DailyExpense.update(objToManage, {
                    where: {
                        Id: req.body.Id,
                    },
                    transaction: t,
                });

                await db.ExpenseCategoryMapping.destroy({
                    where: {
                        ExpenseId: req.body.Id,
                    },
                    transaction: t,
                });

                var DataToCreate = [];
                req.body.ExpenseCategoryIds.map((i) => {
                    DataToCreate.push({
                        ExpenseId: req.body.Id,
                        ExpenseCategoryId: i,
                    });
                });

                await db.ExpenseCategoryMapping.bulkCreate(DataToCreate, {
                    transaction: t,
                });

                auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
                auditLog.addAuditLogs(
                    AuditModules.DailyExpense,
                    auditAction,
                    req.token.UserId,
                    req.token.BranchId,
                    req.token.FirstName + ' ' + req.token.LastName,
                    objToManage,
                    objToManage.Title
                );
                return res.json({
                    status: HttpStatusCode.OK,
                    message: resMes,
                });
            });
        } else {
            resMes = constants.SUCCESS_CREATE_DAILY_EXPENSE;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            if (!req.body?.ExpenseCategoryIds || req.body?.ExpenseCategoryIds.length < 0) {
                return res.json({
                    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                    data: 'ExpenseCategoryIds field is required.',
                });
            }
            await db.sequelize.transaction(async (t) => {
                const dailyExpense = await db.DailyExpense.create(objToManage, {
                    transaction: t,
                });

                var DataToCreate = [];
                req.body.ExpenseCategoryIds.map((i) => {
                    DataToCreate.push({
                        ExpenseId: dailyExpense.Id,
                        ExpenseCategoryId: i,
                    });
                });

                await db.ExpenseCategoryMapping.bulkCreate(DataToCreate, {
                    transaction: t,
                });
                auditAction = enums.AuditAction.Created.key;
                auditLog.addAuditLogs(
                    AuditModules.DailyExpense,
                    auditAction,
                    req.token.UserId,
                    req.token.BranchId,
                    req.token.FirstName + ' ' + req.token.LastName,
                    objToManage,
                    objToManage.Title
                );
                return res.json({
                    status: HttpStatusCode.OK,
                    message: resMes,
                });
            });
        }
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Daily Expense
exports.GetAllDailyExpense = async function (req, res) {
    try {
        let responseData = await db.DailyExpense.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            include: {
                model: db.ExpenseCategoryMapping,
                include: [
                    {
                        model: db.ExpenseCategory,
                        attributes: ['Id', 'Name'],
                    },
                ],
            },
        });

        await responseData.rows.map((row) => {
            row.dataValues.ExpenseCategoryIds = row?.ExpenseCategoryMappings?.map((i) => i.ExpenseCategoryId);
            row.dataValues.ExpenseCategoryNames = row?.ExpenseCategoryMappings?.map((i) => i?.ExpenseCategory?.Name);
            delete row.dataValues.ExpenseCategoryMappings;
        });

        auditLog.addAuditLogs(
            AuditModules.DailyExpense,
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

//Get Daily Expense By Id
exports.GetDailyExpenseById = async function (req, res) {
    try {
        let responseData = await db.DailyExpense.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            include: {
                model: db.ExpenseCategoryMapping,
                include: [
                    {
                        model: db.ExpenseCategory,
                        attributes: ['Id', 'Name'],
                    },
                ],
            },
        });

        if (responseData) {
            responseData.dataValues.ExpenseCategoryIds = responseData?.dataValues?.ExpenseCategoryMappings?.map((i) => i.ExpenseCategoryId);
            responseData.dataValues.ExpenseCategoryNames = responseData?.dataValues?.ExpenseCategoryMappings?.map(
                (i) => i?.ExpenseCategory?.Name
            );
            delete responseData.dataValues.ExpenseCategoryMappings;
        }

        auditLog.addAuditLogs(
            AuditModules.DailyExpense,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Title,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_DAILY_EXPENSE_BY_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
