const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');

//Get all Reactions
exports.GetAllReactions = async function (req, res) {
    try {
        let responseData = await db.Reactions.findAndCountAll({
            where: { IsDeleted: false },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.Reactions,
            enums.AuditAction.Visited.key,
            req.token.UserId,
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

// Manage Reactions
exports.ManageLikes = async function (req, res) {
    try {
        let resMes = '';
        const userId = req.token.UserId;
        const ideaId = req.body.IdeasId;

        if (!ideaId) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'IdeasId is required',
            });
        }

        let existingReaction = await db.Reactions.findOne({
            where: {
                Type: 0,
                UserId: userId,
                IdeasId: ideaId,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });
        let auditAction = '';

        if (existingReaction) {
            let dataToUpdate = {
                UpdatedBy: userId,
                UpdatedOn: moment().format(),
                Status: existingReaction.Status === 0 ? 1 : 0,
            };
            existingReaction.set(dataToUpdate);
            await existingReaction.save();

            resMes = con.REACTIONS_UPDATED;
            auditAction = enums.AuditAction.Updated.key;
        } else {
            const objToManage = {
                UserId: userId,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                Type: 0,
                Status: 1,
                IdeasId: ideaId,
                CreatedBy: userId,
                CreatedOn: moment().format(),
            };

            existingReaction = await db.Reactions.create(objToManage);
            resMes = con.LIKE_CREATED;
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.Reactions,
            auditAction,
            userId,
            req.token.FirstName + ' ' + req.token.LastName,
            existingReaction,
            existingReaction.Name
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
exports.AddComment = async function (req, res) {
    try {
        let resMes = '';
        const userId = req.token.UserId;
        const { IdeasId } = req.body;

        if (!IdeasId) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'IdeasId are required',
            });
        }

        const objToManage = {
            UserId: userId,
            Type: 1,
            IdeasId: IdeasId,
            Description: req?.body?.Description,
            CreatedBy: userId,
            CreatedOn: moment().format(),
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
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

// Reply a Comment
exports.ReplyComment = async function (req, res) {
    try {
        let resMes = '';

        // const { IdeasId } = req.body.IdeasId;
        if (!req.body.IdeasId) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'IdeasId are required',
            });
        }

        let existingComment = await db.Reactions.findOne({
            where: {
                // UserId: req.token.UserId,
                IdeasId: req.body.IdeasId,
                Id: req.body.commentId,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });
        if (existingComment) {
            const objToManage = {
                UserId: req.token.UserId,
                Type: 1,
                IdeasId: req.body.IdeasId,
                Description: req?.body?.Description,
                CommentId: req.body.commentId,
                CreatedBy: req.token.UserId,
                CreatedOn: moment().format(),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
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
        } else {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: con.REACTIONS_NOT_FOUND,
            });
        }
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get comments by IdeasId
exports.GetCommentsByIdeasId = async function (req, res) {
    try {
        const { id } = req.params;

        let responseData = await db.Reactions.findAll({
            where: {
                Type: 1,
                IdeasId: id,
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
                'CommentId',
                'UserId',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [
                    Sequelize.fn('concat', Sequelize.col('UpdatedByData.FirstName'), ' ', Sequelize.col('UpdatedByData.LastName')),
                    'UpdatedByName',
                ],
            ],
            include: [
                {
                    model: db.Reactions,
                    as: 'ReplyReactions',
                    where: {
                        IsDeleted: false,
                    },
                    required: false,
                    attributes: [
                        'Id',
                        'Description',
                        'CreatedOn',
                        'UpdatedOn',
                        'CommentId',
                        'UserId',
                        [
                            Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                            'CreatedByName',
                        ],
                        [
                            Sequelize.fn('concat', Sequelize.col('UpdatedByData.FirstName'), ' ', Sequelize.col('UpdatedByData.LastName')),
                            'UpdatedByName',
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
                            as: 'UpdatedByData',
                            attributes: [],
                        },
                    ],
                    separate: true,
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
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
// Get likes by IdeasId
exports.GetLikesByIdeasId = async function (req, res) {
    try {
        const { id } = req.params;

        let responseData = await db.Reactions.findAll({
            where: {
                Type: 0,
                IdeasId: id,
                IsDeleted: false,
                Status: 1,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            attributes: [
                'CreatedOn',
                'UpdatedOn',
                [
                    Sequelize.fn('concat', Sequelize.literal('CreatedByData.FirstName'), ' ', Sequelize.literal('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [
                    Sequelize.fn('concat', Sequelize.literal('UpdatedByData.FirstName'), ' ', Sequelize.literal('UpdatedByData.LastName')),
                    'UpdatedByName',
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
                    as: 'UpdatedByData',
                    attributes: [],
                },
                {
                    model: db.Reactions,
                    as: 'ReplyReactions',
                    attributes: ['CreatedOn'],
                },
            ],
            raw: true,
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.DeleteComment = async function (req, res) {
    try {
        var currentDate = await common.getDate();
        if (!req.body.Id) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'CommentId is required',
            });
        }

        const existingComment = await db.Reactions.findOne({
            where: {
                Id: req.body.Id,
                Type: 1,
                BranchId: Number(req.token.BranchId),
                //  AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
        });

        if (!existingComment) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Comment not found',
            });
        }

        existingComment.set({
            IsDeleted: true,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        });
        await existingComment.save();

        await db.Reactions.update(
            {
                IsDeleted: true,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            },

            {
                where: {
                    CommentId: existingComment.Id,
                },
            }
        );

        await auditLog.addAuditLogs(
            AuditModules.Reactions,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            message: con.COMMENT_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
