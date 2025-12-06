const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const incomeExpenseCategoryModel = {
    Name: 'required',
    Type: 'required',
};

// Manage IncomeExpenseCategory
exports.ManageIncomeExpenseCategory = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, incomeExpenseCategoryModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Type: req.body.Type,
            BranchId: Number(req.token.BranchId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.IncomeExpenseCategory.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                },
            });

            resMes = objToManage.IsDeleted ? con.INCOME_EXPENSE_CATEGORY_DELETED : con.INCOME_EXPENSE_CATEGORY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.INCOME_EXPENSE_CATEGORY_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.IncomeExpenseCategory.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.IncomeExpenseCategory,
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

//Get all Income Expense Category
exports.GetAllIncomeExpenseCategory = async function (req, res) {
    try {
        let responseData = await db.IncomeExpenseCategory.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name', 'Type'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.IncomeExpenseCategory,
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

//Get all IncomeExpenseCategory
exports.GetAllIncomeExpenseCategoryName = async function (req, res) {
    try {
        let responseData = await db.IncomeExpenseCategory.findAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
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

//Get IncomeExpenseCategory By Id
exports.GetIncomeExpenseCategoryById = async function (req, res) {
    try {
        const responseData = await db.IncomeExpenseCategory.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.IncomeExpenseCategory,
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
