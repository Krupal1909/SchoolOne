var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
var constants = require('../../constant');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const dailyIncomeModel = {
    Title: 'required',
    Date: 'required',
    IncomeJSON: 'required',
    Total: 'required',
};

//Manage Daily Income
exports.ManageDailyIncome = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, dailyIncomeModel);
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
            IncomeJSON: JSON.stringify(req.body.IncomeJSON),
            Total: req.body.Total,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted) resMes = constants.SUCCESS_DELETE_DAILY_INCOME;
            else resMes = constants.SUCCESS_UPDATE_DAILY_INCOME;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.DailyIncome.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.SUCCESS_CREATE_DAILY_INCOME;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            await db.DailyIncome.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.DailyIncome,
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
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Daily Income
exports.GetAllDailyIncome = async function (req, res) {
    try {
        let responseData = await db.DailyIncome.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
        });
        auditLog.addAuditLogs(
            AuditModules.DailyIncome,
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

//Get Daily Income By Id
exports.GetDailyIncomeById = async function (req, res) {
    try {
        let responseData = await db.DailyIncome.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
        });
        auditLog.addAuditLogs(
            AuditModules.DailyIncome,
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
            message: constants.SUCCESS_DAILY_INCOME_BY_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
