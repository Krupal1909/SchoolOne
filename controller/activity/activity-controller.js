const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');
const activityModel = {
    Title: 'required',
    Topic: 'required',
    StartDate: 'required',
    EndDate: 'required',
    StartTime: 'required',
    EndTime: 'required',
};

const statusModel = {
    Id: 'required',
    Status: 'required',
};

// Manage Activity
exports.ManageActivity = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        var resMes = '';
        var notificationData = {
            Title: notifications.Activity.Title,
            Module: notifications.Activity.Module,
        };

        var notificationAction = '';
        let { isValidate, validationError } = await validator(req.body, activityModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Topic: req.body.Topic,
            Title: req.body.Title,
            SpeakerName: req.body.SpeakerName,
            SeatsAvailable: req.body.SeatsAvailable,
            IsVolunteerRequired: req.body.IsVolunteerRequired,
            NoOfVolunteer: req.body.IsVolunteerRequired == true ? req.body.NoOfVolunteer : 0,
            Description: req.body.Description,
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            StartTime: req.body.StartTime,
            EndTime: req.body.EndTime,
            Location: req.body.Location,
            IsForAllUser: req.body.IsForAllUser,
            UserRoleIdsJSON: JSON.stringify(req.body.IsForAllUser == false ? req.body.UserRoleIdsJSON : []),
            UserIdsJSON: JSON.stringify(req.body.IsForAllUser == false ? req.body.UserIdsJSON : []),
            ClassIdsJSON: JSON.stringify(req.body.IsForAllUser == false ? req.body.ClassIdsJSON : []),
            SectionIdsJSON: JSON.stringify(req.body.IsForAllUser == false ? req.body.SectionIdsJSON : []),
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            AttachmentJson: JSON.stringify(req.body.AttachmentJson),
            DocumentJson2: JSON.stringify([]),
        });

        let auditAction = '';
        if (req.body.Id) {
            const validationActivity = await db.Activity.findOne({
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                    IsDeleted: false,
                },
                raw: true,
            });
            if (validationActivity.Status == enums.ActivityStatus.Approved.value && req.token.UserRoleId == enums.UserRole.Faculty.value) {
                await common.rollbackTransaction(transaction)
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Activity/Function once approved cannot be updated.',
                });
            }

            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Activity.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            resMes = objToManage.IsDeleted ? con.ACTIVITY_DELETED : con.ACTIVITY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            notificationAction = objToManage.IsDeleted ? 'Deleted' : 'Rescheduled';
            let ActivityDate = await common.getFromFormat(objToManage.StartDate, 'dd/mm/yyyy');
            let ActivityStartTime = await common.convertTimFormatFrom24To12(objToManage.StartTime);
            if (objToManage.IsDeleted) {
                notificationData.Description = common.replaceString(notifications.ActivityDeleted.Body, {
                    '{{Title}}': req.body.Title,
                    '{{Action}}': notificationAction,
                });
                notificationData.EntityId = req.body.Id;
            }
            notificationData.Description = common.replaceString(notifications.Activity.Body, {
                '{{Title}}': req.body.Title,
                '{{Action}}': notificationAction,
                '{{StartDate}}': ActivityDate,
                '{{StartTime}}': ActivityStartTime,
            });
            notificationData.EntityId = req.body.Id;
        } else {
            resMes = con.ACTIVITY_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            objToManage.Status = enums.ActivityStatus.Pending.value;

            const dbActivity = await db.Activity.create(objToManage, { transaction });

            req.body.ActivityId = dbActivity.Id;
            auditAction = enums.AuditAction.Created.key;
            notificationAction = 'Scheduled';
            let ActivityDate = await common.getFromFormat(dbActivity.StartDate, 'dd/mm/yyyy');
            let ActivityStartTime = await common.convertTimFormatFrom24To12(dbActivity.StartTime);
            notificationData.Description = common.replaceString(notifications.Activity.Body, {
                '{{Title}}': req.body.Title,
                '{{Action}}': notificationAction,
                '{{StartDate}}': ActivityDate,
                '{{StartTime}}': ActivityStartTime,
            });
            notificationData.EntityId = dbActivity.Id;
        }
        // notification
        common.createNotification(
            req, // Request Object
            notificationData, // Notification Data
            notifications.Activity.Permissions, // Permissions
            notifications.Activity.Value, // Entity Name
            notifications.Activity.UserRoles, // UserRoles
            [], // UserIds
            [], // BoardIds
            [], // LocationIds
            [], // ClassIds
            [], // SectionIds
            [], // SubjectIds
            [] // StudentAcademicYearMappingIds
        );
        auditLog.addAuditLogs(
            AuditModules.Activity,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );

        // Notification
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

//Get all Activity
exports.GetAllActivity = async function (req, res) {
    try {
        let whereCondition = {
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        };
        if (req.token.UserRoleId > enums.UserRole.Faculty.value) {
            whereCondition.Status = enums.ActivityStatus.Approved.value;
            whereCondition.EndDate = { $gte: new Date() };
        }

        if (req.token.UserRoleId > enums.UserRole.Principal.value && req.token.UserRoleId < enums.UserRole.Student.value) {
            whereCondition['$or'] = [
                {
                    Status: enums.ActivityStatus.Approved.value,
                    IsCompleted: false,
                },
                {
                    CreatedBy: req.token.ParentId ? req.token.StudentUserId : req.token.UserId,
                },
            ];
        }

        let skip, take;
        if (req.body.state) {
            skip = req.body.state.skip !== undefined ? parseInt(req.body.state.skip) : undefined;
            take = req.body.state.take !== undefined ? parseInt(req.body.state.take) : undefined;
        }

        let responseData = await db.Activity.findAndCountAll({
            where: { ...whereCondition },
            attributes: {
                include: [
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
                    [Sequelize.col('CreatedByData.Id'), 'CreatedById'],
                ],
            },
            include: [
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
            order: [['CreatedOn', 'DESC']],
            ...(take !== undefined && { limit: take }),
            ...(skip !== undefined && { offset: skip }),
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
            row.AttachmentJson = JSON.parse(row.AttachmentJson);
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

            if (!row.UserIdsJSON.includes(req.token.UserId)) {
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
            data.StatusName = enums.ActivityStatus.get(data.Status);
        });

        auditLog.addAuditLogs(
            AuditModules.Activity,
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

//Get Seminar By Id
exports.GetActivityById = async function (req, res) {
    try {
        const responseData = await db.Activity.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            raw: true,
        });

        responseData.ClassIdsJSON = JSON.parse(responseData.ClassIdsJSON);
        responseData.UserRoleIdsJSON = JSON.parse(responseData.UserRoleIdsJSON);
        responseData.SectionIdsJSON = JSON.parse(responseData.SectionIdsJSON);
        responseData.UserIdsJSON = JSON.parse(responseData.UserIdsJSON);
        responseData.AttachmentJson = JSON.parse(responseData.AttachmentJson);
        responseData.DocumentJson2 = JSON.parse(responseData.DocumentJson2);

        auditLog.addAuditLogs(
            AuditModules.Activity,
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

// Update Activity Status
exports.ManageActivityStatus = async function (req, res) {
    try {
        if (req.token.UserRoleId > enums.UserRole.Principal.value) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'You are not authorized.',
            });
        }
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, statusModel);
        if (!isValidate)
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let dbActivity = await db.Activity.findOne({
            where: {
                Id: req.body.Id,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        if (!dbActivity) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Activity not found.',
            });
        }

        if (dbActivity.Status == enums.ActivityStatus.Approved.value) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Activity once approved cannot be rejected.',
            });
        }

        let auditAction = '';

        resMes = con.ACTIVITY_UPDATED;

        let currentDate = await common.getDate();

        let objToManage = {
            PublishedOn: req.body.Status == enums.ActivityStatus.Approved.value ? new Date() : null,
            Status:
                req.body.Status == enums.ActivityStatus.Approved.value
                    ? enums.ActivityStatus.Approved.value
                    : enums.ActivityStatus.Rejected.value,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };

        dbActivity.set(objToManage);
        await dbActivity.save();

        auditAction = enums.AuditAction.Updated.key;

        if (dbActivity.Status == enums.ActivityStatus.Approved.value) {
            let ActivityDate = await common.getFromFormat(dbActivity.StartDate, 'dd/mm/yyyy');
            let ActivityStartTime = await common.convertTimFormatFrom24To12(dbActivity.StartTime);
            let notificationData = {
                Title: notifications.ActivityApproved.Title,
                Description: common.replaceString(notifications.ActivityApproved.Body, {
                    '{{Title}}': dbActivity?.Title,
                    '{{StartDate}}': ActivityDate,
                    '{{StartTime}}': ActivityStartTime,
                }),
                Module: notifications.ActivityApproved.Module,
                EntityId: dbActivity.Id,
            };
            // notification
            common.createNotification(
                req, // Request Object
                notificationData, // Notification Data
                notifications.ActivityApproved.Permissions, // Permissions
                notifications.ActivityApproved.Value, // Entity Name
                dbActivity.IsForAllUser ? [] : dbActivity.UserRoleIdsJSON, // UserRoles
                dbActivity.IsForAllUser ? [] : dbActivity.UserIdsJSON, // UserIds
                [], // BoardIds
                [], // LocationIds
                [], // ClassIds
                [], // SectionIds
                [], // SubjectIds
                [] // StudentAcademicYearMappingIds
            );
        }

        auditLog.addAuditLogs(
            AuditModules.Activity,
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

//Manage seminar Document
exports.ManageActivityDocument = async function (req, res) {
    try {
        let resMes = '';
        let dbActivity = await db.Activity.findOne({
            where: {
                Id: req.body.Id,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        if (!dbActivity) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Activity not found.',
            });
        }

        let objToManage = new Object({
            DocumentJson2: JSON.stringify(req.body.DocumentJson2),
        });
        dbActivity.set(objToManage);
        await dbActivity.save();
        auditLog.addAuditLogs(
            AuditModules.ActivityReport,
            enums.AuditAction.Uploaded.key,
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

// Update Activity Status
exports.ManageActivityCompleted = async function (req, res) {
    try {
        var resMes = '';

        let dbActivity = await db.Activity.findOne({
            where: {
                Id: req.body.Id,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        if (!dbActivity) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Activity not found.',
            });
        }

        let today = await common.getDate();

        let objToManage = {
            IsCompleted: 1,
            UpdatedBy: req.token.UserId,
            UpdatedOn: today,
        };

        dbActivity.set(objToManage);
        await dbActivity.save();
        auditLog.addAuditLogs(
            AuditModules.Activity,
            enums.AuditAction.Updated.key,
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
