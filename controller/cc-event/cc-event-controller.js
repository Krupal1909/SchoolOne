var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
const Sequelize = require('sequelize');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const ccEventModel = {
    Title: 'required',
    StartDate: 'required',
    EndDate: 'required',
    StartTime: 'required',
    ClassRoomId: 'required',
};

const ccEventStatusModel = {
    Status: 'required',
};

//Manage Event
exports.ManageEvent = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, ccEventModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Title: req.body.Title,
            Description: req.body.Description,
            Category: req.body.Category,
            StartDate: req.body.StartDate,
            StartTime: req.body.StartTime,
            EndDate: req.body.EndDate,
            EndTime: req.body.EndTime,
            Location: req.body.Location,
            IsForAllUser: req.body.IsForAllUser,
            UserRoleIdsJSON: JSON.stringify(req.body.UserRoleIdsJSON),
            ClassIdsJSON: JSON.stringify(req.body.ClassIdsJSON),
            SectionIdsJSON: JSON.stringify(req.body.SectionIdsJSON),
            UserIdsJSON: JSON.stringify(req.body.UserIdsJSON),
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            ClassRoomId: req.body.ClassRoomId,
            // SocietyId:  req.body.SocietyId,
            DocumentJson: JSON.stringify(req.body.DocumentJson),
            DocumentJson2: JSON.stringify([]),
        });
        let auditAction = '';
        let notificationData = {
            Type: constants.NOTIFICATION_EVENT,
            Module: constants.MODULE_CO_CURRICULAR_ACTIVITIES,
            IsForAllUser: req.body.IsForAllUser ? true : false,
        };
        if (req.body.Id) {
            const validationEvent = await db.Event.findOne({
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                    IsDeleted: false,
                },
                raw: true,
            });
            if (validationEvent.Status == enums.EventStatus.Approved.value && req.token.UserRoleId == enums.UserRole.Faculty.value) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Event once approved cannot be updated.',
                });
            }

            if (req.body.IsDeleted) resMes = constants.SUCCESS_DELETE_CO_CURRICULAR_EVENT;
            else resMes = constants.SUCCESS_UPDATE_CO_CURRICULAR_EVENT;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Event.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            notificationData.EntityId = req.body.Id;
        } else {
            resMes = constants.SUCCESS_CREATE_CO_CURRICULAR_EVENT;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            const dbEvent = await db.Event.create(objToManage, { transaction });

            req.body.EventId = dbEvent.Id;
            auditAction = enums.AuditAction.Created.key;
            let ActivityDate = await common.getFromFormat(dbEvent.StartDate, 'dd/mm/yyyy');
            let ActivityStartTime = await common.convertTimFormatFrom24To12(dbEvent.StartTime);
            let notificationData = {
                Title: notifications.Event.Title,
                Description: common.replaceString(notifications.Event.Body, {
                    '{{Title}}': dbEvent.Title,
                    '{{StartDate}}': ActivityDate,
                    '{{StartTime}}': ActivityStartTime,
                }),
                Module: notifications.Event.Module,
                EntityId: dbEvent.Id,
            };

            // notification
            common.createNotification(
                req, // Request Object
                notificationData, // Notification Data
                notifications.Event.Permissions, // Permissions
                notifications.Event.Value, // Entity Name
                notifications.Event.UserRoles, // UserRoles
                [], // UserIds
                [], // BoardIds
                [], // LocationIds
                [], // ClassIds
                [], // SectionIds
                [], // SubjectIds
                [] // StudentAcademicYearMappingIds
            );
        }

        auditLog.addAuditLogs(
            AuditModules.Event,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );

        // // Notification
        // let eventDate = await common.getFromFormat(req.body.StartDate, "dd/mm/yyyy")
        // let eventStartTime = await common.convertTimFormatFrom24To12(req.body.StartTime)
        // notificationData.Title = objToManage.IsDeleted ? req.body.Title + "(event) is on " + eventDate + " at " + eventStartTime + " has been cancelled" : req.body.Title + "(event) is " + notificationAction + " " + eventDate + " at " + eventStartTime;
        // notificationData.Description = req.body.Title + "(event) is " + notificationAction + " " + eventDate + " at " + eventStartTime;
        // common.createNotification(req, notificationData, null, null, null,  req.body.IsForAllUser ? [] : req.body.UserIdsJSON)
        await transaction.commit();

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

//Get all Event
exports.GetAllEvent = async function (req, res) {
    try {
        let whereCondition = {
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        };
        if (req.token.UserRoleId > enums.UserRole.Faculty.value) {
            whereCondition.Status = enums.EventStatus.Approved.value;
            whereCondition.IsCompleted = false;
            whereCondition.EndDate = { $gte: new Date() };
        }

        let responseData = await db.Event.findAndCountAll({
            where: { ...whereCondition },
            attributes: {
                include: [
                    [Sequelize.col('ClassRoom.RoomNo'), 'ClassRoomNo'],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('CreatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('CreatedByData.LastName')
                        ),
                        'CreatedBy',
                    ],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('UpdatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('UpdatedByData.LastName')
                        ),
                        'UpdatedBy',
                    ],
                ],
            },
            include: [
                {
                    model: db.ClassRoom,
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'UpdatedByData',
                    attributes: [],
                },
            ],
            raw: true,
        });


        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            req.token.SectionIds = await common.getStudentSectionIds(req.token.StudentAcademicYearMappingId);
            req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
        }

        responseData.rows = responseData.rows.filter((row) => {
            row.ClassIdsJSON = JSON.parse(row.ClassIdsJSON);
            row.SectionIdsJSON = JSON.parse(row.SectionIdsJSON);
            row.UserRoleIdsJSON = JSON.parse(row.UserRoleIdsJSON);
            row.UserIdsJSON = JSON.parse(row.UserIdsJSON);
            row.DocumentJson = JSON.parse(row.DocumentJson);
            row.DocumentJson2 = JSON.parse(row.DocumentJson2);

            if (row.IsForAllUser === true) {
                return row;
            }
            if (req.token.UserRoleId <= enums.UserRole.Principal.value) {
                return row;
            }

            if (!row.UserRoleIdsJSON.includes(req.token.UserRoleId)) {
                return false;
            }

            var userId = req.token.ParentId ? req.token.StudentUserId : req.token.UserId;
            if (!row.UserIdsJSON.includes(userId)) {
                return false;
            }

            if (req.token.UserRoleId == enums.UserRole.Student.value) {
                if (!row.ClassIdsJSON.includes(req.token.ClassId)) {
                    return false;
                }
                let sectionFlag = false;

                if (row.SectionIdsJSON && row.SectionIdsJSON.length > 0) {
                    if (!req.token.SectionIds && req.token.SectionIds.length === 0) {
                        return false;
                    }
                    req.token.SectionIds.forEach((s) => {
                        if (row.SectionIdsJSON.includes(s)) {
                            sectionFlag = true;
                        }
                    });
                }

                if (!sectionFlag) {
                    return false;
                }
            }

            return row;
        });

        responseData.count = responseData.rows.length;

        responseData.rows.forEach((data) => {
            data.StatusName = enums.EventStatus.get(data.Status);
        });

        auditLog.addAuditLogs(
            AuditModules.Event,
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

//Get Event By Id
exports.GetEventById = async function (req, res) {
    try {
        const responseData = await db.Event.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.col('ClassRoom.RoomNo'), 'ClassRoomNo'],
                    // [Sequelize.col('Society.Name'), 'Society.Name']
                ],
            },
            include: [
                {
                    model: db.ClassRoom,
                    attributes: [],
                },
                // {
                //     model: db.Society,
                //     attributes: []
                // }
            ],
            raw: true,
        });

        responseData.ClassIdsJSON = JSON.parse(responseData.ClassIdsJSON);
        responseData.UserRoleIdsJSON = JSON.parse(responseData.UserRoleIdsJSON);
        responseData.SectionIdsJSON = JSON.parse(responseData.SectionIdsJSON);
        responseData.UserIdsJSON = JSON.parse(responseData.UserIdsJSON);
        responseData.DocumentJson = JSON.parse(responseData.DocumentJson);
        responseData.DocumentJson2 = JSON.parse(responseData.DocumentJson2);

        auditLog.addAuditLogs(
            AuditModules.Event,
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
            message: constants.SUCCESS_CO_CURRICULAR_EVENT_BY_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Manage Event Document
exports.manageEventDocument = async function (req, res) {
    try {
        let resMes = '';
        let dbEvent = await db.Event.findOne({
            where: {
                Id: req.body.Id,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        if (!dbEvent) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Event not found.',
            });
        }

        let objToManage = new Object({
            DocumentJson2: JSON.stringify(req.body.DocumentJson2),
        });
        dbEvent.set(objToManage);
        await dbEvent.save();

        auditLog.addAuditLogs(
            AuditModules.Event,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Update Event Status
exports.ManageEventStatus = async function (req, res) {
    try {
        if (req.token.UserRoleId > enums.UserRole.Principal.value) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'You are not authorized.',
            });
        }
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, ccEventStatusModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let dbEvent = await db.Event.findOne({
            where: {
                Id: req.body.Id,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        if (!dbEvent) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Event not found.',
            });
        }

        if (dbEvent.Status == 2) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Event once approved cannot be rejected.',
            });
        }

        let auditAction = '';

        resMes = constants.SUCCESS_UPDATE_CO_CURRICULAR_EVENT;

        let today = await common.getDate();

        let objToManage = {
            PublishDate: req.body.Status == enums.EventStatus.Approved.value ? new Date() : null,
            Status:
                req.body.Status == enums.EventStatus.Approved.value ? enums.EventStatus.Approved.value : enums.EventStatus.Rejected.value,
            UpdatedBy: req.token.UserId,
            UpdatedOn: today,
        };

        dbEvent.set(objToManage);
        await dbEvent.save();

        auditAction = enums.AuditAction.Updated.key;

        auditLog.addAuditLogs(
            AuditModules.Event,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );

        if (dbEvent.Status == 2) {
            // Notification
            let eventDate = await common.getFromFormat(dbEvent.StartDate, 'dd/mm/yyyy');
            let eventStartTime = await common.convertTimFormatFrom24To12(dbEvent.StartTime);
            let notificationData = {
                EntityId: dbEvent.Id,
                Module: notifications.Event.Module,
                Title: notifications.Event.Title,
                Description: common.replaceString(notifications.Event.Body, {
                    '{{Title}}': dbEvent.Title,
                    '{{StartDate}}': eventDate,
                    '{{StartTime}}': eventStartTime,
                }),
            };
            // notification
            common.createNotification(
                req, // Request Object
                notificationData, // Notification Data
                notifications.Activity.Permissions, // Permissions
                notifications.Activity.Value, // Entity Name
                dbEvent.IsForAllUser ? [] : db.UserRoleIdsJSON, // UserRoles
                dbEvent.IsForAllUser ? [] : db.UserIdsJSON, // UserIds
                [], // BoardIds
                [], // LocationIds
                [], // ClassIds
                [], // SectionIds
                [], // SubjectIds
                [] // StudentAcademicYearMappingIds
            );
            // common.createNotification(req, notificationData, null, null, null,  dbEvent.IsForAllUser ? [] : JSON.parse(dbEvent.UserIdsJSON))
        }
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Update Event Status
exports.ManageEventCompleted = async function (req, res) {
    try {
        var resMes = '';

        let dbEvent = await db.Event.findOne({
            where: {
                Id: req.body.Id,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        if (!dbEvent) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Event not found.',
            });
        }

        let today = await common.getDate();

        let objToManage = {
            IsCompleted: 1,
            UpdatedBy: req.token.UserId,
            UpdatedOn: today,
        };

        dbEvent.set(objToManage);
        await dbEvent.save();

        auditLog.addAuditLogs(
            AuditModules.Event,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
