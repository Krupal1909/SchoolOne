const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const activityTypeModel = {
    Name: 'required',
};

// create, update and delete - ActivityType
exports.ManageActivityType = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, activityTypeModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, con.TABLE_ActivityType);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: con.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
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

            await db.ActivityType.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.ACTIVITY_TYPE_DELETED : con.ACTIVITY_TYPE_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.ActivityType.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = con.ACTIVITY_TYPE_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.ActivityType,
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
// bulk delete - ActivityType
exports.BulkDeleteActivityType = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete activityType
        await db.ActivityType.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.ActivityType,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.ACTIVITY_TYPE_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbActivityConflict = await db.Activity.findAll({
            where: {
                ActivityTypeId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false,
            },
        });
        if (dbActivityConflict.length > 0)
            dbActivityConflict.forEach((ass) => {
                errResponseData.push(con.ERR_ACTIVITY_ASSOCIATE_ACTIVITY_TYPE.replace('NAME', ass.Reason));
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all activityTypes for listing
exports.GetAllActivityType = async function (req, res) {
    try {
        let responseData = await db.ActivityType.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.ActivityType,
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

// get all activityTypes for dropdown
exports.GetAllActivityTypeName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.ActivityType.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            order: [['Name', 'ASC']],
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetActivityTypeById = async function (req, res) {
    try {
        let responseData = await db.ActivityType.findOne({
            where: {
                Id: parseInt(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.ActivityType,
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
