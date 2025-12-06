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
const ideasModel = {
    Title: 'required',
};

// Manage Ideas
exports.ManageIdeas = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, ideasModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Title: String(req.body.Title).trim(),
            IdeaCategoryId: req.body.IdeaCategoryId,
            Description: String(req.body.Description).trim(),
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            Status: enums.IdeaStatus.Pending.value,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Ideas.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.IDEAS_DELETED : con.IDEAS_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.IDEAS_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.Ideas.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.IdeaBox,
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

//Get all Ideas
exports.GetAllIdeas = async function (req, res) {
    try {
        var whereCondition = {};

        if (req.query.Status) {
            whereCondition.Status = req.query.Status;
        }
        let responseData = await db.Ideas.findAndCountAll({
            where: {
                // AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                ...whereCondition,
            },
            attributes: [
                'Id',
                'Title',
                'Description',
                'Attachment',
                'Status',
                'CreatedOn',
                'CreatedBy',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [
                    Sequelize.fn('concat', Sequelize.col('ApprovedByIdData.FirstName'), ' ', Sequelize.col('ApprovedByIdData.LastName')),
                    'ApprovedByName',
                ],
                [
                    Sequelize.literal(`(
                        SELECT COUNT(*)
                        FROM "Reactions" AS "Likes"
                        WHERE "Likes"."IdeasId" = "Ideas"."Id"
                        AND "Likes"."Type" = 0
                        AND "Likes"."Status" = 1
                        AND "Likes"."IsDeleted" = 0
                    )`),
                    'LikeCount',
                ],
                [
                    Sequelize.literal(`(
                        SELECT COUNT(*)
                        FROM "Reactions" AS "Comments"
                        WHERE "Comments"."IdeasId" = "Ideas"."Id"
                        AND "Comments"."Type" = 1
                        AND "Comments"."IsDeleted" = 0
                    )`),
                    'CommentsCount',
                ],
                [
                    Sequelize.literal(`(
                        SELECT CASE WHEN COUNT(*) > 0 THEN 1 ELSE 0 END 
                        FROM "Reactions" AS "UserReaction"
                        WHERE "UserReaction"."IdeasId" = "Ideas"."Id"
                        AND "UserReaction"."Type" = 0
                        AND "UserReaction"."Status" = 1
                        AND "UserReaction"."UserId" = '${req.token.UserId}'
                    )`),
                    'likedStatus',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ApprovedByIdData',
                    attributes: [],
                },
                {
                    model: db.IdeaCategory,
                    as: 'IdeaCategory',
                    attributes: ['Id', 'Name'],
                },
                {
                    model: db.Reactions,
                    as: 'Reactions',
                    attributes: [],
                    required: false,
                },
            ],
            group: [
                'Ideas.Id',
                'Ideas.Title',
                'Ideas.Description',
                'Ideas.Attachment',
                'Ideas.Status',
                'Ideas.CreatedOn',
                'Ideas.CreatedBy',
                'CreatedByData.FirstName',
                'CreatedByData.LastName',
                'ApprovedByIdData.FirstName',
                'ApprovedByIdData.LastName',
                'IdeaCategory.Id',
                'IdeaCategory.Name',
            ],
            order: [['CreatedOn', 'DESC']],
        });

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.Attachment = JSON.parse(data.Attachment);
        });

        auditLog.addAuditLogs(
            AuditModules.IdeaBox,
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

//Get all Ideas
exports.GetAllIdeasName = async function (req, res) {
    try {
        let responseData = await db.Ideas.findAll({
            where: { AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Title'],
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

//Get Ideas By Id
exports.GetIdeasById = async function (req, res) {
    try {
        const responseData = await db.Ideas.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            raw: true,
        });
        responseData.Attachment = JSON.parse(responseData.Attachment);

        auditLog.addAuditLogs(
            AuditModules.IdeaBox,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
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

// Get My Ideas
exports.GetMyIdeas = async function (req, res) {
    try {
        if (!req.token || !req.token.UserId) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({
                status: HttpStatusCode.UNAUTHORIZED,
                message: 'Unauthorized access',
            });
        }

        let responseData = await db.Ideas.findAll({
            where: {
                CreatedBy: req.token.UserId,
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'Title',
                'Description',
                'Attachment',
                'CreatedOn',
                'Status',
                'CreatedBy',
                [
                    Sequelize.fn('concat', Sequelize.literal('CreatedByData.FirstName'), ' ', Sequelize.literal('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                // [Sequelize.literal(`SUM(CASE WHEN "Reactions"."Type" = 0 AND "Reactions"."Status" = 1 THEN 1 ELSE 0 END)`), 'LikeCount'],
                // [Sequelize.literal(`SUM(CASE WHEN "Reactions"."Type" = 1 THEN 1 ELSE 0 END)`), 'CommentsCount'],
                [
                    Sequelize.literal(`(
                        SELECT COUNT(*)
                        FROM "Reactions" AS "Comments" 
                        WHERE "Comments"."IdeasId" = "Ideas"."Id"
                        AND "Comments"."Type" = 0 AND "Comments"."Status" = 1 AND "Comments"."IsDeleted" = 0
                    )`),
                    'LikeCount',
                ],
                [
                    Sequelize.literal(`(
                        SELECT COUNT(*)
                        FROM "Reactions" AS "Comments" 
                        WHERE "Comments"."IdeasId" = "Ideas"."Id"
                        AND "Comments"."Type" = 1 AND "Comments"."IsDeleted" = 0
                    )`),
                    'CommentsCount',
                ],
                [
                    Sequelize.literal(`(
                        SELECT CASE WHEN COUNT(*) > 0 THEN 1 ELSE 0 END 
                        FROM "Reactions" AS "UserReaction"
                        WHERE "UserReaction"."IdeasId" = "Ideas"."Id"
                        AND "UserReaction"."Type" = 0
                        AND "UserReaction"."Status" = 1
                        AND "UserReaction"."UserId" = '${req.token.UserId}'
                    )`),
                    'likedStatus',
                ],
                [
                    Sequelize.fn('concat', Sequelize.col('ApprovedByIdData.FirstName'), ' ', Sequelize.col('ApprovedByIdData.LastName')),
                    'ApprovedByName',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ApprovedByIdData',
                    attributes: [],
                },
                {
                    model: db.IdeaCategory,
                    as: 'IdeaCategory',
                    attributes: ['Id', 'Name'],
                },
                {
                    model: db.Reactions,
                    as: 'Reactions',
                    attributes: [],
                    required: false,
                },
            ],
            group: [
                'Ideas.Id',
                'Ideas.Title',
                'Ideas.Description',
                'Ideas.Attachment',
                'Ideas.Status',
                'Ideas.CreatedOn',
                'Ideas.CreatedBy',
                'CreatedByData.FirstName',
                'CreatedByData.LastName',
                'IdeaCategory.Id',
                'IdeaCategory.Name',
                'Reactions.Id',
                'Reactions.Type',
                'Reactions.Status',
                'Reactions.UserId',
                'ApprovedByIdData.FirstName',
                'ApprovedByIdData.LastName',
            ],
            order: [['CreatedOn', 'DESC']],
        });

        responseData.forEach((data) => {
            data.Attachment = JSON.parse(data.Attachment);
        });

        auditLog.addAuditLogs(
            AuditModules.IdeaBox,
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

exports.ManageStatusUpdate = async function (req, res) {
    try {
        var resMes = '',
            auditAction = '';

        let dbStatus = await db.Ideas.findOne({
            where: {
                Id: req.body.Id,
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        if (!dbStatus) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Status not found.',
            });
        }

        let today = await common.getDate();

        let newStatus;
        let approvedId;
        let notificationStatus = '';
        if (req.body.Status == enums.IdeaStatus.Approved.value) {
            newStatus = enums.IdeaStatus.Approved.value;
            approvedId = req.token.UserId;
            notificationStatus = 'Approved';
        } else if (req.body.Status == enums.IdeaStatus.Rejected.value) {
            newStatus = enums.IdeaStatus.Rejected.value;
            approvedId = req.token.UserId;
            notificationStatus = 'Rejected';
        } else if (req.body.Status == enums.IdeaStatus.Pending.value) {
            newStatus = enums.IdeaStatus.Pending.value;
            notificationStatus = 'Pending';
        } else {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Invalid status provided.',
            });
        }

        let objToManage = {
            Status: newStatus,
            UpdatedBy: req.token.UserId,
            UpdatedOn: today,
            ApprovedById: approvedId,
        };

        resMes = con.IDEAS_STATUS;
        dbStatus.set(objToManage);
        await dbStatus.save();
        dbStatus = JSON.parse(JSON.stringify(dbStatus));
        // eslint-disable-next-line no-unused-vars
        auditAction = enums.AuditAction.Updated.key;

        let notificationData = {
            Title: notifications.IdeaBoxStatusChanged.Title,
            Description: common.replaceString(notifications.IdeaBoxStatusChanged.Body, {
                '{{Title}}': dbStatus.Title,
                '{{Status}}': notificationStatus,
            }),
            Module: notifications.IdeaBoxStatusChanged.Module,
            EntityId: req.body.Id,
        };
        common.createNotification(
            req,
            notificationData,
            [],
            notifications.IdeaBoxStatusChanged.Value,
            [enums.UserRole.Student.value],
            [dbStatus.CreatedBy],
            [],
            [],
            [],
            [],
            [],
            []
        );

        auditLog.addAuditLogs(
            AuditModules.IdeaBox,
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
