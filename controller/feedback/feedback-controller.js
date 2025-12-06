var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
const Sequelize = require('sequelize');
var constants = require('../../constant');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');
const Op = Sequelize.Op;

const feedbackModel = {
    Title: 'required',
    StartDate: 'required',
    EndDate: 'required',
    AcademicYearId: 'required',
};

const feedbackQuestionModel = {
    FeedbackId: 'required',
    Question: 'required',
};

const feedbackQuestionOptionModel = {};

const feedbackAnswerModel = {
    FeedbackQuestionId: 'required',
};

//Manage Feedback
exports.ManageFeedback = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let resMes = '';
        let notificationAction = '';
        let { isValidate, validationError } = await validator(req.body, feedbackModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = {
            Title: req.body.Title,
            Description: req.body.Description,
            DataJSON: JSON.stringify(req.body.DataJSON),
            CanGiveMultiple: req.body.CanGiveMultiple,
            IsForAllUser: req.body.IsForAllUser,
            UserRoleIdsJSON: JSON.stringify(req.body.UserRoleIdsJSON),
            LocationIdsJSON: JSON.stringify(req.body.LocationIdsJSON),
            BoardIdsJSON: JSON.stringify(req.body.BoardIdsJSON),
            ClassIdsJSON: JSON.stringify(req.body.ClassIdsJSON),
            SectionIdsJSON: req?.body?.SectionIdsJSON?.length ? JSON.stringify(req.body.SectionIdsJSON) : null,
            UserIdsJSON: JSON.stringify(req.body.UserIdsJSON),
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: req.body.AcademicYearId === 0 ? null : req.body.AcademicYearId ? Number(req.body.AcademicYearId) : null,
        };

        let auditAction = '';
        let notificationData = {
            Module: notifications.Survey.Module,
            // Title: notifications.Survey.Title,
        };

        let dbFeedback;

        if (req.body.Id) {
            if (req.body.IsDeleted) resMes = constants.SUCCESS_DELETE_FEEDBACK;
            else {
                let dbUserFeedback = await db.UserFeedback.findOne({
                    where: {
                        FeedbackId: req.body.Id,
                        Status: { $ne: enums.FeedbackStatus.Pending },
                    },
                    transaction,
                });
                if (dbUserFeedback) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.FEEDBACK_ADDED,
                    });
                }
            }

            resMes = constants.SUCCESS_UPDATE_FEEDBACK;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Feedback.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            notificationData.EntityId = req.body.Id;
            notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
        } else {
            resMes = constants.SUCCESS_CREATE_FEEDBACK;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            dbFeedback = await db.Feedback.create(objToManage, { transaction });
            auditAction = enums.AuditAction.Created.key;
            notificationData.EntityId = dbFeedback.Id;
            notificationAction = 'added';
        }

        let userIds = JSON.parse(objToManage.UserIdsJSON);
        if (Array.isArray(userIds)) {
            let userFeedbackEntries = [];
            userIds.forEach((userId) => {
                userFeedbackEntries.push({
                    UserId: userId,
                    FeedbackId: req.body.Id || dbFeedback.Id,
                    Status: enums.FeedbackStatus.Pending,
                });
            });

            await db.UserFeedback.bulkCreate(userFeedbackEntries, { transaction });
        }

        // Audit log
        auditLog.addAuditLogs(
            AuditModules.Feedback,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );
        notificationData.Title = common.replaceString(notifications.Survey.Title, { '{{Action}}': notificationAction });
        notificationData.Description = common.replaceString(notifications.Survey.Body, { '{{Action}}': notificationAction });

        common.createNotification(
            req,
            notificationData,
            [],
            notifications.Survey.Value, // Entity Name
            [],
            req.body.IsForAllUser ? [] : req.body.UserIdsJSON,
            [],
            [],
            [],
            [],
            [],
            req.body.studentAcademicYearMappingIds
        );
        // common.createNotification(req, notificationData, null, null, null, req.body.IsForAllUser ? [] : req.body.UserIdsJSON)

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

exports.ManageFeedbackQuestionOption = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, feedbackQuestionOptionModel);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const optionNames = req.body.OptionName;
        if (!Array.isArray(optionNames) || optionNames.length === 0) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'OptionName should be a non-empty array',
            });
        }

        const bulkOptions = optionNames.map((optionName) => ({
            FeedbackQuestionId: Number(req.body.FeedbackQuestionId),
            OptionName: optionName,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
            IsDeleted: false,
        }));

        await db.FeedbackQuestionOption.bulkCreate(bulkOptions);

        for (let option of bulkOptions) {
            auditLog.addAuditLogs(
                AuditModules.Feedback,
                enums.AuditAction.Created.key,
                req.token.UserId,
                req.token.BranchId,
                req.token.FirstName + ' ' + req.token.LastName,
                option,
                option.OptionName
            );
        }

        return res.json({
            status: HttpStatusCode.OK,
            message: 'Feedback Question Options created successfully',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.ManageFeedbackQuestion = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let { isValidate, validationError } = await validator(req.body, feedbackQuestionModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let feedbackType;
        if (req.body.Type == enums.FeedbackType.Mcq.value) {
            feedbackType = enums.FeedbackType.Mcq.value;
        } else if (req.body.Type == enums.FeedbackType.Paragraph.value) {
            feedbackType = enums.FeedbackType.Paragraph.value;
        } else if (req.body.Type == enums.FeedbackType.Rating.value) {
            feedbackType = enums.FeedbackType.Rating.value;
        }
        let objToManage = {
            FeedbackId: Number(req.body.FeedbackId),
            Question: req.body.Question,
            Type: feedbackType,
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            NoOfOption: req.body.NoOfOption,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
        };

        let auditAction = '';
        let feedbackQuestion;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted === true;

            await db.FeedbackQuestion.update(objToManage, {
                where: { Id: req.body.Id, BranchId: Number(req.token.BranchId), AcademicYearId: Number(req.token.AcademicYearId) },
                transaction,
            });
            feedbackQuestion = await db.FeedbackQuestion.findByPk(req.body.Id, { transaction });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;

            // Update or create options
            if (req.body.OptionName && req.body.OptionName.length > 0) {
                const bulkOptions = req.body.OptionName.map((option) => ({
                    FeedbackQuestionId: req.body.Id,
                    OptionName: typeof option === 'string' ? option : option.OptionName,
                    AcademicYearId: Number(req.token.AcademicYearId),
                    BranchId: Number(req.token.BranchId),
                    CreatedBy: req.token.UserId,
                    CreatedOn: moment().format(),
                    IsDeleted: false,
                }));

                await db.FeedbackQuestionOption.destroy({
                    where: { FeedbackQuestionId: req.body.Id },
                    transaction,
                });

                await db.FeedbackQuestionOption.bulkCreate(bulkOptions, { transaction });
            }
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            feedbackQuestion = await db.FeedbackQuestion.create(objToManage, { transaction });
            auditAction = enums.AuditAction.Created.key;

            // Create options
            if (req.body.OptionName && req.body.OptionName.length > 0) {
                const bulkOptions = req.body.OptionName.map((option) => ({
                    FeedbackQuestionId: feedbackQuestion.Id,
                    OptionName: typeof option === 'string' ? option : option.OptionName,
                    AcademicYearId: Number(req.token.AcademicYearId),
                    BranchId: Number(req.token.BranchId),
                    CreatedBy: req.token.UserId,
                    CreatedOn: moment().format(),
                    IsDeleted: false,
                }));

                await db.FeedbackQuestionOption.bulkCreate(bulkOptions, { transaction });
            }
        }

        auditLog.addAuditLogs(
            AuditModules.FeedbackQuestion,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Question
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: req.body.Id ? 'Feedback Question updated successfully' : 'Feedback Question created successfully',
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// exports.ManageFeedbackAnswer = async function (req, res) {
//     try {
//         let { isValidate, validationError } = await validator(req.body, feedbackAnswerModel);
//         if (!isValidate) {
//             return res.json({
//                 status: HttpStatusCode.UNPROCESSABLE_ENTITY,
//                 data: validationError,
//             });
//         }

//         const objToManage = {
//             FeedbackQuestionId: Number(req.body.FeedbackQuestionId),
//             FeedbackQuestionOptionId: req.body.FeedbackQuestionOptionId ? Number(req.body.FeedbackQuestionOptionId) : null,
//             UserId: req.token.UserId,
//             Answer: req.body.Answer,
//             AcademicYearId: Number(req.token.AcademicYearId),
//             BranchId: Number(req.token.BranchId),
//             CreatedBy: req.token.UserId,
//             CreatedOn: moment().format(),
//             IsDeleted: false,
//         };

//         await db.FeedbackAnswer.create(objToManage);

//         auditLog.addAuditLogs(
//             AuditModules.Feedback,
//             enums.AuditAction.Created.key,
//             req.token.UserId,
//             req.token.BranchId,
//             req.token.FirstName + ' ' + req.token.LastName,
//             objToManage,
//             objToManage.Answer
//         );

//         return res.json({
//             status: HttpStatusCode.OK,
//             message: 'Feedback Answer created successfully',
//         });
//     } catch (error) {
//         common.throwException(error, res);
//     }
// };

exports.ManageFeedbackAnswer = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let { isValidate, validationError } = await validator(req.body, feedbackAnswerModel);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let userFeedback = await db.UserFeedback.findOne({
            where: {
                UserId: req.token.UserId,
                FeedbackId: req.body.FeedbackId,
            },
            transaction,
        });

        if (userFeedback && userFeedback.Status === enums.FeedbackStatus.Completed) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'All answers for this feedback have already been given.',
            });
        } else if (!userFeedback) {
            userFeedback = await db.UserFeedback.create(
                {
                    UserId: req.token.UserId,
                    FeedbackId: req.body.FeedbackId,
                    Status: enums.FeedbackStatus.Ongoing,
                },
                { transaction }
            );
        }

        let objToManage = {
            FeedbackQuestionId: Number(req.body.FeedbackQuestionId),
            FeedbackQuestionOptionId: req.body.FeedbackQuestionOptionId ? Number(req.body.FeedbackQuestionOptionId) : null,
            UserId: req.token.UserId,
            Answer: req.body.Answer,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
            IsDeleted: false,
        };
        objToManage.UserFeedbackId = userFeedback.Id;

        const dbAnsweredQuestion = await db.FeedbackAnswer.findOne({
            where: {
                FeedbackQuestionId: req.body.FeedbackQuestionId,
                IsDeleted: false,
                UserId: req.token.UserId,
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
            },
        });

        if (dbAnsweredQuestion) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'You have already answered this question.',
            });
        }

        await db.FeedbackAnswer.create(objToManage, { transaction });

        let feedbackQuestions = await db.FeedbackQuestion.findAll({
            attributes: ['Id'],
            where: {
                FeedbackId: req.body.FeedbackId,
                IsDeleted: false,
            },
            transaction,
        });
        let feedbackQuestionIds = feedbackQuestions.map((question) => question.Id);

        let feedbackAnswers = await db.FeedbackAnswer.findAll({
            attributes: ['FeedbackQuestionId'],
            where: {
                FeedbackQuestionId: {
                    [Sequelize.Op.in]: feedbackQuestionIds,
                },
                UserId: req.token.UserId,
                IsDeleted: false,
            },
            transaction,
        });
        let answeredQuestionIds = feedbackAnswers.map((answer) => answer.FeedbackQuestionId);

        if (answeredQuestionIds.length === feedbackQuestionIds.length) {
            userFeedback.set({ Status: enums.FeedbackStatus.Completed });
            await userFeedback.save({ transaction });
        }

        auditLog.addAuditLogs(
            AuditModules.Feedback,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Answer
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: 'Feedback Answer created successfully',
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

//Get Feedback
exports.GetAllFeedback = async function (req, res) {
    try {
        // eslint-disable-next-line no-unused-vars
        const currentDate = new Date();
        var whereCondition = {};

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            whereCondition = {
                [Op.or]: [{ AcademicYearId: Number(req.token.AcademicYearId) }, { AcademicYearId: null }],
                ...whereCondition,
            };
        }

        var responseData = await db.Feedback.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                // StartDate: { [Sequelize.Op.lte]: currentDate },
                // EndDate: { [Sequelize.Op.gte]: currentDate },
                ...whereCondition,
            },
            order: [['CreatedOn', 'DESC']],
        });
        auditLog.addAuditLogs(
            AuditModules.Feedback,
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

//Get Feedback By Id
exports.GetFeedbackById = async function (req, res) {
    try {
        let responseData = await db.Feedback.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.FeedbackQuestion,
                    as: 'FeedbackQuestions',
                    where: { IsDeleted: false },
                    required: false,
                    include: [
                        {
                            model: db.FeedbackQuestionOption,
                            as: 'FeedbackQuestionOptions',
                            where: { IsDeleted: false },
                            required: false,
                        },
                        {
                            model: db.FeedbackAnswer,
                            as: 'FeedbackAnswers',
                            where: { IsDeleted: false },
                            required: false,
                            attributes: {
                                include: [
                                    [
                                        Sequelize.fn(
                                            'concat',
                                            Sequelize.col('FeedbackQuestions.FeedbackAnswers.CreatedByData.FirstName'),
                                            ' ',
                                            Sequelize.col('FeedbackQuestions.FeedbackAnswers.CreatedByData.LastName')
                                        ),
                                        'CreatedByName',
                                    ],
                                ],
                            },
                            include: [
                                {
                                    model: db.User,
                                    as: 'CreatedByData',
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                },
                {
                    model: db.UserFeedback,
                    as: 'UserFeedbacks',
                    attributes: ['Id', 'Status', 'UserId'],
                    required: false,
                    where: {
                        UserId: req.token.UserId,
                    },
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Feedback,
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
            message: constants.SUCCESS_FEEDBACK_BY_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetFeedbackQuestionById = async function (req, res) {
    try {
        const feedbackQuestionId = Number(req.params.id);

        if (!feedbackQuestionId) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Invalid FeedbackQuestionId',
            });
        }

        const feedbackQuestion = await db.FeedbackQuestion.findOne({
            where: { Id: feedbackQuestionId, IsDeleted: false },
            include: [
                {
                    model: db.FeedbackQuestionOption,
                    as: 'FeedbackQuestionOptions',
                    where: { IsDeleted: false },
                    required: false,
                },
                {
                    model: db.FeedbackAnswer,
                    as: 'FeedbackAnswers',
                    where: { IsDeleted: false },
                    required: false,
                },
            ],
        });

        if (!feedbackQuestion) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                message: 'Feedback Question not found',
            });
        }

        return res.json({
            data: feedbackQuestion,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
