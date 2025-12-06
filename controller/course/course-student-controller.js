const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const { round } = require('lodash');
const AuditModules = require('../../constants/AuditModules.js');
const auditLog = require('../audit-logs/audit-log-controller.js');

const enrolCourseModel = {
    CourseId: 'required',
};

const progressCourseModel = {
    CourseSubtopicId: 'required',
};

// enroll course for student
exports.EnrollCourse = async function (req, res) {
    try {
        // THIS API IS ONLY FOR STUDENT ROLE
        if (req.token.UserRoleId != enums.UserRole.Student.value) {
            return res.status(HttpStatusCode.BAD_GATEWAY).json({
                status: HttpStatusCode.BAD_GATEWAY,
                data: 'Only student can enroll course.',
            });
        }

        const dbStudentEnrollment = await db.CourseStudentEnrollment.findOne({
            where: {
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                CourseId: req.body.CourseId,
            },
        });

        if (dbStudentEnrollment) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Already enrolled in this course.',
            });
        }

        let customFilters = [];
        let sectionFilter = [];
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

        // validate request data
        let { isValidate, validationError } = await validator(req.body, enrolCourseModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });
        }

        var dbCourse = await db.Course.findOne({
            where: {
                Id: req.body.CourseId,
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                $and: [customFilters],
            },
            include: [
                {
                    model: db.CourseSectionMapping,
                    as: 'CourseSectionMappings',
                    required: true,
                    where: { $and: sectionFilter },
                },
            ],
        });

        if (!dbCourse) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Course not found.',
            });
        }

        dbCourse = JSON.parse(JSON.stringify(dbCourse));

        const currentDate = await common.getDate();

        let objToManage = {
            StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            CourseId: req.body.CourseId,
            StartDate: currentDate,
        };

        await db.CourseStudentEnrollment.create(objToManage);
        auditLog.addAuditLogs(
            AuditModules.Course,
            enums.AuditAction.Enrolled.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            dbCourse?.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.COURSE_ENROLLED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create course progress
exports.CourseProgress = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // THIS API IS ONLY FOR STUDENT ROLE
        if (req.token.UserRoleId != enums.UserRole.Student.value) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.BAD_GATEWAY).json({
                status: HttpStatusCode.BAD_GATEWAY,
                data: 'Only student can enroll course.',
            });
        }

        // validate request data
        let { isValidate, validationError } = await validator(req.body, progressCourseModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });
        }

        const dbCourseSubtopic = await db.CourseSubtopic.findOne({
            where: {
                Id: req.body.CourseSubtopicId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.CourseTopic,
                    include: [
                        {
                            model: db.Course,
                            where: {
                                BranchId: req.token.BranchId,
                            },
                        },
                    ],
                },
            ],
        });

        if (!dbCourseSubtopic) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Subtopic not found.',
            });
        }

        const dbStudentEnrollment = await db.CourseStudentEnrollment.findOne({
            where: {
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                CourseId: dbCourseSubtopic.CourseTopic.CourseId,
            },
        });

        if (!dbStudentEnrollment) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'You are not enrolled in this course.',
            });
        }
        const currentDate = await common.getDate();

        let objToManage = {
            StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            CourseSubtopicId: req.body.CourseSubtopicId,
        };

        const courseProgress = await db.CourseStudentProgress.findOne({
            where: objToManage,
        });

        if (courseProgress) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Subtopic is already marked as completed.',
            });
        }

        var progressData = await common.getCourseProgressCount(req, [dbCourseSubtopic.CourseTopic.CourseId], 1);

        var subTopiData = await common.getCourseSubtopicCount(req, [dbCourseSubtopic.CourseTopic.CourseId]);

        if (progressData[0]?.SubtopicCount + 1 == subTopiData[0]?.SubtopicCount) {
            dbStudentEnrollment.set({
                EndDate: currentDate,
            });
            await dbStudentEnrollment.save({ transaction: transaction });
        }

        objToManage.CreatedOn = currentDate;

        await db.CourseStudentProgress.create(objToManage, { transaction });

        await transaction.commit();

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.COURSE_PROGRESS,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);

        common.throwException(error, res);
    }
};

// get course progress
exports.GetCourseProgress = async function (req, res) {
    try {
        // THIS API IS ONLY FOR STUDENT ROLE
        if (req.token.UserRoleId != enums.UserRole.Student.value) {
            return res.status(HttpStatusCode.BAD_GATEWAY).json({
                status: HttpStatusCode.BAD_GATEWAY,
                data: 'Only student can enroll course.',
            });
        }

        // validate request data
        let { isValidate, validationError } = await validator(req.body, enrolCourseModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });
        }

        const dbStudentEnrollment = await db.CourseStudentEnrollment.findOne({
            where: {
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                CourseId: req.body.CourseId,
            },
        });

        if (!dbStudentEnrollment) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'You are not enrolled in this course.',
            });
        }

        var responseData = await db.CourseStudentProgress.findAll({
            attributes: {
                exclude: ['StudentAcademicYearMappingId'],
            },
            where: {
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            },
            include: [
                {
                    model: db.CourseSubtopic,
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.CourseTopic,
                            attributes: [],
                            required: true,
                            where: {
                                CourseId: req.body.CourseId,
                            },
                        },
                    ],
                },
            ],
        });

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// enroll course for student
exports.StudentMyCourses = async function (req, res) {
    try {
        // THIS API IS ONLY FOR STUDENT ROLE
        if (req.token.UserRoleId != enums.UserRole.Student.value) {
            return res.status(HttpStatusCode.BAD_GATEWAY).json({
                status: HttpStatusCode.BAD_GATEWAY,
                data: 'Only student can call this API.',
            });
        }

        const dbStudentEnrollment = await db.CourseStudentEnrollment.findAll({
            where: {
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            },
            raw: true,
        });

        if (dbStudentEnrollment.length == 0) {
            return res.status(HttpStatusCode.OK).json({
                data: [],
            });
        }

        const CourseIds = dbStudentEnrollment.map((i) => i.CourseId);

        var dbCourse = await db.Course.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                Id: { $in: CourseIds },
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
                    [Sequelize.col('Location.Name'), 'LocationName'],
                    [Sequelize.col('Board.Name'), 'BoardName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Subject.Name'), 'SubjectName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.Location,
                    attributes: [],
                },
                {
                    model: db.Board,
                    attributes: [],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
                {
                    model: db.Subject,
                    attributes: [],
                },
                {
                    model: db.CourseTopic,
                    attributes: [],
                    required: req.token.UserRoleId == enums.UserRole.Student.value ? true : false,
                    where: {
                        IsDeleted: false,
                    },
                },
                // {
                //     model: db.CourseSectionMapping,
                //     as: 'CourseSectionMappings',
                // },
                // {
                //     model: db.CourseTopic,
                //     attributes: ['Id', 'Title'],
                //     include: [
                //         {
                //             model: db.CourseSubtopic,
                //             attributes: ['Id', 'Title'],
                //         },
                //     ],
                // },
            ],
        });

        const CourseSubtopicCounts = await db.CourseSubtopic.findAll({
            attributes: [
                [Sequelize.fn('COUNT', 'Id'), 'SubtopicCount'],
                [Sequelize.col('CourseTopic.CourseId'), 'CourseId'],
            ],
            include: [
                {
                    model: db.CourseTopic,
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.Course,
                            attributes: [],
                            required: true,
                            where: { BranchId: req.token.BranchId },
                        },
                    ],
                },
            ],
            group: ['CourseId'],
            raw: true,
        });

        const CourseProgresses = await db.CourseStudentProgress.findAll({
            where: {
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            },
            attributes: [
                [Sequelize.fn('COUNT', 'CourseSubtopicId'), 'SubtopicCount'],
                [Sequelize.col('CourseSubtopic.CourseTopic.CourseId'), 'CourseId'],
            ],
            include: [
                {
                    model: db.CourseSubtopic,
                    required: true,
                    attributes: [],
                    include: [
                        {
                            model: db.CourseTopic,
                            attributes: [],
                            required: true,
                            include: [
                                {
                                    model: db.Course,
                                    attributes: [],
                                    required: true,
                                    where: { BranchId: req.token.BranchId },
                                },
                            ],
                        },
                    ],
                },
            ],
            group: ['CourseId'],
            raw: true,
        });

        dbCourse = JSON.parse(JSON.stringify(dbCourse));

        dbCourse.forEach(async (row) => {
            row.Skills = JSON.parse(row.Skills);

            row.Progress = 0;

            const subtopics = CourseSubtopicCounts.find((i) => i.CourseId == row.Id);

            row.SubtopicCount = subtopics?.SubtopicCount;

            const progress = CourseProgresses.find((i) => i.CourseId == row.Id);

            if (progress) {
                row.Progress = round((progress.SubtopicCount / subtopics.SubtopicCount) * 100);
            }
        });

        return res.status(HttpStatusCode.OK).json({
            data: dbCourse,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
