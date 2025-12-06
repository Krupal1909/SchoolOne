const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const constants = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const userReminderModel = {
    Name: 'required',
    Date: 'required',
    Time: 'required',
};

// create, update and delete - UserReminder
exports.ManageReminder = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, userReminderModel);
        if (!isValidate)
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            Description: req.body.Description,
            Date: req.body.Date,
            Time: req.body.Time,
            UserId: Number(req.token.UserId),
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.UserReminder.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.USERREMINDER_DELETED : constants.USERREMINDER_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.UserReminder.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.USERREMINDER_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.UserReminder,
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

// get all UserReminder for listing
exports.GetAllUserReminder = async function (req, res) {
    try {
        var whereCondition = {};
        if (req.query.IsCompleted == 0) {
            whereCondition = {
                IsCompleted: false,
            };
        } else if (req.query.IsCompleted == 1) {
            whereCondition = {
                IsCompleted: true,
            };
        }

        let responseData = await db.UserReminder.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
                UserId: Number(req.token.UserId),
                ...whereCondition,
            },
            order: [
                ['IsCompleted', 'ASC'],
                ['Date', 'ASC'],
                ['Time', 'ASC'],
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.UserReminder,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get UserReminder by Id for edit
exports.GetUserReminderById = async function (req, res) {
    try {
        let responseData = await db.UserReminder.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
                UserId: Number(req.token.UserId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.UserReminder,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// UserReminder Completed
exports.UserReminderCompleted = async function (req, res) {
    try {
        let dbUserReminder = await db.UserReminder.findOne({
            where: {
                Id: Number(req.params.id),
                UserId: Number(req.token.UserId),
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['CreatedOn', 'DESC']],
        });
        if (!dbUserReminder) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'User Reminder not found.',
            });
        }
        dbUserReminder.set({ IsCompleted: true });
        await dbUserReminder.save();

        auditLog.addAuditLogs(
            AuditModules.UserReminder,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            {
                IsCompleted: true,
            },
            dbUserReminder.Name
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: 'User Reminder Completed',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
