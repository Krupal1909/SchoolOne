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
const discussionForumModel = {
    Title: 'required',
};

// Manage Discussion Forum
exports.ManageDiscussionForum = async function (req, res) {
    try {
        var resMes = '';
        let notificationAction = '';
        let notificationData = {
            Title: notifications.DiscussionForum.Title,
            Module: notifications.DiscussionForum.Module,
        };
        let { isValidate, validationError } = await validator(req.body, discussionForumModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let newType;
        if (req.body.TypeOfMember == enums.TypeOfMember.Alumina.value) {
            newType = enums.TypeOfMember.Alumina.value;
        } else if (req.body.TypeOfMember == enums.TypeOfMember.Student.value) {
            newType = enums.TypeOfMember.Student.value;
        } else if (req.body.TypeOfMember == enums.TypeOfMember.Both.value) {
            newType = enums.TypeOfMember.Both.value;
        }

        let objToManage = new Object({
            Title: String(req.body.Title).trim(),
            TypeOfMember: newType,
            Description: req.body.Description,
            Photo: req.body.Photo ? JSON.stringify(req.body.Photo) : null,
            Document: req.body.Document ? JSON.stringify(req.body.Document) : null,
            Status: enums.DiscussionForum.Active.value,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: req.body.AcademicYearId == 0 ? null : req.body.AcademicYearId,
        });

        let auditAction = '',
            dbDiscussionForum;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.DiscussionForum.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    // AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.DISCUSSION_FORUM_DELETED : con.DISCUSSION_FORUM_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;

            // notification
            notificationData.EntityId = req.body.Id;
            notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
        } else {
            resMes = con.DISCUSSION_FORUM_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            dbDiscussionForum = await db.DiscussionForum.create(objToManage);
            auditAction = enums.AuditAction.Created.key;

            // notification
            notificationData.EntityId = dbDiscussionForum.Id;
            notificationAction = 'added';
        }
        notificationData.Description = common.replaceString(notifications.DiscussionForum.Body, { '{{Action}}': notificationAction });

        common.createNotification(
            req,
            notificationData,
            [],
            con.NOTIFICATION_DISCUSSION_FORUM_CREATED,
            [enums.UserRole.Student.value],
            [],
            [],
            [],
            [],
            [],
            [],
            []
        );

        auditLog.addAuditLogs(
            AuditModules.DiscussionForum,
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

// Add a Comment
exports.AddDiscussionForumComment = async function (req, res) {
    try {
        let resMes = '';
        const userId = req.token.UserId;

        if (!req.body.DiscussionForumId) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'DiscussionForumId are required',
            });
        }

        const objToManage = {
            UserId: userId,
            Type: 1,
            DiscussionForumId: req?.body?.DiscussionForumId,
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            Description: req?.body?.Description,
            CreatedBy: userId,
            CreatedOn: moment().format(),
            BranchId: Number(req.token.BranchId),
            // AcademicYearId: Number(req.token.AcademicYearId),
        };

        await db.Reactions.create(objToManage);
        resMes = con.COMMENT_CREATED;

        const dbDiscussionForum = await db.DiscussionForum.findOne({
            where: {
                Id: req?.body?.DiscussionForumId,
                IsDeleted: false,
            },
            raw: true,
        });
        var CommentBy = req.token.FirstName;
        if (req.token.LastName) CommentBy += ` ${req.token.LastName}`;

        let notificationData = {
            Title: common.replaceString(notifications.DiscussionForumCommented.Title, { '{{CommentBy}}': CommentBy }),
            Description: common.replaceString(notifications.TimelineComment.Body, { '{{Comment}}': objToManage.Description }),
            Module: notifications.DiscussionForumCommented.Module,
            EntityId: dbDiscussionForum.Id,
        };

        common.createNotification(
            req,
            notificationData,
            [],
            notifications.DiscussionForumCommented.Value, // Entity Name
            [],
            [dbDiscussionForum.CreatedBy],
            [],
            [],
            [],
            [],
            [],
            []
        );
        auditLog.addAuditLogs(
            AuditModules.Reactions,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Delete My Discussion Forum
exports.DeleteMyDiscussionForum = async function (req, res) {
    try {
        let resMes = '';
        const dbDiscussionForum = await db.DiscussionForum.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                CreatedBy: req.token.UserId,
            },
        });

        if (!dbDiscussionForum) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: con.DISCUSSION_FORUM_NOT_FOUND,
            });
        }

        dbDiscussionForum.set({
            IsDeleted: true,
        });
        dbDiscussionForum.save();

        resMes = con.DISCUSSION_FORUM_DELETED;

        auditLog.addAuditLogs(
            AuditModules.DiscussionForum,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Reply a Comment
exports.ReplyDiscussionForumComment = async function (req, res) {
    try {
        let resMes = '';

        if (!req.body.DiscussionForumId) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'DiscussionForumId are required',
            });
        }

        let existingComment = await db.Reactions.findOne({
            where: {
                // UserId: req.token.UserId,
                DiscussionForumId: Number(req.body.DiscussionForumId),
                Id: Number(req.body.commentId),
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        if (!existingComment) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: con.REACTIONS_NOT_FOUND,
            });
        }

        const objToManage = {
            UserId: req.token.UserId,
            Type: 1,
            DiscussionForumId: req.body.DiscussionForumId,
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            Description: req?.body?.Description,
            CommentId: req.body.commentId,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
        };
        await db.Reactions.create(objToManage);
        resMes = con.COMMENT_CREATED;

        auditLog.addAuditLogs(
            AuditModules.Reactions,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllDiscussionForum = async function (req, res) {
    try {
        let customFilter = [];
        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        if (req.body?.customFilters?.AcademicYearId) req.body.customFilters.AcademicYearIds = [req.body.customFilters.AcademicYearId];
        if (req.body?.customFilters?.AcademicYearIds?.length > 0) {
            const IsAllAcademicYear = req.body.customFilters.AcademicYearIds.includes(0);
            if (IsAllAcademicYear) {
                customFilter.push({ $or: [{ AcademicYearId: { $in: req.body.customFilters.AcademicYearIds } }, { AcademicYearId: null }] });
            } else {
                customFilter.push({ AcademicYearId: { $in: req.body.customFilters.AcademicYearIds } });
            }
        }

        if (req.body?.customFilters?.Title) {
            customFilter.push({ Title: req.body.customFilters.Title });
        }

        const academicYearCond = [];
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            academicYearCond.push({
                $or: [
                    {
                        AcademicYearId: null,
                    },
                    {
                        AcademicYearId: Number(req.token.AcademicYearId),
                    },
                    { CreatedBy: req.token.ParentId ? req.token.StudentUserId : req.token.UserId },
                ],
            });
        }

        let whereCondition = {
            $and: [...customFilter, ...academicYearCond],
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        };
        if (filters) whereCondition['$and'].push(filters);
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            whereCondition.Status = enums.DiscussionForum.Active.value;

            if (req.token.IsAlumni) {
                whereCondition.$or = [
                    { TypeOfMember: enums.TypeOfMember.Alumina.value },
                    { TypeOfMember: enums.TypeOfMember.Both.value },
                    { CreatedBy: req.token.UserId },
                ];
            } else if (req.token.IsAlumni === false) {
                whereCondition.$or = [
                    { TypeOfMember: enums.TypeOfMember.Student.value },
                    { TypeOfMember: enums.TypeOfMember.Both.value },
                    { CreatedBy: req.token.UserId },
                ];
            }
        }

        let responseData = await db.DiscussionForum.findAndCountAll({
            where: whereCondition,
            attributes: [
                'Id',
                'AcademicYearId',
                'Title',
                'Description',
                'Photo',
                'Document',
                'Status',
                'TypeOfMember',
                'CreatedOn',
                'CreatedBy',
                [
                    Sequelize.fn('CONCAT', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [Sequelize.col('CreatedByData.UserProfile.UserProfileImage'), 'UserProfileImage'],
                [
                    Sequelize.literal(`(
                        SELECT COUNT(*)
                        FROM "Reactions" AS "Comments" 
                        WHERE "Comments"."DiscussionForumId" = "DiscussionForum"."Id"
                        AND "Comments"."Type" = 1 AND "Comments"."IsDeleted" = 0
                    )`),
                    'CommentsCount',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                        },
                    ],
                },
            ],
            group: [
                'DiscussionForum.Id',
                'DiscussionForum.Title',
                'DiscussionForum.TypeOfMember',
                'DiscussionForum.Description',
                'DiscussionForum.Photo',
                'DiscussionForum.Document',
                'DiscussionForum.Status',
                'DiscussionForum.CreatedOn',
                'DiscussionForum.CreatedBy',
                'CreatedByData.FirstName',
                'CreatedByData.LastName',
                'CreatedByData.UserProfile.UserProfileImage',
                'AcademicYearId',
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        responseData.count = responseData.rows.length;

        responseData.rows.forEach((data) => {
            data.Photo = JSON.parse(data.Photo);
        });

        responseData.rows.forEach((data) => {
            data.Document = JSON.parse(data.Document);
        });

        auditLog.addAuditLogs(
            AuditModules.DiscussionForum,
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

//Get Customer By Id
exports.GetDiscussionForumById = async function (req, res) {
    try {
        const responseData = await db.DiscussionForum.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'AcademicYearId',
                'Title',
                'Description',
                'Photo',
                'Document',
                'TypeOfMember',
                'Status',
                'CreatedOn',
                'CreatedBy',
                [
                    Sequelize.fn('concat', Sequelize.literal('CreatedByData.FirstName'), ' ', Sequelize.literal('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [Sequelize.col('CreatedByData.UserProfile.UserProfileImage'), 'UserProfileImage'],
                [Sequelize.literal(`SUM(CASE WHEN "Reactions"."Type" = 1 THEN 1 ELSE 0 END)`), 'CommentsCount'],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Reactions,
                    as: 'Reactions',
                    attributes: [],
                    required: false,
                },
            ],
            group: [
                'DiscussionForum.Id',
                'DiscussionForum.AcademicYearId',
                'DiscussionForum.Title',
                'DiscussionForum.TypeOfMember',
                'DiscussionForum.Description',
                'DiscussionForum.Photo',
                'DiscussionForum.Document',
                'DiscussionForum.Status',
                'DiscussionForum.CreatedOn',
                'DiscussionForum.CreatedBy',
                'CreatedByData.FirstName',
                'CreatedByData.LastName',
                'CreatedByData.UserProfile.UserProfileImage',
                'Reactions.Id',
                'Reactions.Type',
                'Reactions.Attachment',
                'Reactions.UserId',
            ],
        });

        responseData.Document = JSON.parse(responseData.Document);
        responseData.Photo = JSON.parse(responseData.Photo);

        auditLog.addAuditLogs(
            AuditModules.DiscussionForum,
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

exports.GetCommentsByDiscussionForumId = async function (req, res) {
    try {
        const { id } = req.params;
        let responseData = await db.Reactions.findAll({
            where: {
                Type: 1,
                DiscussionForumId: id,
                IsDeleted: false,
                CommentId: null,
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
            },
            attributes: [
                'Id',
                'Description',
                'CreatedOn',
                'UpdatedOn',
                'Attachment',
                'UserId',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [Sequelize.col('CreatedByData.UserProfile.UserProfileImage'), 'UserProfileImage'],
            ],
            include: [
                {
                    model: db.Reactions,
                    as: 'ReplyReactions',
                    where: {
                        IsDeleted: false,
                    },
                    attributes: [
                        'Id',
                        'Description',
                        'CreatedOn',
                        'UpdatedOn',
                        'Attachment',
                        'UserId',
                        [
                            Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                            'CreatedByName',
                        ],
                        [Sequelize.col('CreatedByData.UserProfile.UserProfileImage'), 'UserProfileImage'],
                    ],
                    include: [
                        {
                            model: db.User,
                            as: 'CreatedByData',
                            attributes: [],
                            include: [
                                {
                                    model: db.UserProfile,
                                    as: 'UserProfile',
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                    separate: true,
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                        },
                    ],
                },
            ],
        });

        responseData.forEach((data) => {
            data.Attachment = JSON.parse(data.Attachment);
            if (data.ReplyReactions && data.ReplyReactions.length > 0) {
                data.ReplyReactions.forEach((reply) => {
                    reply.Attachment = JSON.parse(reply.Attachment);
                });
            }
        });

        auditLog.addAuditLogs(
            AuditModules.DiscussionForum,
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
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.UpdateStatusDiscussionForum = async function (req, res) {
    try {
        // create object from request data
        let objToManage = new Object({
            Status: req.body.Status == false ? 0 : 1,
        });

        let resMes, auditAction;

        const dbDiscussionForum = await db.DiscussionForum.findOne({
            where: {
                Id: Number(req.body.Id),
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        if (!dbDiscussionForum) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Not Data Found',
            });
        }
        dbDiscussionForum.set({
            Status: objToManage.Status,
            UpdatedBy: req.token.UserId,
            UpdatedOn: await common.getDate(),
        });
        await dbDiscussionForum.save();

        auditAction = enums.AuditAction.Updated.key;
        resMes = con.DISCUSSION_FORUM_UPDATED;

        let notificationAction = '';
        notificationAction = objToManage.Status == true ? 'Active' : 'InActive';

        let notificationData = {
            Title: notifications.DiscussionForumStatusChanged.Title,
            Description: common.replaceString(notifications.DiscussionForumStatusChanged.Body, {
                '{{Title}}': dbDiscussionForum.Title,
                '{{notificationAction}}': notificationAction,
            }),
            Module: notifications.DiscussionForumStatusChanged.Module,
            EntityId: dbDiscussionForum.Id,
        };
        common.createNotification(
            req,
            notificationData,
            [],
            notifications.DiscussionForumStatusChanged.Value, // Entity Name
            notifications.DiscussionForumStatusChanged.UserRoles,
            [],
            [],
            [],
            [],
            [],
            [],
            []
        );

        auditLog.addAuditLogs(
            AuditModules.DiscussionForum,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
