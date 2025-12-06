const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const { round } = require('lodash');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');

const courseModel = {
    Title: 'required',
    LocationId: 'required',
    BoardId: 'required',
    ClassId: 'required',
    SectionIds: ['required', 'isArray'],
    SubjectId: 'required',
    Skills: 'required',
};

// create, update and delete - Course
exports.ManageCourse = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, courseModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        if (!req.body.Id) {
            const titleExists = await db.Course.findOne({
                where: {
                    Title: req.body.Title,
                    BranchId: Number(req.token.BranchId),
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
            Overview: req.body.Overview,
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            ClassId: req.body.ClassId,
            SubjectId: req.body.SubjectId,
            BranchId: Number(req.token.BranchId),
            Skills: JSON.stringify(req.body.Skills),
            Image: JSON.stringify(req.body.Image) ?? null,
        });

        const currentDate = await common.getDate();

        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = currentDate;
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete(req, [req.body]);
                if (errResponseData.length > 0) {
                    await common.rollbackTransaction(transaction);
                    return res.status(HttpStatusCode.BAD_REQUEST).json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: errResponseData[0],
                    });
                }
            }

            const titleExists = await db.Course.findOne({
                where: {
                    Id: {
                        [Op.ne]: req.body.Id,
                    },
                    Title: req.body.Title,
                    BranchId: Number(req.token.BranchId),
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
    
            
            await db.Course.update(objToManage, {
                where: {
                    Id: req.body.Id,
                    BranchId: Number(req.token.BranchId),
                },
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.COURSE_DELETED : constants.COURSE_UPDATED;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = currentDate;

            const dbCourse = await db.Course.create(objToManage, { transaction });

            req.body.CourseId = dbCourse.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.COURSE_CREATED;
        }
        await updateMappingEntries(req, transaction);

        auditLog.addAuditLogs(
            AuditModules.Course,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function updateMappingEntries(req, transaction) {
    if (req.body.Id) {
        await db.CourseSectionMapping.destroy({
            where: {
                CourseId: req.body.Id,
            },
            transaction: transaction,
        });

        if (req.body.IsDeleted) {
            return true;
        }
    }

    let dataToInsert = [];
    req.body.SectionIds.forEach((i) => {
        dataToInsert.push({
            CourseId: req.body.Id ?? req.body.CourseId,
            SectionId: i,
        });
    });

    // creating all new records.
    await db.CourseSectionMapping.bulkCreate(dataToInsert, {
        transaction: transaction,
    });
    return true;
}

async function isAllowToDelete(req, dataToDelete) {
    try {
        let errResponseData = [];
        // validate faculty
        let dbCourseTopic = await db.CourseTopic.findAll({
            attributes: ['CourseId', [Sequelize.col('Course.Title'), 'CourseTitle'], [Sequelize.fn('COUNT', 'Id'), 'TopicCount']],
            where: {
                CourseId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false,
            },
            include: [
                {
                    model: db.Course,
                    attributes: [],
                    where: {
                        BranchId: Number(req.token.BranchId),
                        IsDeleted: false,
                    },
                },
            ],
            group: ['CourseId', 'Course.Title'],
            raw: true,
        });

        if (dbCourseTopic.length > 0) {
            dbCourseTopic.forEach((row) => {
                errResponseData.push(
                    constants.ERR_COURSE_COUNT_ASSOCIATE_TOPICS.replace('COUNT', row.TopicCount).replace('TITLE', row.CourseTitle)
                );
            });
        }

        return errResponseData;
    } catch (error) {
        common.throwException(error);
    }
}

// bulk delete - course
exports.BulkDeleteCourse = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req, req.body.DataToDelete);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete Course
        await db.Course.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Course,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.COURSE_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllCourse = async function (req, res) {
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

        // Custom Filters - START
        if (req.body.customFilters) {
            if (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds.length > 0) {
                customFilters.push[{ BoardId: { $in: req.body.customFilters.BoardIds } }];
            }

            if (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0) {
                customFilters.push({ LocationId: { $in: req.body.customFilters.LocationIds } });
            }

            if (req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) {
                customFilters.push({ ClassId: { $in: req.body.customFilters.ClassIds } });
            }

            if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
                customFilters.push({ SubjectId: { $in: req.body.customFilters.SubjectIds } });
            }

            if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
                sectionFilter.push({ SectionId: { $in: req.body.customFilters.SectionIds } });
            }
        }
        // Custom Filters - END
          let { sort} = await common.getKendoObject(req);

        var dbCourse = await db.Course.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                $and: [customFilters],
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
                    model: db.CourseSectionMapping,
                    as: 'CourseSectionMappings',
                    required: sectionFilter.length > 0 ? true : false,
                    where: { $and: sectionFilter },
                },
                {
                    model: db.CourseTopic,
                    attributes: [],
                    required: req.token.UserRoleId == enums.UserRole.Student.value ? true : false,
                    where: {
                        IsDeleted: false,
                    },
                },
                
            ],
            order: [sort],
        });

        dbCourse = JSON.parse(JSON.stringify(dbCourse));

        var dbCourseStudentEnrollment = [];

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            dbCourseStudentEnrollment = await db.CourseStudentEnrollment.findAll({
                where: {
                    StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                    CourseId: { $in: dbCourse.map((i) => i.Id) },
                },
                raw: true,
            });
        }

        const dbCourseSectionMapping = await db.CourseSectionMapping.findAll({
            where: {
                CourseId: { $in: dbCourse.map((i) => i.Id) },
            },
            attributes: { include: [[Sequelize.col('Section.Name'), 'SectionName']] },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            raw: true,
        });

        dbCourse.forEach((row) => {
            row.Skills = JSON.parse(row.Skills);
            row.Image = JSON.parse(row.Image);
            row.SectionIds = [];
            row.SectionNames = [];
            if (req.token.UserRoleId == enums.UserRole.Student.value) {
                row.IsEnrolled = dbCourseStudentEnrollment.some((i) => i.CourseId == row.Id);
            }

            row.CourseSectionMappings = dbCourseSectionMapping.filter((i) => i.CourseId == row.Id);
            row.CourseSectionMappings.forEach((i) => {
                row.SectionIds.push(i.SectionId);
                row.SectionNames.push(i.SectionName);
            });
            row.SectionNames = row.SectionNames.join(', ');
            delete row.CourseSectionMappings;
        });

        auditLog.addAuditLogs(
            AuditModules.Course,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: dbCourse,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetCourseById = async function (req, res) {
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
                Id: req.params.id,
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                $and: [customFilters],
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
                    model: db.CourseSectionMapping,
                    as: 'CourseSectionMappings',
                    required: sectionFilter.length > 0 ? true : false,
                    where: { $and: sectionFilter },
                },
            ],
        });

        dbCourse = JSON.parse(JSON.stringify(dbCourse));

        const dbCourseSectionMapping = await db.CourseSectionMapping.findAll({
            where: {
                CourseId: dbCourse.Id,
            },
            attributes: { include: [[Sequelize.col('Section.Name'), 'SectionName']] },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            raw: true,
        });

        var dbCourseStudentEnrollment = null;
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            dbCourseStudentEnrollment = await db.CourseStudentEnrollment.findOne({
                where: {
                    StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                    CourseId: dbCourse.Id,
                },
                raw: true,
            });

            dbCourse.IsEnrolled = dbCourseStudentEnrollment ? true : false;
        }

        dbCourse.Skills = JSON.parse(dbCourse.Skills);
        dbCourse.Image = JSON.parse(dbCourse.Image);
        dbCourse.SectionIds = [];
        dbCourse.SectionNames = [];

        dbCourse.CourseSectionMappings = dbCourseSectionMapping;
        dbCourse.CourseSectionMappings.forEach((i) => {
            dbCourse.SectionIds.push(i.SectionId);
            dbCourse.SectionNames.push(i.SectionName);
        });
        dbCourse.SectionNames = dbCourse.SectionNames.join(', ');
        delete dbCourse.CourseSectionMappings;

        auditLog.addAuditLogs(
            AuditModules.Course,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dbCourse,
            dbCourse.Title,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbCourse,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetFullCourseById = async function (req, res) {
    try {
        let customFilters = [];
        let sectionFilter = [];

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            const dbStudentEnrollment = await db.CourseStudentEnrollment.findOne({
                where: {
                    StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                    CourseId: req.params.id,
                },
            });
            if (!dbStudentEnrollment) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'You are not enroll in this course.',
                });
            }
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
                Id: req.params.id,
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                $and: [customFilters],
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
                {
                    model: db.CourseTopic,
                    where: {
                        IsDeleted: false,
                    },
                    // attributes: [],
                    include: [
                        {
                            model: db.CourseSubtopic,
                            where: {
                                IsDeleted: false,
                            },
                            // attributes: [],
                            include: [
                                {
                                    model: db.CourseStudentProgress,
                                },
                            ],
                        },
                    ],
                },
                {
                    model: db.CourseSectionMapping,
                    as: 'CourseSectionMappings',
                    attributes: [],
                    required: sectionFilter.length > 0 ? true : false,
                    where: { $and: sectionFilter },
                },
            ],
            order: [
                [db.CourseTopic, 'Priority', 'ASC'],
                [db.CourseTopic, db.CourseSubtopic, 'Priority', 'ASC'],
            ],
        });

        if (dbCourse) {
            dbCourse = JSON.parse(JSON.stringify(dbCourse));
            dbCourse.Skills = JSON.parse(dbCourse.Skills);
        }

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            if (!dbCourse) {
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: 'Course not found.',
                });
            }

            var progressData = await common.getCourseProgressCount(req, [dbCourse?.Id], 2);
            if (progressData[dbCourse.Id] && progressData[dbCourse.Id].length > 0) {
                dbCourse.CourseTopics.forEach((topic) => {
                    topic.CourseSubtopics.forEach((subtopic) => {
                        subtopic.IsCompleted = progressData[dbCourse.Id].some((i) => i.CourseSubtopicId == subtopic.Id);
                    });
                });
            }
        }
        auditLog.addAuditLogs(
            AuditModules.Course,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbCourse,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetCourseAnalyticsById = async function (req, res) {
    try {
        let customFilters = [];
        // eslint-disable-next-line no-unused-vars
        let sectionFilter = [];

        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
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

        let dbCourse = await db.Course.findOne({
            where: {
                Id: req.params.id,
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                $and: [customFilters],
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
                {
                    model: db.CourseTopic,
                    as: 'CourseTopics',
                    attributes: [],
                    required: false,
                    where: {
                        IsDeleted: false,
                    },
                },
            ],
        });

        if (!dbCourse) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Course not found.',
            });
        }

        const dbTopics = await db.CourseTopic.count({
            where: {
                CourseId: dbCourse.Id,
                IsDeleted: false,
            },
        });
        const dbSubTopics = await db.CourseSubtopic.count({
            include: [
                {
                    model: db.CourseTopic,
                    where: {
                        CourseId: dbCourse.Id,
                        IsDeleted: false,
                    },
                },
            ],
        });

        dbCourse = JSON.parse(JSON.stringify(dbCourse));

        const dbCourseStudentEnrollment = await db.CourseStudentEnrollment.findAll({
            where: {
                CourseId: dbCourse.Id,
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.FatherName'), 'FatherName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                ],
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    where: {
                        AcademicYearId: req.token.AcademicYearId,
                    },
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
            raw: true,
            nest: true,
        });

        const dbCourseProgress = await db.CourseStudentProgress.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbCourseStudentEnrollment.map((i) => i.StudentAcademicYearMappingId) },
            },
            attributes: [[Sequelize.fn('COUNT', 'CourseSubtopicId'), 'SubtopicCount'], 'StudentAcademicYearMappingId'],
            include: [
                {
                    model: db.CourseSubtopic,
                    required: true,
                    attributes: [],
                    include: [
                        {
                            model: db.CourseTopic,
                            attributes: [],
                            where: {
                                CourseId: dbCourse.Id,
                                IsDeleted: false,
                            },
                        },
                    ],
                },
            ],
            group: ['StudentAcademicYearMappingId'],
            raw: true,
            nest: true,
        });

        dbCourseStudentEnrollment.forEach((row) => {
            row.Progress = 0;
            const progress = dbCourseProgress.find((i) => i.StudentAcademicYearMappingId == row.StudentAcademicYearMappingId);
            if (progress) {
                row.Progress = round((progress.SubtopicCount / dbSubTopics) * 100);
            }
        });

        dbCourse.Skills = JSON.parse(dbCourse.Skills);
        dbCourse.TopicCount = dbTopics;
        dbCourse.SubTopicCount = dbSubTopics;
        dbCourse.EnrolledStudents = dbCourseStudentEnrollment;

        auditLog.addAuditLogs(
            AuditModules.CourseAnalytics,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbCourse,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
