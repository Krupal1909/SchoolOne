var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
const enums = require('../../enum');
const db = require('../../models');
var con = require('../../constant');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const constants = require('../../constant');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');

const courseSubTopicModel = {
    Title: 'required',
    CourseTopicId: 'required',
    Duration: 'required',
    Type: 'required',
};

//user sub topic manage
exports.ManageCourseSubTopic = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        var resMes = '';
        let auditAction;

        let { isValidate, validationError } = await validator(req.body, courseSubTopicModel);
        if (!isValidate){
            await common.rollbackTransaction(transaction)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        if (!req.body.Id) {
            const titleExists = await db.CourseSubtopic.findOne({
                where: {
                    Title: req.body.Title,
                    CourseTopicId: req.body.CourseTopicId,
                    IsDeleted: false,
                },
                transaction,
            });

            if (titleExists) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: constants.COURSE_TITLE_ALREADY_EXISTS,
                });
            }
        }

        let objToManage = new Object({
            Title: req.body.Title,
            Description: req.body.Description,
            Duration: req.body.Duration,
            Type: req.body.Type,
            CourseTopicId: req.body.CourseTopicId,
            VideoURL: req.body.Type == 2 ? req.body.VideoURL : null,
            ContentURL: req.body.Type == 1 ? JSON.stringify(req.body.ContentURL) : null,
            Content: req.body.Type == 3 ? req.body.Content : null,
        });

        let uploadedDocument;
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = con.COURSE_SUB_TOPIC_DELETED;
            else resMes = con.COURSE_SUB_TOPIC_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            const titleExists = await db.CourseSubtopic.findOne({
                where: {
                    Id: {
                        [Op.ne]: req.body.Id,
                    },
                    Title: req.body.Title,
                    CourseTopicId: req.body.CourseTopicId,
                    IsDeleted: false,
                },
                transaction,
            });

            if (titleExists) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: constants.COURSE_TITLE_ALREADY_EXISTS,
                });
            }

            uploadedDocument = await db.CourseSubtopic.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.COURSE_SUB_TOPIC_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();

            let lastSubtopic = await db.CourseSubtopic.findOne({
                where: {
                    IsDeleted: false,
                    CourseTopicId: req.body.CourseTopicId,
                },
                attributes: ['Id', 'Priority'],
                raw: true,
                order: [['Id', 'DESC']],
                transaction
            });
            objToManage.Priority = lastSubtopic && lastSubtopic.Priority ? lastSubtopic.Priority + 1 : 1;

            uploadedDocument = await db.CourseSubtopic.create(objToManage, {transaction});
            auditAction = enums.AuditAction.Created.key;
        }
        await transaction.commit()
        auditLog.addAuditLogs(
            AuditModules.CourseSubTopic,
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
            data: uploadedDocument,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction)
        common.throwException(error, res);
    }
};

//Get all user documents
exports.GetAllCourseSubTopic = async function (req, res) {
    try {
        let responseData = await db.CourseSubtopic.findAndCountAll({
            where: {
                IsDeleted: false,
                CourseTopicId: req.body.CourseTopicId,
            },
            attributes: {
                include: [
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('CreatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('CreatedByData.LastName')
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
            order: [['Priority', 'ASC']],
        });
        responseData = JSON.parse(JSON.stringify(responseData));
        responseData.rows.forEach((row) => {
            row.ContentURL = JSON.parse(row.ContentURL);
        });
        auditLog.addAuditLogs(
            AuditModules.CourseSubTopic,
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

//Get all user documents
exports.GetCourseSubTopicById = async function (req, res) {
    try {
        let responseData = await db.CourseSubtopic.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.col('CourseTopic.Id'), 'CourseTopicId'],
                    [Sequelize.col('CourseTopic.Title'), 'CourseTopicName'],
                    [Sequelize.col('CourseTopic.Course.Title'), 'CourseName'],
                    [Sequelize.col('CourseTopic.Course.Id'), 'CourseId'],
                    [Sequelize.col('CourseTopic.Priority'), 'CourseTopicPriority'],
                ],
            },
            include: [
                {
                    model: db.CourseTopic,
                    as: 'CourseTopic',
                    attributes: [],
                    include: [
                        {
                            model: db.Course,
                            as: 'Course',
                            attributes: [],
                            where: {
                                BranchId: req.token.BranchId,
                            },
                        },
                    ],
                },
            ],
            raw: true,
        });

        let nextTopic = await findNextTopicAndFirstSubtopic(responseData);

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            responseData.IsCompleted = false;

            const subtopicProgress = await db.CourseStudentProgress.findOne({
                where: {
                    CourseSubtopicId: req.params.id,
                    StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                },
            });

            if (subtopicProgress) {
                responseData.IsCompleted = true;
            }
        }
        responseData.NextSubtopicId = nextTopic?.Id;
        responseData.ContentURL = JSON.parse(responseData.ContentURL);
        auditLog.addAuditLogs(
            AuditModules.CourseSubTopic,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Title,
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

// bulk delete - course
exports.BulkDeleteCourseSubTopic = async function (req, res) {
    try {
        // // validate data before delete
        // let errResponseData = await isAllowToDelete(req, req.body.DataToDelete);
        // if (errResponseData.length > 0)
        //     return res.json({
        //         status: HttpStatusCode.MULTI_STATUS,
        //         data: errResponseData,
        //     });

        // delete Course
        await db.CourseSubtopic.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            constants.COURSE_SUB_TOPIC_BULK_DELETED,
            enums.AuditAction.BulkDeleted,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.COURSE_SUB_TOPIC_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.setPriority = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        // return await db.sequelize.transaction(async (transaction) => {

        let tempCount = await db.CourseSubtopic.count({
            where: {
                Id: req.body.dataToUpdate,
                IsDeleted: false,
            },
            transaction: transaction,
        });

        if (tempCount != req.body.dataToUpdate.length) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.CONFLICT).json({ message: 'Improper data present.' });
        }

        let priorityData = req.body.dataToUpdate.map((m1, index) => {
            return {
                Id: m1,
                Priority: index + 1,
            };
        });
        await common.myBulkUpdate(priorityData, db.CourseSubtopic, 'Id', transaction);
        await transaction.commit();
        res.json({
            status: HttpStatusCode.OK,
            data: 'Priority updated successfully.',
        });
        // });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

//Get all user documents
exports.GetNextCourseSubTopicById = async function (req, res) {
    try {
        let responseData = await db.CourseSubtopic.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.col('CourseTopic.Id'), 'CourseTopicId'],
                    [Sequelize.col('CourseTopic.Title'), 'CourseTopicName'],
                    [Sequelize.col('CourseTopic.Course.Id'), 'CourseId'],
                    [Sequelize.col('CourseTopic.Priority'), 'CourseTopicPriority'],
                ],
            },
            include: [
                {
                    model: db.CourseTopic,
                    as: 'CourseTopic',
                    attributes: [],
                    include: [
                        {
                            model: db.Course,
                            as: 'Course',
                            attributes: [],
                            where: {
                                BranchId: req.token.BranchId,
                            },
                        },
                    ],
                },
            ],
            raw: true,
        });

        let nextSubTopics = await findNextSubTopics(responseData, 4);

        return res.status(HttpStatusCode.OK).json({
            data: nextSubTopics,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function findNextTopicAndFirstSubtopic(courseSubtopic) {
    const nextSubtopic = await db.CourseSubtopic.findOne({
        where: {
            Priority: { $gt: courseSubtopic.Priority },
            CourseTopicId: courseSubtopic.CourseTopicId,
            IsDeleted: false,
        },
        raw: true,
        order: [['Priority', 'ASC']],
    });

    if (nextSubtopic) return nextSubtopic;

    const nextTopic = await db.CourseTopic.findOne({
        where: {
            Priority: { $gt: courseSubtopic.CourseTopicPriority },
            IsDeleted: false,
        },
        raw: true,
    });

    if (!nextTopic) return null;

    const firstSubtopic = await db.CourseSubtopic.findOne({
        where: {
            CourseTopicId: nextTopic.Id,
            IsDeleted: false,
        },
        raw: true,
        order: [['Priority', 'ASC']],
    });

    return firstSubtopic;
}

async function findNextSubTopics(courseSubtopic, limit) {
    let MainData = [];
    let flag = true;

    var nextTopic = null;
    while (flag) {
        var subtopicFilter = {};
        var topicFilter = {};

        if (!nextTopic) {
            topicFilter = {
                CourseId: courseSubtopic.CourseId,
                Priority: { $gt: courseSubtopic.CourseTopicPriority },
            };
            subtopicFilter = {
                Priority: { $gt: courseSubtopic.Priority },
                CourseTopicId: courseSubtopic.CourseTopicId,
            };
        } else {
            subtopicFilter = {
                CourseTopicId: nextTopic.Id,
            };
            topicFilter = {
                CourseId: nextTopic.CourseId,
                Priority: { $gt: nextTopic.Priority },
            };
        }
        const subtopics = await db.CourseSubtopic.findAll({
            where: {
                IsDeleted: false,
                ...subtopicFilter,
            },
            attributes: {
                exclude: ['CreatedBy', 'CreatedOn', 'UpdatedBy', 'UpdatedOn'],
                // exclude:['Duration','Type','CreatedBy','CreatedOn','UpdatedBy','UpdatedOn','VideoURL','ContentURL','Content'],
            },
            raw: true,
            order: [['Priority', 'ASC']],
            limit: limit - MainData.length,
        });

        MainData.push(...subtopics);

        if (MainData.length == limit) {
            flag = false;
            continue;
        }

        const dbTopic = await db.CourseTopic.findOne({
            where: {
                IsDeleted: false,
                ...topicFilter,
            },
            raw: true,
        });

        if (!dbTopic) {
            nextTopic = null;
            flag = false;
            continue;
        }
        nextTopic = dbTopic;
        continue;
    }

    return MainData;
}
