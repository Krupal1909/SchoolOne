var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
const Sequelize = require('sequelize');
var constants = require('../../constant');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const Op = Sequelize.Op;

const userFeedbackModel = {
    FeedbackGiven: 'required',
};

// eslint-disable-next-line no-unused-vars
const feedbackAnswerModel = {
    FeedbackId: 'required',
    answers: 'required',
};

//Give Feedback By User
exports.GiveFeedbackByUser = async function (req, res) {
    try {
        // const tokenData = await common.getTokenData(req);
        let { isValidate, validationError } = await validator(req.body, userFeedbackModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let dbFeedback = await db.Feedback.findOne({
            where: {
                Id: req.body.FeedbackId,
                LastDate: {
                    $gte: moment().format('YYYY/MM/DD'),
                },
                IsDeleted: false,
            },
        });
        if (dbFeedback == null) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.FEEDBACK_DATE_OVER,
            });
        }
        if (dbFeedback.CanGiveMultiple == false) {
            let dbUserFeedback = await db.UserFeedback.findOne({
                where: {
                    UserId: req.token.UserId,
                    FeedbackId: req.body.FeedbackId,
                },
            });
            if (dbUserFeedback != null) {
                return res.json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: constants.FEEDBACK_ALREADY_GIVEN,
                });
            }
        }
        let objToManage = new Object({
            UserId: req.token.UserId,
            FeedbackId: req.body.FeedbackId,
            FeedbackGiven: req.body.FeedbackGiven,
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
        });

        await db.UserFeedback.create(objToManage);
        auditLog.addAuditLogs(
            AuditModules.UserFeedback,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: constants.SUCCESS_FEEDBACK_GIVEN,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Give Feedback By User
// exports.GiveMassFeedbackAnswerByUser = async function (req, res) {
//     try {
//         const transformedAnswers = req.body.answer.map(answer => ({
//             FeedbackQuestionId: answer.QuestionId,
//             FeedbackQuestionOptionId: answer.QuestionOptionId,
//             Answer: answer.Answer,
//             AcademicYearId: Number(req.token.AcademicYearId),
//             BranchId: Number(req.token.BranchId),
//             CreatedBy: req.token.UserId,
//             UserId: req.token.UserId,
//             CreatedOn: moment().format(),
//             IsDeleted: false,
//         }));

//         await db.FeedbackAnswer.bulkCreate(transformedAnswers)

//         auditLog.addAuditLogs(AuditModules.UserFeedback, enums.AuditAction.Created.key, req.token.UserId, req.token.BranchId, req.token.FirstName + ' ' + req.token.LastName, null)
//         return res.json({
//             status: HttpStatusCode.OK,
//             message: constants.SUCCESS_FEEDBACK_GIVEN
//         })
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

exports.GiveMassFeedbackAnswerByUser = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        if (!Array.isArray(req.body.answers)) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Invalid data format. "answers" should be an array.',
            });
        }

        for (const answer of req.body.answers) {
            let { isValidate, validationError } = await validator(answer);
            if (!isValidate) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                    data: validationError,
                });
            }
        }

        let userFeedback = await db.UserFeedback.findOne({
            where: {
                UserId: req.token.UserId,
                FeedbackId: req.body.FeedbackId,
            },
            transaction,
        });

        if (userFeedback && userFeedback.Status === 3) {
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
                    Status: 2,
                },
                { transaction }
            );
        }

        const transformedAnswers = req.body.answers.map((answer) => ({
            FeedbackQuestionId: Number(answer.QuestionId),
            FeedbackQuestionOptionId: answer.QuestionOptionId ? Number(answer.QuestionOptionId) : null,
            Answer: answer.Answer,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            UserId: req.token.UserId,
            CreatedOn: moment().format(),
            IsDeleted: false,
            UserFeedbackId: userFeedback.Id,
        }));

        const feedbackQuestionIds = transformedAnswers.map((answer) => answer.FeedbackQuestionId);
        const existingAnswers = await db.FeedbackAnswer.findAll({
            where: {
                FeedbackQuestionId: {
                    [Sequelize.Op.in]: feedbackQuestionIds,
                },
                UserId: req.token.UserId,
                IsDeleted: false,
            },
            transaction,
        });

        if (existingAnswers.length > 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Some questions have already been answered.',
            });
        }

        await db.FeedbackAnswer.bulkCreate(transformedAnswers, { transaction });

        const allFeedbackQuestions = await db.FeedbackQuestion.findAll({
            attributes: ['Id'],
            where: {
                FeedbackId: req.body.FeedbackId,
                IsDeleted: false,
            },
            transaction,
        });

        const allFeedbackQuestionIds = allFeedbackQuestions.map((question) => question.Id);
        const userAnswers = await db.FeedbackAnswer.findAll({
            attributes: ['FeedbackQuestionId'],
            where: {
                FeedbackQuestionId: {
                    [Sequelize.Op.in]: allFeedbackQuestionIds,
                },
                UserId: req.token.UserId,
                IsDeleted: false,
            },
            transaction,
        });

        const answeredQuestionIds = userAnswers.map((answer) => answer.FeedbackQuestionId);

        if (answeredQuestionIds.length === allFeedbackQuestionIds.length) {
            userFeedback.set({ Status: 3 });
            await userFeedback.save({ transaction });
        }

        auditLog.addAuditLogs(
            AuditModules.UserFeedback,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: 'Feedback answers created successfully',
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

//Get All User Feedback
exports.GetAllUserFeedbackByFeedbackId = async function (req, res) {
    try {
        let responseData = await db.UserFeedback.findAndCountAll({
            where: {
                FeedbackId: Number(req.params.feedbackId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('FeedbackIdData.Title'), 'Title'],
                    [Sequelize.literal('FeedbackIdData.Type'), 'Type'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'FirstName'],
                    [Sequelize.literal('CreatedByData.LastName'), 'LastName'],
                ],
            },
            include: [
                {
                    model: db.Feedback,
                    as: 'FeedbackIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
            ],
        });
        auditLog.addAuditLogs(
            AuditModules.UserFeedback,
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

//Get All Feedback for User
exports.GetAllFeedbackForUser = async function (req, res) {
    try {
        const currentDate = new Date();
        var whereCondition = {};

        // const tokenData = await common.getTokenData(req);
        var responseData = {
            rows: [],
            count: 0,
        };

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            whereCondition = {
                [Op.or]: [{ AcademicYearId: Number(req.token.AcademicYearId) }, { AcademicYearId: null }],
                ...whereCondition,
            };
        }

        var dbFeedback = await db.Feedback.findAndCountAll({
            attributes: {
                exclude: [
                    'LocationIdsJSON',
                    'BoardIdsJSON',
                    'ClassIdsJSON',
                    'SectionIdsJSON',
                    'BoardIdsJSON',
                    'UserRoleIdsJSON',
                    'DataJSON',
                ],
            },
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                StartDate: { [Sequelize.Op.lte]: currentDate },
                EndDate: { [Sequelize.Op.gte]: currentDate },
                ...whereCondition,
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
            order: [['CreatedOn', 'DESC']],
        });
        dbFeedback = JSON.parse(JSON.stringify(dbFeedback));
        dbFeedback.rows.forEach((data) => {
            data.UserIdsJSON = JSON.parse(data.UserIdsJSON);

            if (data.IsForAllUser || data.UserIdsJSON.includes(req.token.UserId)) responseData.rows.push(data);
        });
        auditLog.addAuditLogs(
            AuditModules.UserFeedback,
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
