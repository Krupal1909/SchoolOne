const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const notifications = require('../../constants/notifications.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const foodMenu = {
    Name: 'required',
};

const deleteFoodMenu = {
    DataToDelete: 'required|array|min:1',
};

exports.ManageFoodMenu = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, foodMenu);
        if (!isValidate)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });

        // check duplicate entities
        const isDuplicate = await common.checkDuplicateName(req, db.FoodMenu.name, ['Name']);
        if (isDuplicate)
            return res.status(201).json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        const currentDate = await common.getDate();
        var objToManage = new Object({
            Name: req.body.Name,
            Description: req.body.Description,
            Monday: req.body.Monday,
            Tuesday: req.body.Tuesday,
            Wednesday: req.body.Wednesday,
            Thursday: req.body.Thursday,
            Friday: req.body.Friday,
            Saturday: req.body.Saturday,
            Sunday: req.body.Sunday,
        });

        let resMes, auditAction;
        let notificationAction = '';
        let notificationData = {
            Module: notifications.FoodMenu.Module,
            Title: notifications.FoodMenu.Title,
        };
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = currentDate;
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.FoodMenu.update(objToManage, {
                where: {
                    Id: req.body.Id,
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.FOOD_MENU_DELETED : constants.FOOD_MENU_UPDATED;

            // notification
            notificationData.EntityId = req.body.Id;
            notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
            notificationData.Description = common.replaceString(notifications.FoodMenu.Body, {
                '{{Title}}': objToManage?.Name,
                '{{Action}}': notificationAction,
            });
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = currentDate;
            objToManage.BranchId = Number(req.token.BranchId);
            objToManage.AcademicYearId = Number(req.token.AcademicYearId);

            const dbFoodMenu = await db.FoodMenu.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.FOOD_MENU_CREATED;

            // notification
            notificationData.EntityId = dbFoodMenu.Id;
            notificationAction = 'added';
            notificationData.Description = common.replaceString(notifications.FoodMenu.Body, {
                '{{Title}}': objToManage?.Name,
                '{{Action}}': notificationAction,
            });
        }
        // Audit log
        auditLog.addAuditLogs(
            AuditModules.FoodMenu,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        common.createNotification(
            req,
            notificationData,
            [],
            notifications.FoodMenu.Value,
            notifications.FoodMenu.UserRoles,
            [],
            [],
            [],
            [],
            [],
            [],
            []
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        return common.throwException(error, res);
    }
};

exports.GetAllFoodMenu = async function (req, res) {
    try {
        const responseData = await db.FoodMenu.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
        });
        auditLog.addAuditLogs(
            AuditModules.FoodMenu,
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

exports.GetFoodMenuById = async function (req, res) {
    try {
        let responseData = await db.FoodMenu.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
        });

        if (!responseData)
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: responseData,
            });

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.BulkDeleteFoodMenu = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, deleteFoodMenu);
        if (!isValidate)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });

        await db.FoodMenu.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.FoodMenu,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.FOOD_MENU_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
