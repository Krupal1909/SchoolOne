const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const _ = require('lodash');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const postModel = {
    Location: 'required',
    Caption: 'required',
    // DocumentJson: 'required',
    Type: 'required',
};
const postCommentModel = {
    PostId: 'required',
    Comment: 'required',
};

// Manage Post
exports.ManagePost = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, postModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        if (req?.body?.DocumentJson?.length > 5) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Max limit for images 5.',
            });
        }

        let objToManage = new Object({
            Location: String(req.body.Location).trim(),
            Type: req.body.Type,
            FileType: req.body.FileType,
            Caption: String(req.body.Caption).trim(),
            DocumentJson: JSON.stringify(req.body.DocumentJson),
            Video: JSON.stringify(req.body.Video),
            YoutubeLink: req.body.YoutubeLink,
            UserId: req.token.UserId,
        });

        let auditAction = '';
        if (req.body.Id) {
            const dbPost = await db.Post.findOne({
                where: {
                    Id: Number(req.body.Id),
                    IsDeleted: false,
                },
                raw: true,
            });
            if (req.token.UserRoleId > enums.UserRole.Principal.value && dbPost.UserId != req.token.UserId) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Post not found.',
                });
            }
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Post.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            resMes = objToManage.IsDeleted ? con.POST_DELETED : con.POST_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.POST_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            objToManage.BranchId = Number(req.token.BranchId);
            objToManage.AcademicYearId = Number(req.token.AcademicYearId);

            await db.Post.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.TimelinePost,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Manage Post
exports.DeleteMyPost = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        const current = await common.getDate();

        const dbPost = await db.Post.findOne({
            where: {
                Id: Number(req.params.id),
                UserId: req.token.UserId,
                IsDeleted: false,
            },
            transaction,
        });

        if (!dbPost) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                message: 'Post not found.',
            });
        }

        dbPost.set({
            UpdatedBy: req.token.UserId,
            UpdatedOn: current,
            IsDeleted: true,
        });

        await dbPost.save({ transaction });

        auditLog.addAuditLogs(
            AuditModules.TimelinePost,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: 'post deleted successfully.',
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        return common.throwException(error, res);
    }
};

//Get all Post
exports.GetAllPost = async function (req, res) {
    try {
        // set filters
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };

        if (req?.body?.customFilters?.Type) {
            matchCond.Type = req.body.customFilters.Type;
        }

        let userFilter;

        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'FirstName') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LastName') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        // custom sort
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'FirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'LastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.Post.findAndCountAll({
            where: {
                $and: [matchCond, filters],
            },
            attributes: {
                include: [
                    [Sequelize.col('UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.col('UserIdData.LastName'), 'LastName'],
                    [Sequelize.col('UserIdData.UserProfile.UserProfileImage'), 'UserProfileImage'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    where: userFilter,
                    required: userFilter ? true : false,
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
            ],
            raw: true,
            order: [sort.length > 0 ? sort : ['CreatedOn', 'DESC']],
            offset: page,
            limit: pageSize,
        });

        // to check if current has liked the fetched posts
        let dbPostLikes = await db.PostLikes.findAll({
            attributes: [
                'PostId',
                'UserId',
                'CreatedOn',
                [Sequelize.col('UserIdData.FirstName'), 'FirstName'],
                [Sequelize.col('UserIdData.LastName'), 'LastName'],
                [Sequelize.col('UserIdData.UserProfile.UserProfileImage'), 'UserProfileImage'],
            ],
            where: {
                $and: [
                    {
                        PostId: {
                            $in: responseData.rows.map((e) => e.Id),
                        },
                    },
                    // { UserId: Number(req.token.UserId) },
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
            ],
            raw: true,
        });

        // to check if current has saved the fetched posts
        let dbSavedPost = await db.SavedPost.findAll({
            where: {
                $and: [
                    {
                        PostId: {
                            $in: responseData.rows.map((e) => e.Id),
                        },
                    },
                    { UserId: Number(req.token.UserId) },
                ],
            },
            raw: true,
        });

        let dbPostLikesCount = await db.PostLikes.findAll({
            attributes: [[Sequelize.fn('COUNT', 'UserId'), 'TotalLikes'], 'PostId'],
            where: {
                PostId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
            },
            group: ['PostId'],
            raw: true,
        });

        let dbPostCommentsCount = await db.PostComments.findAll({
            attributes: [[Sequelize.fn('COUNT', 'UserId'), 'TotalComments'], 'PostId'],
            where: {
                IsDeleted: false,
                PostId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
            },
            group: ['PostId'],
            raw: true,
        });

        const groupedLikes = _.groupBy(dbPostLikes, 'PostId');
        responseData.rows.forEach((data) => {
            data.DocumentJson = JSON.parse(data.DocumentJson);
            data.Video = JSON.parse(data.Video);

            data.IsLiked = false;
            data.IsSaved = false;
            data.TotalLikes = 0;
            data.TotalComments = 0;
            data.PostLikes = groupedLikes[data.Id];
            if (groupedLikes[data.Id] && groupedLikes[data.Id].some((i) => i.PostId == data.Id && i.UserId == Number(req.token.UserId))) {
                data.IsLiked = true;
            }
            if (dbSavedPost.some((i) => i.PostId == data.Id)) {
                data.IsSaved = true;
            }

            const postLikes = dbPostLikesCount.find((i) => i.PostId == data.Id);
            if (postLikes) data.TotalLikes = Number(postLikes.TotalLikes);

            const postComments = dbPostCommentsCount.find((i) => i.PostId == data.Id);
            if (postComments) data.TotalComments = Number(postComments.TotalComments);
        });

        auditLog.addAuditLogs(
            AuditModules.TimelinePost,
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

//Get Post By Id
exports.GetPostById = async function (req, res) {
    try {
        const responseData = await db.Post.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            attributes: {
                include: [
                    [Sequelize.col('UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.col('UserIdData.LastName'), 'LastName'],
                    [Sequelize.col('UserIdData.UserProfile.UserProfileImage'), 'UserProfileImage'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
            ],
            raw: true,
            nest: true,
        });
        responseData.DocumentJson = JSON.parse(responseData.DocumentJson);
        responseData.Video = JSON.parse(responseData.Video);
        responseData.IsLiked = false;
        responseData.IsSaved = false;

        let dbPostLikes = await db.PostLikes.findOne({
            where: {
                PostId: responseData.Id,
                UserId: Number(req.token.UserId),
            },
            raw: true,
        });
        if (dbPostLikes) {
            responseData.IsLiked = true;
        }

        let dbSavedPost = await db.SavedPost.findOne({
            where: {
                PostId: responseData.Id,
                UserId: Number(req.token.UserId),
            },
            raw: true,
        });
        if (dbSavedPost) {
            responseData.IsSaved = true;
        }

        let dbPostLikesCount = await db.PostLikes.count({
            where: {
                PostId: responseData.Id,
            },
            raw: true,
        });
        responseData.TotalLikes = dbPostLikesCount;

        let dbPostCommentsCount = await db.PostComments.count({
            where: {
                PostId: responseData.Id,
            },
            raw: true,
        });

        responseData.TotalComments = dbPostCommentsCount;

        auditLog.addAuditLogs(
            AuditModules.TimelinePost,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            { Id: req.params.id },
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

async function GetUserPost(req, UserId) {
    // set filters
    let matchCond = {
        IsDeleted: false,
        UserId: Number(UserId),
        BranchId: Number(req.token.BranchId),
        AcademicYearId: Number(req.token.AcademicYearId),
    };
    let userFilter;

    if (req.body.state.filter) {
        let removeValFromIndex = [];
        for (i = 0; i < req.body.state.filter.filters.length; i++) {
            if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'FirstName') {
                userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                removeValFromIndex.push(i);
            }
            if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LastName') {
                userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                removeValFromIndex.push(i);
            }
        }
        for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
    }

    let { filters, sort, page, pageSize } = common.getKendoObject(req);

    // custom sort
    if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
        if (req.body.state.sort[0].field == 'FirstName') {
            sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
        } else if (req.body.state.sort[0].field == 'LastName') {
            sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
        }
    }

    let responseData = await db.Post.findAndCountAll({
        where: {
            $and: [matchCond, filters],
        },
        attributes: {
            include: [
                [Sequelize.col('UserIdData.FirstName'), 'FirstName'],
                [Sequelize.col('UserIdData.LastName'), 'LastName'],
                [Sequelize.col('UserIdData.UserProfile.UserProfileImage'), 'UserProfileImage'],
            ],
        },
        include: [
            {
                model: db.User,
                as: 'UserIdData',
                attributes: [],
                where: userFilter,
                required: userFilter ? true : false,
                include: [
                    {
                        model: db.UserProfile,
                        attributes: [],
                    },
                ],
            },
        ],
        raw: true,
        order: [sort.length > 0 ? sort : ['CreatedOn', 'DESC']],
        offset: page,
        limit: pageSize,
    });

    // to check if current has liked the fetched posts
    let dbPostLikes = await db.PostLikes.findAll({
        attributes: [
            'PostId',
            'UserId',
            [Sequelize.col('UserIdData.FirstName'), 'FirstName'],
            [Sequelize.col('UserIdData.LastName'), 'LastName'],
            [Sequelize.col('UserIdData.UserProfile.UserProfileImage'), 'UserProfileImage'],
        ],
        where: {
            $and: [
                {
                    PostId: {
                        $in: responseData.rows.map((e) => e.Id),
                    },
                },
                // { UserId: Number(req.token.UserId) },
            ],
        },
        include: [
            {
                model: db.User,
                as: 'UserIdData',
                attributes: [],
                include: [
                    {
                        model: db.UserProfile,
                        attributes: [],
                    },
                ],
            },
        ],
        raw: true,
    });

    let dbSavedPost = await db.SavedPost.findAll({
        where: {
            $and: [
                {
                    PostId: {
                        $in: responseData.rows.map((e) => e.Id),
                    },
                },
                { UserId: Number(req.token.UserId) },
            ],
        },
        raw: true,
    });

    let dbPostLikesCount = await db.PostLikes.findAll({
        attributes: [[Sequelize.fn('COUNT', 'UserId'), 'TotalLikes'], 'PostId'],
        where: {
            PostId: {
                $in: responseData.rows.map((e) => e.Id),
            },
        },
        group: ['PostId'],
        raw: true,
    });

    let dbPostCommentsCount = await db.PostComments.findAll({
        attributes: [[Sequelize.fn('COUNT', 'UserId'), 'TotalComments'], 'PostId'],
        where: {
            PostId: {
                $in: responseData.rows.map((e) => e.Id),
            },
        },
        group: ['PostId'],
        raw: true,
    });

    const groupedLikes = _.groupBy(dbPostLikes, 'PostId');
    responseData.rows.forEach((data) => {
        data.DocumentJson = JSON.parse(data.DocumentJson);
        data.Video = JSON.parse(data.Video);

        data.IsLiked = false;
        data.IsSaved = false;
        data.TotalLikes = 0;
        data.TotalComments = 0;
        data.PostLikes = groupedLikes[data.Id];
        if (groupedLikes[data.Id] && groupedLikes[data.Id].some((i) => i.PostId == data.Id && i.UserId == Number(req.token.UserId))) {
            data.IsLiked = true;
        }
        if (dbSavedPost.some((i) => i.PostId == data.Id)) {
            data.IsSaved = true;
        }

        const postLikes = dbPostLikesCount.find((i) => i.PostId == data.Id);
        if (postLikes) data.TotalLikes = Number(postLikes.TotalLikes);

        const postComments = dbPostCommentsCount.find((i) => i.PostId == data.Id);
        if (postComments) data.TotalComments = Number(postComments.TotalComments);
    });

    auditLog.addAuditLogs(
        AuditModules.TimelinePost,
        enums.AuditAction.Visited.key,
        req.token.UserId,
        req.token.BranchId,
        req.token.FirstName + ' ' + req.token.LastName,
        null,
        null,
        false
    );
    return {
        data: responseData.rows,
        total: responseData.count,
    };
}

//My Post
exports.GetMyPost = async function (req, res) {
    try {
        const responseData = await GetUserPost(req, req.token.UserId);
        return res.status(HttpStatusCode.OK).json(responseData);
    } catch (error) {
        common.throwException(error, res);
    }
};

//My Post
exports.GetPostByUser = async function (req, res) {
    try {
        const responseData = await GetUserPost(req, req.params.userId);
        return res.status(HttpStatusCode.OK).json(responseData);
    } catch (error) {
        common.throwException(error, res);
    }
};

//  Manage Post Likes
exports.ManagePostLikes = async function (req, res) {
    try {
        // create object from request data
        let objToManage = new Object({
            PostId: req.body.PostId,
            UserId: Number(req.token.UserId),
        });

        const dbPost = await db.Post.findOne({
            where: {
                Id: req.body.PostId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: ['Id', 'FirstName', 'LastName'],
                },
            ],
            raw: true,
            nest: true,
        });

        if (!dbPost) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.POST_NOT_FOUND,
            });
        }

        let resMes, auditAction;

        const dbPostLikes = await db.PostLikes.findOne({
            where: {
                PostId: req.body.PostId,
                UserId: Number(req.token.UserId),
            },
            order: [['CreatedOn', 'DESC']],
        });
        if (dbPostLikes) {
            await db.PostLikes.destroy({
                where: {
                    Id: dbPostLikes.Id,
                },
            });

            resMes = con.POST_UNLIKED;
            auditAction = enums.AuditAction.Deleted.key;
        } else {
            objToManage.CreatedOn =  moment().format();

            await db.PostLikes.create(objToManage);
            resMes = con.POST_LIKED;
            auditAction = enums.AuditAction.Created.key;

            var LikedBy = req.token.FirstName;
            if (req.token.LastName) LikedBy += ` ${req.token.LastName}`;

            common.createNotification(
                req,
                {
                    Title: common.replaceString(notifications.TimelineLike.Title, { '{{UserFirstName}}': dbPost.UserIdData.FirstName }),
                    Module: notifications.TimelineLike.Module,
                    Description: common.replaceString(notifications.TimelineLike.Body, { '{{LikedBy}}': LikedBy }),
                    EntityId: dbPost.Id,
                },
                notifications.TimelineLike.Permissions,
                notifications.TimelineLike.Value,
                notifications.TimelineLike.UserRoles,
                [dbPost.UserId]
            );
        }

        auditLog.addAuditLogs(
            AuditModules.TimelineLike,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//  Manage Saved Post
exports.ManageSavedPost = async function (req, res) {
    try {
        // create object from request data
        let objToManage = new Object({
            PostId: req.body.PostId,
            UserId: Number(req.token.UserId),
        });

        let resMes, auditAction;

        const dbSavedPost = await db.SavedPost.findOne({
            where: {
                PostId: req.body.PostId,
                UserId: Number(req.token.UserId),
            },
            order: [['CreatedOn', 'DESC']],
        });
        if (dbSavedPost) {
            await db.SavedPost.destroy({
                where: {
                    Id: dbSavedPost.Id,
                },
            });

            resMes = con.POST_UNSAVED;
            auditAction = enums.AuditAction.Deleted.key;
        } else {
            objToManage.CreatedOn = await common.getDate();
            await db.SavedPost.create(objToManage);
            resMes = con.POST_SAVED;
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.SavedPost,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Post
exports.GetMySavedPost = async function (req, res) {
    try {
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        const dbSavedPost = await db.SavedPost.findAll({
            attributes: ['Id', 'PostId'],
            where: {
                UserId: req.token.UserId,
            },
            raw: true,
        });

        let responseData = await db.Post.findAndCountAll({
            where: {
                Id: { $in: dbSavedPost.map((i) => i.PostId) },
                $and: [matchCond, filters],
            },
            attributes: {
                include: [
                    [Sequelize.col('UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.col('UserIdData.LastName'), 'LastName'],
                    [Sequelize.col('UserIdData.UserProfile.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.col('UserIdData.UserProfileId'), 'UserProfileId'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: ['Id'],
                    required: true,
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
            ],
            order: [sort.length > 0 ? sort : ['CreatedOn', 'DESC']],
            offset: page,
            limit: pageSize,
        });

        responseData = JSON.parse(JSON.stringify(responseData));

        // let dbUsers = await db.UserProfile.findAll({
        //     where: {
        //         Id: {
        //             $in: responseData.rows.map((e) => e.UserProfileId),
        //         },
        //     },
        //     raw: true,
        // });

        // to check if current has liked the fetched posts
        let dbPostLikes = await db.PostLikes.findAll({
            attributes: [
                'PostId',
                'UserId',
                [Sequelize.col('UserIdData.FirstName'), 'FirstName'],
                [Sequelize.col('UserIdData.LastName'), 'LastName'],
                [Sequelize.col('UserIdData.UserProfile.UserProfileImage'), 'UserProfileImage'],
            ],
            where: {
                $and: [
                    {
                        PostId: {
                            $in: responseData.rows.map((e) => e.Id),
                        },
                    },
                    // { UserId: Number(req.token.UserId) },
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
            ],
            raw: true,
        });

        let dbPostLikesCount = await db.PostLikes.findAll({
            attributes: [[Sequelize.fn('COUNT', 'UserId'), 'TotalLikes'], 'PostId'],
            where: {
                PostId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
            },
            group: ['PostId'],
            raw: true,
        });

        let dbPostCommentsCount = await db.PostComments.findAll({
            attributes: [[Sequelize.fn('COUNT', 'UserId'), 'TotalComments'], 'PostId'],
            where: {
                IsDeleted: false,
                PostId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
            },
            group: ['PostId'],
            raw: true,
        });

        const groupedLikes = _.groupBy(dbPostLikes, 'PostId');
        responseData.rows.forEach((data) => {
            data.DocumentJson = JSON.parse(data.DocumentJson);
            data.Video = JSON.parse(data.Video);


            // data.UserProfileImage = null;
            data.UserProfileImage = data.UserProfileImage ? data.UserProfileImage : null;
            data.IsLiked = false;
            data.IsSaved = true; // default true since all post are saved only
            data.TotalLikes = 0;
            data.TotalComments = 0;

            data.PostLikes = groupedLikes[data.Id];
            if (groupedLikes[data.Id] && groupedLikes[data.Id].some((i) => i.PostId == data.Id && i.UserId == Number(req.token.UserId))) {
                data.IsLiked = true;
            }

            const postLikes = dbPostLikesCount.find((i) => i.PostId == data.Id);
            if (postLikes) data.TotalLikes = Number(postLikes.TotalLikes);

            const postComments = dbPostCommentsCount.find((i) => i.PostId == data.Id);
            if (postComments) data.TotalComments = Number(postComments.TotalComments);
        });

        auditLog.addAuditLogs(
            AuditModules.TimelinePost,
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
        return common.throwException(error, res);
    }
};

// Create PostComments
exports.CreatePostComments = async function (req, res) {
    try {
        // const currentDate = await common.getDate();
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, postCommentModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        const dbPost = await db.Post.findOne({
            where: {
                Id: req.body.PostId,
                IsDeleted: false,
            },
            raw: true,
        });

        if (!dbPost) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.POST_NOT_FOUND,
            });
        }

        var objToManage = new Object({
            PostId: req.body.PostId,
            Comment: req.body.Comment,
            UserId: req.token.UserId,
        });

        if (req.body.CommentId) {
            const dbParent = await db.PostComments.findOne({
                where: {
                    IsDeleted: false,
                    Id: req.body.CommentId,
                },
                raw: true,
            });

            if (!dbParent) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Invalid Comment.',
                });
            }

            objToManage.CommentId = dbParent.Id;
        }

        let auditAction = '';

        resMes = con.POSTCOMMENT_CREATED;
        objToManage.CreatedOn = moment().format();

        await db.PostComments.create(objToManage);

        auditAction = enums.AuditAction.Created.key;

        var CommentBy = req.token.FirstName;
        if (req.token.LastName) CommentBy += ` ${req.token.LastName}`;

        common.createNotification(
            req,
            {
                Title: common.replaceString(notifications.TimelineComment.Title, { '{{CommentBy}}': CommentBy }),
                Module: notifications.TimelineComment.Module,
                Description: common.replaceString(notifications.TimelineComment.Body, { '{{Comment}}': objToManage.Comment }),
                EntityId: dbPost.Id,
            },
            notifications.TimelineComment.Permissions,
            notifications.TimelineComment.Value,
            notifications.TimelineComment.UserRoles,
            [dbPost.UserId]
        );

        auditLog.addAuditLogs(
            AuditModules.TimelineComment,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get All comments by Post Id
exports.GetAllPostComments = async function (req, res) {
    try {
        const responseData = await db.PostComments.findAll({
            where: {
                CommentId: null,
                PostId: Number(req.params.postId),
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.fn('concat', Sequelize.col('User.FirstName'), ' ', Sequelize.col('User.LastName')), 'FullName'],
                    [Sequelize.col('User.UserRoleId'), 'UserRoleId'],
                    [Sequelize.col('User.UserProfile.UserProfileImage'), 'UserProfileImage'],
                ],
            },
            include: [
                {
                    model: db.User,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.PostComments,
                    as: 'Replies',
                    required: false,
                    where: {
                        IsDeleted: false,
                    },
                    attributes: [
                        'Id',
                        'CommentId',
                        'Comment',
                        'CreatedOn',
                        'UserId',
                        [Sequelize.literal('[Replies->UserIdData].[UserRoleId]'), 'UserRoleId'],
                        [Sequelize.literal(`CONCAT([Replies->UserIdData].[FirstName], ' ',[Replies->UserIdData].[LastName])`), 'FullName'],
                        [Sequelize.literal('[Replies->UserIdData->UserProfile].[UserProfileImage]'), 'UserProfileImage'],
                    ],
                    include: [
                        {
                            model: db.User,
                            as: 'UserIdData',
                            attributes: [],
                            include: [
                                {
                                    model: db.UserProfile,
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.TimelineComment,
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
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get All likes by Post Id
exports.GetAllPostLikes = async function (req, res) {
    try {
        const responseData = await db.PostLikes.findAll({
            where: {
                PostId: Number(req.params.postId),
            },
            attributes: {
                include: [
                    [Sequelize.fn('concat', Sequelize.col('User.FirstName'), ' ', Sequelize.col('User.LastName')), 'FullName'],
                    [Sequelize.col('User.UserRoleId'), 'UserRoleId'],
                    [Sequelize.col('User.UserProfile.UserProfileImage'), 'UserProfileImage'],
                ],
            },
            include: [
                {
                    model: db.User,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
            ],
        });
        auditLog.addAuditLogs(
            AuditModules.TimelineLike,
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
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Delete PostComments
exports.DeletePostComments = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let dbPostComments = await db.PostComments.findOne({
            where: {
                Id: Number(req.params.id),
                UserId: Number(req.token.UserId),
                // BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['CreatedOn', 'DESC']],
            transaction,
        });
        if (!dbPostComments) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Comment not found.',
            });
        }

        dbPostComments.set({ IsDeleted: true });
        await dbPostComments.save({ transaction });

        await db.PostComments.update(
            {
                IsDeleted: true,
            },
            {
                where: {
                    IsDeleted: false,
                    CommentId: dbPostComments.Id,
                },
                transaction,
            }
        );

        auditLog.addAuditLogs(
            AuditModules.TimelineComment,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            { Id: req.params.id }
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: 'Comment Deleted',
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
