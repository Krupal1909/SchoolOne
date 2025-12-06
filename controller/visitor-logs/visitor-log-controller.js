var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const db = require('../../models');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const AuditModules = require('../../constants/AuditModules.js');

const visitorLogsModel = {
    Name: 'required',
    Date: 'required',
    TimeIn: 'required',
    TimeOut: 'required',
};

//Manage store VisitorLogs
exports.ManageVisitorLogs = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, visitorLogsModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let objToManage = new Object({
            Name: req.body.Name,
            Date: req.body.Date,
            TimeIn: req.body.TimeIn,
            TimeOut: req.body.TimeOut,
            Remarks: req.body.Remarks,
            ContactNumber: req.body.ContactNumber,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.VISITOR_LOGS_DELETED;
            else resMes = constants.VISITOR_LOGS_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.VisitorLogs.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.VISITOR_LOGS_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = 0;
            await db.VisitorLogs.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.VisitorLog,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Visitor Logs
exports.GetAllVisitorLogs = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        let responseData = await db.VisitorLogs.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.VisitorLog,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
