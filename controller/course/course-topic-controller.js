const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');

const topicModel = {
    Title: 'required',
    CourseId: 'required',
};

// create, update and delete - Topic
exports.ManageCourseTopic = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, topicModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        if (!req.body.Id) {
            const titleExists = await db.CourseTopic.findOne({
                where: {
                    Title: req.body.Title,
                    CourseId: req.body.CourseId,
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
            CourseId: req.body.CourseId,
        });

        const currentDate = await common.getDate();

        let resMes, auditAction;

        objToManage.UpdatedBy = req.token.UserId;
        objToManage.UpdatedOn = currentDate;
        objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

        // validate data before delete
        if (objToManage.IsDeleted) {
            let errResponseData = await isAllowToDelete(req, [req.body]);
            if (errResponseData.length > 0) {
                await common.rollbackTransaction(transaction)
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: errResponseData[0],
                });
            }
        }

        if (req.body.Id) {
            const titleExists = await db.CourseTopic.findOne({
                where: {
                    Id: {
                        [Op.ne]: req.body.Id,
                    },
                    Title: req.body.Title,
                    CourseId: req.body.CourseId,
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

            await db.CourseTopic.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.COURSE_DELETED : constants.COURSE_UPDATED;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = currentDate;

            let lastTopic = await db.CourseTopic.findOne({
                where: {
                    IsDeleted: false,
                    CourseId: req.body.CourseId,
                },
                attributes: ['Id', 'Priority'],
                raw: true,
                order: [['Id', 'DESC']],
                transaction
            });
            objToManage.Priority = lastTopic && lastTopic.Priority ? lastTopic.Priority + 1 : 1;

            const dbCourseTopic = await db.CourseTopic.create(objToManage, {transaction});

            req.body.CourseTopicId = dbCourseTopic.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.COURSE_CREATED;
        }

        await transaction.commit()
        auditLog.addAuditLogs(
            AuditModules.CourseTopic,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction)
        common.throwException(error, res);
    }
};

async function isAllowToDelete(req, dataToDelete) {
    try {
        let errResponseData = [];
        // validate faculty
        let dbCourseSubtopic = await db.CourseSubtopic.findAll({
            attributes: [
                'CourseTopicId',
                [Sequelize.col('CourseTopic.Title'), 'CourseTopicTitle'],
                [Sequelize.fn('COUNT', 'Id'), 'SubtopicCount'],
            ],
            where: {
                CourseTopicId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false,
            },
            include: [
                {
                    model: db.CourseTopic,
                    attributes: [],                    
                    where: {
                        CourseId : req.body.CourseId,
                        IsDeleted: false,
                    },
                },
            ],
            group: ['CourseTopicId', 'CourseTopic.Title'],
            raw: true,
        });

        if (dbCourseSubtopic.length > 0) {
            dbCourseSubtopic.forEach((row) => {
                errResponseData.push(
                    constants.ERR_COURSE_TOPIC_COUNT_ASSOCIATE_TOPICS.replace('COUNT', row.SubtopicCount).replace(
                        'TITLE',
                        row.CourseTopicTitle
                    )
                );
            });
        }

        return errResponseData;
    } catch (error) {
        common.throwException(error);
    }
}

// bulk delete - course
exports.BulkDeleteCourseTopic = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req, req.body.DataToDelete);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete section
        await db.CourseTopic.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.CourseTopic,
            enums.AuditAction.BulkDeleted,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.COURSE_TOPIC_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllCourseTopic = async function (req, res) {
    try {
        let customFilters = [];
        let sectionFilter = [];

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            const dbStudent = await db.StudentAcademicYearMapping.findOne({
                attributes: {
                    include: [[Sequelize.col('Student.BoardId'), 'BoardId']],
                },
                where: {
                    Id: req.token.StudentAcademicYearMappingId,
                },
                include: [
                    {
                        model: db.Student,
                        attributes: [],
                    },
                ],
                raw: true,
            });

            const studentSections = await common.getStudentSectionIds(dbStudent.Id);
            const studentSubjects = await common.getStudentSubjectIds(dbStudent.Id);

            customFilters.push({ LocationId: dbStudent.LocationId });
            customFilters.push({ BoardId: dbStudent.BoardId });
            customFilters.push({ ClassId: dbStudent.ClassId });
            customFilters.push({ SubjectId: { $in: studentSubjects } });

            sectionFilter.push({ SectionId: { $in: studentSections } });
        } else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            const facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);
            const facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
            const facultySubjectIds = await common.getFacultySubjectIds(req.token.FacultyId);

            customFilters.push({ LocationId: { $in: facultyLocationIds } });
            customFilters.push({ ClassId: { $in: facultyClassIds } });
            customFilters.push({ SubjectId: { $in: facultySubjectIds } });
        } else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            const adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
            customFilters.push({ LocationId: { $in: adminLocationIds } });
        }

        var dbCourse = await db.Course.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                $and: [customFilters],
                Id: Number(req.params.CourseId),
            },
            include: [
                {
                    model: db.CourseSectionMapping,
                    as: 'CourseSectionMappings',
                    required: sectionFilter.length > 0 ? true : false,
                    where: { $and: sectionFilter },
                },
            ],
        });

        if (!dbCourse) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Invalid Course Selected.',
            });
        }

        dbCourse = JSON.parse(JSON.stringify(dbCourse));

        const dbCourseTopic = await db.CourseTopic.findAll({
            where: {
                CourseId: dbCourse.Id,
                IsDeleted: false,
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
        auditLog.addAuditLogs(
            AuditModules.CourseTopic,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: dbCourseTopic,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetCourseTopicById = async function (req, res) {
    try {
        const dbCourseTopic = await db.CourseTopic.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
            },
        });
        auditLog.addAuditLogs(
            AuditModules.CourseTopic,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dbCourseTopic.dataValues,
            dbCourseTopic.dataValues.Title,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: dbCourseTopic,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.setPriority = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        // return await db.sequelize.transaction(async (transaction) => {

        let tempCount = await db.CourseTopic.count({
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
        await common.myBulkUpdate(priorityData, db.CourseTopic, 'Id', transaction);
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
