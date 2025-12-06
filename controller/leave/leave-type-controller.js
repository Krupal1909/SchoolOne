const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const leaveTypeModel = {
    Name: 'required',
};

// create, update and delete - LeaveType
exports.ManageLeaveType = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, leaveTypeModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, con.TABLE_LeaveType);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: con.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            AllowedLeavePerYear: req.body.AllowedLeavePerYear,
            UserRoleJson: req.body.UserRoleJson ? JSON.stringify(req.body.UserRoleJson) : '[]',
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
            }

            await db.LeaveType.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.LEAVE_TYPE_DELETED : con.LEAVE_TYPE_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.LeaveType.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = con.LEAVE_TYPE_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.LeaveType,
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
// bulk delete - LeaveType
exports.BulkDeleteLeaveType = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete leaveType
        await db.LeaveType.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.LeaveType,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.LEAVE_TYPE_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbLeaveConflict = await db.Leave.findAll({
            where: {
                LeaveTypeId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false,
            },
        });
        if (dbLeaveConflict.length > 0)
            dbLeaveConflict.forEach((ass) => {
                errResponseData.push(con.ERR_LEAVE_ASSOCIATE_LEAVE_TYPE.replace('NAME', ass.Reason));
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all leaveTypes for listing
exports.GetAllLeaveType = async function (req, res) {
    try {
        let responseData = [];
        let dbLeaveTypes = await db.LeaveType.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });

        dbLeaveTypes.forEach((data) => {
            data.dataValues.UserRoleJson = JSON.parse(data.dataValues.UserRoleJson);
            if (req.query.UserRoleId) {
                if (data.dataValues.UserRoleJson.includes(Number(req.query.UserRole))) {
                    responseData.push(data);
                }
            } else {
                responseData.push(data);
            }
        });

        auditLog.addAuditLogs(
            AuditModules.LeaveType,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all leaveTypes for dropdown
exports.GetAllLeaveTypeName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = [];
        let dbLeaveTypes = await db.LeaveType.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            order: [['Name', 'ASC']],
        });

        dbLeaveTypes.forEach((data) => {
            data.dataValues.UserRoleJson = JSON.parse(data.dataValues.UserRoleJson);
            if (req.query.UserRoleId) {
                if (data.dataValues.UserRoleJson.includes(Number(req.query.UserRole))) {
                    responseData.push(data);
                }
            } else {
                responseData.push(data);
            }
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetLeaveTypeById = async function (req, res) {
    try {
        let responseData = await db.LeaveType.findOne({
            where: {
                Id: parseInt(req.params.id),
            },
        });
        responseData.dataValues.UserRoleJson = JSON.parse(responseData.dataValues.UserRoleJson);

        auditLog.addAuditLogs(
            AuditModules.LeaveType,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
