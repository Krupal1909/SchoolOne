var HttpStatusCode = require('http-status-codes');
const excelJS = require('exceljs');
const Sequelize = require('sequelize');

const config = require('../../config.json');
const db = require('../../models');
var con = require('../../constant');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const awsS3 = require('../../utilities/aws-s3');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

// Get All Exam Mark
exports.GetAllExamMark = async function (req, res) {
    try {
        let customFilters = [];
        let examFilter = {};
        let classFilter = {};
        let locationFilter = {};
        let attendanceCond = {};
        let examMatchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };

        // custom filters
        let examIdsArrays = [];
        if (req.body.customFilters.ExamId) {
            examMatchCond.Id = req.body.customFilters.ExamId;
            examIdsArrays.push([req.body.customFilters.ExamId]);
        }
        if (req.body.customFilters.ClassId) {
            examMatchCond.ClassId = req.body.customFilters.ClassId;
        }
        if (req.body.customFilters.LocationId) {
            examMatchCond.LocationId = req.body.customFilters.LocationId;
        }
        if (req.body.customFilters.ExamTypeId) {
            examMatchCond.ExamTypeId = req.body.customFilters.ExamTypeId;
        }
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
            // get exam by sections
            let examIdsToIncludeBySection = (await db.ExamSectionMapping.findAll({
                where: {
                    SectionId: { $in: req.body.customFilters.SectionIds },
                },
                include: [
                    {
                        model: db.Exam,
                        as: 'ExamIdData',
                        attributes: ['Id'],
                        required: true,
                        where: examMatchCond,
                    },
                ],
            })).map((e) => e.ExamId);
            examIdsArrays.push(examIdsToIncludeBySection);
        }
        if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
            // get exam by subjects
            let examIdsToIncludeBySubject = (await db.ExamSubjectMapping.findAll({
                where: {
                    SubjectId: { $in: req.body.customFilters.SubjectIds },
                },
                include: [
                    {
                        model: db.Exam,
                        as: 'ExamIdData',
                        attributes: ['Id'],
                        required: true,
                        where: examMatchCond,
                    },
                ],
            })).map((e) => e.ExamId);
            examIdsArrays.push(examIdsToIncludeBySubject);
        }
        if (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds.length > 0) {
            // get exam by sections
            let examIdsToIncludeByBoard = (await db.ExamBoardMapping.findAll({
                where: {
                    BoardId: { $in: req.body.customFilters.BoardIds },
                },
                include: [
                    {
                        model: db.Exam,
                        as: 'ExamIdData',
                        attributes: ['Id'],
                        required: true,
                        where: examMatchCond,
                    },
                ],
            })).map((e) => e.ExamId);
            examIdsArrays.push(examIdsToIncludeByBoard);
        }
        if (
            (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) ||
            (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) ||
            (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds.length > 0) ||
            req.body.customFilters.ExamId
        ) {
            examMatchCond.Id = await common.getSameValuesFromArrays(examIdsArrays);
        }
        // set date filters
        if (req.body.customFilters.DateFilterType == con.DATE_FILTER_TYPE_DATE) {
            attendanceCond.Date = {
                $and: [{ $gte: req.body.customFilters.StartDate }, { $lte: req.body.customFilters.EndDate }],
            };
        } else if (req.body.customFilters.DateFilterType == con.DATE_FILTER_TYPE_PERIOD) {
            if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_TODAY) {
                attendanceCond.Date = await common.getDate();
            } else if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_LAST_WEEK) {
                let weekStartDate = await common.addDaysSetHours(-7);
                let weekEndDate = await common.addDaysSetHours(-1);
                attendanceCond.Date = {
                    $and: [{ $gte: weekStartDate }, { $lte: weekEndDate }],
                };
            } else if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_LAST_15_DAYS) {
                let weekStartDate = await common.addDaysSetHours(-15);
                let weekEndDate = await common.addDaysSetHours(-1);
                attendanceCond.Date = {
                    $and: [{ $gte: weekStartDate }, { $lte: weekEndDate }],
                };
            } else if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_LAST_MONTH) {
                let weekStartDate = await common.addDaysSetHours(-30);
                let weekEndDate = await common.addDaysSetHours(-1);
                attendanceCond.Date = {
                    $and: [{ $gte: weekStartDate }, { $lte: weekEndDate }],
                };
            }
        }

        // kendo filters
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ExamName') {
                    examFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ClassName') {
                    classFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LocationName') {
                    locationFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'TotalMarks') {
                    examFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'TotalMarks');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'PassingMarks') {
                    examFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'PassingMarks');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'IsOnline') {
                    examFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'IsOnline');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = await common.getKendoObject(req);

        // custom sort
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'ExamName') {
                sort = [{ model: db.Exam, as: 'ExamIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ClassName') {
                sort = [{ model: db.Class, as: 'ClassIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'LocationName') {
                sort = [{ model: db.Location, as: 'LocationIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'TotalMarks') {
                sort = [{ model: db.Exam, as: 'ExamIdData' }, 'TotalMarks', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'PassingMarks') {
                sort = [{ model: db.Exam, as: 'ExamIdData' }, 'PassingMarks', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'IsOnline') {
                sort = [{ model: db.Exam, as: 'ExamIdData' }, 'IsOnline', req.body.state.sort[0].dir];
            }
        }

        const whereCondition = {};
        if (req?.token?.UserRoleId == enums.UserRole.Student.value) {
            whereCondition.StudentYearMappingId = req.token.StudentAcademicYearMappingId;
        }
        let dbExamMarks = await db.ExamMark.findAndCountAll({
            where: {
                $and: [{ IsDeleted: false }, filters, customFilters],
                ...whereCondition,
            },
            attributes: {
                include: [
                    [Sequelize.literal('ExamIdData.Name'), 'ExamName'],
                    [Sequelize.literal('ExamIdData.TotalMarks'), 'TotalMarks'],
                    [Sequelize.literal('ExamIdData.PassingMarks'), 'PassingMarks'],
                    [Sequelize.literal('ExamIdData.IsOnline'), 'IsOnline'],
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatusName'],
                    [Sequelize.col('ExamIdData.ExamTypeIdData.Name'), 'ExamTypeName'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.RollNo'), 'StudentRollNo'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.EnrolmentNo'), 'StudentEnrolmentNo'],
                    [Sequelize.col('StudentYearMappingIdData.ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('StudentYearMappingIdData.Location.Name'), 'LocationName'],
                ],
            },
            include: [
                {
                    model: db.Exam,
                    as: 'ExamIdData',
                    attributes: ['Id'],
                    required: true,
                    where: { ...examMatchCond, ...examFilter },
                    include: [
                        {
                            model: db.ExamType,
                            as: 'ExamTypeIdData',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentYearMappingIdData',
                    attributes: [],
                    required: classFilter || locationFilter ? true : false,
                    include: [
                        {
                            model: db.Student,
                            as: 'StudentIdData',
                            attributes: [],
                        },
                        {
                            model: db.Class,
                            as: 'ClassIdData',
                            attributes: [],
                            where: classFilter,
                            required: classFilter ? true : false,
                        },
                        {
                            model: db.Location,
                            attributes: [],
                            where: locationFilter,
                            required: locationFilter ? true : false,
                        },
                    ],
                },
                {
                    model: db.WorkFlowStatus,
                    as: 'WorkFlowStatusIdData',
                    attributes: [],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        // get exam mark subject mapping data
        let examMarkSubjects = await db.ExamMarkSubjectMapping.findAll({
            where: {
                ExamMarkId: { $in: dbExamMarks.rows.map((e) => e.Id) },
            },
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
        });

        // get exam section mapping data
        let dbExamSectionData = await db.ExamSectionMapping.findAll({
            where: {
                ExamId: { $in: dbExamMarks.rows.map((e) => e.ExamId) },
            },
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
        });

        // get exam board mapping data
        let dbExamBoardData = await db.ExamBoardMapping.findAll({
            where: {
                ExamId: { $in: dbExamMarks.rows.map((e) => e.ExamId) },
            },
            attributes: {
                include: [[Sequelize.literal('Board.Name'), 'BoardName']],
            },
            include: [
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
        });

        // set exam and subject data in faculties
        dbExamMarks.rows.forEach((data) => {
            data.dataValues.ExamMarkSubjectData = examMarkSubjects.filter((e) => e.ExamMarkId == data.Id);
            data.dataValues.ExamMarkSubjectData = data.dataValues.ExamMarkSubjectData.sort((a, b) => a.SubjectId - b.SubjectId);
            if (data.dataValues.AttachmentJson) {
                data.dataValues.AttachmentJson = JSON.parse(data.dataValues.AttachmentJson);
            }

            // add section data
            // data.dataValues.SectionNames = [...new Set(dbExamSectionData.map((e) => e.dataValues.SectionName))].join(', ');
            data.dataValues.SectionNames = [
                ...new Set(
                    dbExamSectionData
                        .filter((e) => e.ExamId === data.ExamId)
                        .map((e) => e.dataValues.SectionName)
                ),
            ].join(', ');
            // add board data
            // data.dataValues.BoardNames = [...new Set(dbExamBoardData.map((e) => e.dataValues.BoardName))].join(', ');
            data.dataValues.BoardNames = [
                ...new Set(
                    dbExamBoardData
                        .filter((e) => e.ExamId === data.ExamId)
                        .map((e) => e.dataValues.BoardName)
                ),
            ].join(', ');
            
        });

        auditLog.addAuditLogs(
            AuditModules.ExamMark,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // save grid filters
        common.saveGridFilters(con.GRID_EXAM_MARK, req.body, req.token.UserId);

        return res.json({
            data: dbExamMarks.rows,
            total: dbExamMarks.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Answer Paper to check
exports.GetAnswerPaperToCheck = async function (req, res) {
    try {
        let dbStudentAnswers = await db.ExamStudentAnswer.findAll({
            where: {
                ExamId: req.body.ExamId,
                StudentYearMappingId: req.body.StudentYearMappingId,
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.RollNo'), 'StudentRollNo'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.EnrolmentNo'), 'StudentEnrolmentNo'],
                    [Sequelize.col('StudentYearMappingIdData.ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('QuestionIdData.Weightage'), 'Weightage'],
                ],
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            as: 'StudentIdData',
                            attributes: [],
                        },
                        {
                            model: db.Class,
                            as: 'ClassIdData',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.ExamQuestion,
                    as: 'QuestionIdData',
                },
            ],
            order:[['Id','ASC']]
        });
        // if(responseData)
        dbStudentAnswers = JSON.parse(JSON.stringify(dbStudentAnswers));
        dbStudentAnswers.forEach((data) => {
            if (data.QuestionIdData.Type != enums.QuestionType.Descriptive.key) {
                data.Answer = JSON.parse(data.Answer);
                data.QuestionIdData.Options = JSON.parse(data.QuestionIdData.Options);
                data.QuestionIdData.Answer = JSON.parse(data.QuestionIdData.Answer);
                data.QuestionIdData.Options.forEach((opt) => {
                    if (data.Answer && data.Answer.includes(opt.id)) opt.isStudentAnswer = true;
                    else opt.isStudentAnswer = false;
                    // if (data.QuestionIdData.Type == enums.QuestionType.MCQ.key)
                });
            }
        });
        let dbExam = await db.Exam.findOne({
            where: {
                Id: req.body.ExamId,
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('ExamTypeIdData.Name'), 'ExamTypeName'],
                ],
            },
            include: [
                {
                    as: 'ClassIdData',
                    model: db.Class,
                    attributes: ['Id'],
                },
                {
                    as: 'ExamTypeIdData',
                    model: db.ExamType,
                    attributes: ['Id'],
                },
            ],
        });
        // get exam section mapping data
        dbExam.dataValues.SectionData = await db.ExamSectionMapping.findAll({
            where: {
                ExamId: req.body.ExamId,
            },
            attributes: {
                include: [[Sequelize.literal('SectionIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Section,
                    as: 'SectionIdData',
                    attributes: [],
                },
            ],
        });
        dbExam.dataValues.SectionIds = dbExam.dataValues.SectionData.map((e) => e.Id);

        // get exam subject mapping data
        dbExam.dataValues.ExamSubjectData = await db.ExamSubjectMapping.findAll({
            where: {
                ExamId: req.body.ExamId,
            },
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
        });

        let responseData = {
            StudentAnswers: dbStudentAnswers,
            ExamDetail: dbExam,
        };
        auditLog.addAuditLogs(
            AuditModules.ExamAnswerPaper,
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

// Submit checked paper by faculty
exports.SubmitCheckedPaperByFaculty = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let studentAnswerPromise = [];
        req.body.forEach(async (data) => {
            let promise = db.ExamStudentAnswer.update(
                { AchievedMarks: data.AchievedMarks },
                {
                    where: {
                        Id: data.Id,
                    },
                    transaction,
                }
            );
            studentAnswerPromise.push(promise);
        });

        await Promise.all(studentAnswerPromise);

        const achievedMarks = req.body.reduce((a, b) => a + (b['AchievedMarks'] || 0), 0);

        const dbWorkFlowStatus = await db.WorkFlowStatus.findOne({
            where: {
                Name: 'Attempted'
            },
            raw: true
        })
        await db.ExamMark.update(
            {
                WorkFlowStatusId: dbWorkFlowStatus?.Id,
                AchievedMarks: achievedMarks,
                UpdatedBy: req.token.UserId,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    ExamId: req.body[0].ExamId,
                    StudentYearMappingId: req.body[0].StudentYearMappingId,
                },
                transaction,
            }
        );

        const dbExamMark = await db.ExamMark.findOne({
            where: {
                ExamId: req.body[0].ExamId,
                StudentYearMappingId: req.body[0].StudentYearMappingId,
            },
            transaction,
        });

        const subjectWiseMarks = {};
        req.body.forEach((data) => {
            if (!subjectWiseMarks[data.SubjectId]) {
                subjectWiseMarks[data.SubjectId] = 0;
            }
            subjectWiseMarks[data.SubjectId] += data.AchievedMarks || 0;
        });

        let subjectUpdatePromises = [];

        // Update ExamMarkSubjectMapping for each subject
        Object.entries(subjectWiseMarks).forEach(([subjectId, achievedMarks]) => {
            let promise = db.ExamMarkSubjectMapping.update(
                { AchievedMarks: achievedMarks },
                {
                    where: {
                        SubjectId: subjectId,
                        ExamMarkId: dbExamMark.Id,
                    },
                    transaction,
                }
            );
            subjectUpdatePromises.push(promise);
        });

        await Promise.all(subjectUpdatePromises);

        // notification
        let notificationData = {
            Module: notifications.ExamMark.Module,
            Title: notifications.ExamMark.Title,
            Description: notifications.ExamMark.Body,
        };
        common.createNotification(
            req,
            notificationData,
            notifications.ExamMark.Permissions, // Permissions
            notifications.ExamMark.Value, // Entity Name
            notifications.ExamMark.UserRoles,
            [],
            [],
            [],
            [],
            [],
            [],
            [req.body[0].StudentYearMappingId]
        );

        await transaction.commit();
        auditLog.addAuditLogs(
            AuditModules.ExamAnswerPaper,
            enums.AuditAction.Submitted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.MARKS_CREATION_SUCCESS,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// Get data to insert mark by exam
exports.GetStudentsToInsertMark = async function (req, res) {
    try {
        // get exam
        let dbExam = await db.Exam.findOne({
            where: { Id: req.body.ExamId },
        });

        // get students
        let stuAcaYearMappingCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            ClassId: req.body.ClassId,
            LocationId: req.body.LocationId,
            IsDeleted: false,
            IsActive: true,
        };
        let stuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                SectionId: req.body.SectionIds,
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    where: stuAcaYearMappingCond,
                },
            ],
        });
        stuAcaYearMappingCond.Id = { $in: stuAcaYearSectionMapping.map((e) => e.StudentAcademicYearMappingId) };
        let stuAcaYearSubjectMapping = [];
        if (req.body.SubjectIds.length > 0) {
            stuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
                where: {
                    SubjectId: req.body.SubjectIds,
                },
                include: [
                    {
                        model: db.StudentAcademicYearMapping,
                        attributes: [],
                        where: stuAcaYearMappingCond,
                    },
                ],
            });
            stuAcaYearMappingCond.Id = {
                $in: await common.getSameValuesFromArrays([
                    stuAcaYearSectionMapping.map((e) => e.StudentAcademicYearMappingId),
                    stuAcaYearSubjectMapping.map((e) => e.StudentAcademicYearMappingId),
                ]),
            };
        }

        let stuAcaYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: stuAcaYearMappingCond,
            include: [
                {
                    model: db.Student,
                    attributes: [],
                    where: {
                        IsDeleted: false,
                        IsStudentLeft: false,
                        // IsInActive: false,
                        BoardId: req.body.BoardIds,
                    },
                },
            ],
        });

        let responseData = await db.ExamMark.findAll({
            where: {
                StudentYearMappingId: { $in: stuAcaYearMapping.map((e) => e.Id) },
                ExamId: dbExam.dataValues.Id,
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('ExamIdData.Name'), 'ExamName'],
                    [Sequelize.literal('ExamIdData.TotalMarks'), 'TotalMarks'],
                    [Sequelize.literal('ExamIdData.PassingMarks'), 'PassingMarks'],
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatusName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.FatherName'), 'FatherName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'RollNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.User.UserProfile.ContactNumber'), 'ContactNumber'],
                ],
            },
            include: [
                {
                    model: db.Exam,
                    as: 'ExamIdData',
                    attributes: [],
                },
                {
                    model: db.WorkFlowStatus,
                    as: 'WorkFlowStatusIdData',
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            include: [
                                {
                                    model: db.User,
                                    include: [
                                        {
                                            model: db.UserProfile,
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        });
        // get exam mark subject mapping data
        let examMarkSubjects = await db.ExamMarkSubjectMapping.findAll({
            where: {
                ExamMarkId: { $in: responseData.map((e) => e.Id) },
            },
            attributes: {
                include: [
                    [Sequelize.literal('Subject.Name'), 'SubjectName'],
                    [Sequelize.literal('ExamSubjectMapping.TotalMarks'), 'TotalMarks'],
                    [Sequelize.literal('ExamSubjectMapping.PassingMarks'), 'PassingMarks'],
                ],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
                {
                    model: db.ExamSubjectMapping,
                    attributes: [],
                },
            ],
        });

        // set exam and subject data in faculties
        responseData.forEach((data) => {
            data.dataValues.ExamMarkSubjectData = examMarkSubjects.filter((e) => e.ExamMarkId == data.Id);
            data.dataValues.ExamMarkSubjectData = data.dataValues.ExamMarkSubjectData.sort((a, b) => a.SubjectId - b.SubjectId);
            if (data.dataValues.AttachmentJson) {
                data.dataValues.AttachmentJson = JSON.parse(data.dataValues.AttachmentJson);
            }
        });

        // set exam mark data in students
        // dbStudentAcademicYearMapping.forEach(data => {
        //     dbExamData = dbExamMarks.find((ele) => ele.StudentYearMappingId == data.Id)
        //     if (!dbExamData) {
        //         data.AchievedMarks = null
        //         return
        //     }
        //     data.dataValues.AchievedMarks = dbExamData.dataValues.AchievedMarks
        //     data.dataValues.PassingMarks = dbExamData.dataValues.PassingMarks
        //     data.dataValues.IsOnline = dbExamData.dataValues.IsOnline
        //     data.dataValues.TotalMarks = dbExamData.dataValues.TotalMarks
        //     data.dataValues.WorkFlowStatusName = dbExamData.dataValues.WorkFlowStatusName
        //     data.dataValues.ExamMarkSubjectData = dbExamData.dataValues.ExamMarkSubjectData
        // })
        return res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Insert mark for Offline Exam
exports.InsertMarkForOfflineExam = async function (req, res) {
    try {
        // get exam detail
        let dbExam = await db.Exam.findOne({
            where: {
                Id: req.body.ExamId,
            },
        });

        // get grade details
        let dbGradeRanges = [];
        if (dbExam.GradeSetId)
            dbGradeRanges = await db.GradeRange.findAll({
                where: {
                    GradeSetId: dbExam.GradeSetId,
                    IsDeleted: false,
                },
            });
        let currentDate = await common.getDate();
        for (let i = 0; i < req.body.StudentUpdatedMarks.length; i++) {
            // set grade
            let gradeAchieved = dbGradeRanges.find(
                (e) =>
                    e.StartMark <= req.body.StudentUpdatedMarks[i].AchievedMarks &&
                    req.body.StudentUpdatedMarks[i].AchievedMarks <= e.EndMark
            );
            if (gradeAchieved) gradeAchieved = gradeAchieved.Title;
            else gradeAchieved = null;

            // update marks
            await db.ExamMark.update(
                {
                    WorkFlowStatusId: req.body.StudentUpdatedMarks[i].WorkFlowStatusId,
                    AchievedMarks: req.body.StudentUpdatedMarks[i].IsAbsent != true ? req.body.StudentUpdatedMarks[i].AchievedMarks : null,
                    UpdatedBy: req.token.UserId,
                    Grade: gradeAchieved,
                    UpdatedOn: currentDate,
                },
                {
                    where: {
                        ExamId: dbExam.dataValues.Id,
                        StudentYearMappingId: req.body.StudentUpdatedMarks[i].StudentYearMappingId,
                    },
                }
            );

            // update marks subject wise
            req.body.StudentUpdatedMarks[i].ExamMarkSubjectData.forEach(async (examMarkSubject) => {
                // set grade
                let gradeAchieved = dbGradeRanges.find(
                    (e) => e.StartMark <= examMarkSubject.AchievedMarks && examMarkSubject.AchievedMarks <= e.EndMark
                );
                if (gradeAchieved) gradeAchieved = gradeAchieved.Title;
                else gradeAchieved = null;
                await db.ExamMarkSubjectMapping.update(
                    {
                        AchievedMarks: examMarkSubject.AchievedMarks,
                        Grade: gradeAchieved,
                    },
                    {
                        where: {
                            Id: examMarkSubject.Id,
                        },
                    }
                );
            });
        }

        // send whatsapp message
        // check if institute has enabled whatsapp web
        let dbInstitute;
        if (req.headers.instituteid) {
            dbInstitute = await db.Institute.findOne({
                where: { Id: Number(req.headers.instituteid) },
                attributes: ['IsWhatsAppNotification'],
            });
        }
        if (dbInstitute && dbInstitute.IsWhatsAppNotification == true) {
            let dataToSend = {
                EntityId: req.token.InstituteId,
            };
            dataToSend.WhatsAppMessageToSend = [];
            for (let i = 0; i < req.body.StudentUpdatedMarks.length; i++) {
                let subjectDetails = '';
                req.body.StudentUpdatedMarks[i].ExamMarkSubjectData.forEach((sub) => {
                    subjectDetails += `${sub.SubjectName} - ${sub.AchievedMarks ?? 'NA'}/${sub.TotalMarks}
                `;
                });
                if (req.body.StudentUpdatedMarks[i].ContactNumber) {
                    dataToSend.WhatsAppMessageToSend.push({
                        Number: req.body.StudentUpdatedMarks[i].ContactNumber,
                        Message: `आदरणीय अभिभावक गण,
सादर नमस्कार,
आपके बालक ${req.body.StudentUpdatedMarks[i].FirstName ?? ''} ${req.body.StudentUpdatedMarks[i].LastName ?? ''} के अंक निम्न प्रकार है
Exam Name :- ${req.body.StudentUpdatedMarks[i].ExamName}
${subjectDetails}

धन्यवाद
${req.token.InstituteName}`,
                    });
                }
            }
            common.apiRequest({
                method: 'POST',
                url: config.whatsAppWebApiEndpoint + 'sendWhatsAppMessage',
                headers: { 'content-type': 'application/json', eduwityApiKey: config.eduwityApiKey },
                body: dataToSend,
                json: true,
            });
        }

        // notification
        common.createNotification(
            req,
            {
                Title: con.NOTIFICATION_EXAM_MARK_UPDATED,
                Description: con.NOTIFICATION_EXAM_MARK_UPDATED,
                Module: con.MODULE_EXAM_MARK,
            },
            [con.PER_MANAGE_MARKS, con.PER_GIVE_EXAM],
            con.NOTIFICATION_EXAM_MARK_UPDATED,
            [enums.UserRole.Student.value],
            [],
            [],
            [],
            [],
            [],
            [],
            req.body.StudentUpdatedMarks.map((e) => e.StudentYearMappingId)
        );

        auditLog.addAuditLogs(
            AuditModules.ExamMark,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            data: con.MARKS_CREATION_SUCCESS,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// upload exam mark attachment
exports.UpdateExamMarkAttachment = async function (req, res) {
    try {
        await db.ExamMark.update(
            { AttachmentJson: JSON.stringify(req.body.AttachmentJson) },
            {
                where: {
                    Id: req.body.ExamMarkId,
                },
            }
        );
        return res.json({
            data: con.UPDATE_ATTACHMENT,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelExamMark = async function (req, res) {
    try {
        // generate excel
        generateExcelFile(req);
        return res.json({
            message: con.FILE_GENERATION_IN_PROGRESS,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function generateExcelFile(req) {
    let dbReportHistory = {};
    try {
        let examWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM);
        let examLiveStatusId = examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Live.key).StatusId;

        // get all exam marks
        let dbExamMarks = await db.ExamMark.findAll({
            where: {
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('ExamIdData.Name'), 'ExamName'],
                    [Sequelize.literal('ExamIdData.Date'), 'ExamDate'],
                    [Sequelize.literal('ExamIdData.TotalMarks'), 'TotalMarks'],
                    [Sequelize.literal('ExamIdData.PassingMarks'), 'PassingMarks'],
                    [Sequelize.literal('ExamIdData.IsOnline'), 'IsOnline'],
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatusName'],
                    [Sequelize.col('ExamIdData.ExamTypeIdData.Name'), 'ExamTypeName'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.RollNo'), 'StudentRollNo'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.EnrolmentNo'), 'StudentEnrolmentNo'],
                    [Sequelize.col('StudentYearMappingIdData.StudentIdData.UserIdData.Username'), 'StudentUsername'],
                    [Sequelize.col('StudentYearMappingIdData.ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('StudentYearMappingIdData.Location.Name'), 'LocationName'],
                ],
            },
            include: [
                {
                    model: db.Exam,
                    as: 'ExamIdData',
                    attributes: ['Id'],
                    where: {
                        WorkFlowStatusId: examLiveStatusId,
                        IsDeleted: false,
                        AcademicYearId: Number(req.token.AcademicYearId),
                        BranchId: Number(req.token.BranchId),
                        Date: { $gte: req.body.StartDate, $lte: req.body.EndDate },
                    },
                    include: [
                        {
                            model: db.ExamType,
                            as: 'ExamTypeIdData',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            as: 'StudentIdData',
                            attributes: [],
                            include: [
                                {
                                    model: db.User,
                                    as: 'UserIdData',
                                    attributes: [],
                                },
                            ],
                        },
                        {
                            model: db.Class,
                            as: 'ClassIdData',
                            attributes: [],
                        },
                        {
                            model: db.Location,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.WorkFlowStatus,
                    as: 'WorkFlowStatusIdData',
                    attributes: [],
                },
            ],
            order: [[{ model: db.Exam, as: 'ExamIdData' }, 'Date', 'ASC']],
        });

        // get exam mark subject mapping data
        let examMarkSubjects = await db.ExamMarkSubjectMapping.findAll({
            where: {
                ExamMarkId: { $in: dbExamMarks.map((e) => e.Id) },
            },
            attributes: {
                include: [
                    [Sequelize.literal('Subject.Name'), 'SubjectName'],
                    [Sequelize.literal('ExamSubjectMapping.TotalMarks'), 'TotalMarks'],
                ],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
                {
                    model: db.ExamSubjectMapping,
                    attributes: [],
                },
            ],
        });

        // get exam section mapping data
        let dbExamSectionData = await db.ExamSectionMapping.findAll({
            where: {
                ExamId: { $in: dbExamMarks.map((e) => e.ExamId) },
            },
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
        });

        // get exam board mapping data
        let dbExamBoardData = await db.ExamBoardMapping.findAll({
            where: {
                ExamId: { $in: dbExamMarks.map((e) => e.ExamId) },
            },
            attributes: {
                include: [[Sequelize.literal('Board.Name'), 'BoardName']],
            },
            include: [
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
        });

        // set exam and subject data in faculties
        dbExamMarks.forEach((data) => {
            data.dataValues.ExamMarkSubjectData = examMarkSubjects.filter((e) => e.ExamMarkId == data.Id);
            data.dataValues.ExamMarkSubjectData = data.dataValues.ExamMarkSubjectData.sort((a, b) => a.SubjectId - b.SubjectId);
            if (data.dataValues.AttachmentJson) {
                data.dataValues.AttachmentJson = JSON.parse(data.dataValues.AttachmentJson);
            }

            // add section data
            data.dataValues.SectionNames = [
                ...new Set(dbExamSectionData.filter((e) => e.ExamId == data.ExamId).map((e) => e.dataValues.SectionName)),
            ].join(', ');
            // add board data
            data.dataValues.BoardNames = [
                ...new Set(dbExamBoardData.filter((e) => e.ExamId == data.ExamId).map((e) => e.dataValues.BoardName)),
            ].join(', ');
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Locations'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            // { header: "Sr No", key: "SrNo" },
            { header: 'Location', key: 'Location' },
            { header: 'Board(s)', key: 'BoardNames' },
            { header: 'Class', key: 'Class' },
            { header: 'Section(s)', key: 'SectionNames' },
            { header: 'Subject', key: 'SubjectName' },
            { header: 'Exam Type', key: 'ExamType' },
            { header: 'Exam Date', key: 'ExamDate' },
            { header: 'Exam Name', key: 'ExamName' },
            { header: 'Username', key: 'Username' },
            { header: 'Student Enrolment No', key: 'StudentEnrolmentNo' },
            { header: 'Student Name', key: 'StudentName' },
            { header: 'AchievedMarks', key: 'AchievedMarks' },
            { header: 'TotalMarks', key: 'TotalMarks' },

            // { header: "PassingMarks", key: "PassingMarks" },
            // { header: "Status", key: "Status" },
        ];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.header.length < 12 ? 12 : column.header.length;
        });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(1).font = { bold: true };

        // Dump all the data into Excel
        let examMarkWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM_MARK);
        let absentWorkflowId = examMarkWorkFlowStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_NOT_ATTEMPTED).StatusId;
        await dbExamMarks.forEach(async (data, index) => {
            await data.dataValues.ExamMarkSubjectData.forEach(async (subData, index) => {
                // By using destructuring we can easily dump all of the data into the row without doing much
                // We can add formulas pretty easily by providing the formula property.
                worksheet.addRow({
                    // SrNo: counter,
                    Location: data.dataValues.LocationName,
                    BoardNames: data.dataValues.BoardNames,
                    Class: data.dataValues.ClassName,
                    SectionNames: data.dataValues.SectionNames,
                    SubjectName: subData.dataValues.SubjectName,
                    ExamType: data.dataValues.ExamTypeName,
                    ExamDate: await common.getFromFormat(data.dataValues.ExamDate, 'dd/mm/yyyy'),
                    ExamName: data.dataValues.ExamName,
                    Username: data.dataValues.StudentUsername,
                    StudentEnrolmentNo: data.dataValues.StudentEnrolmentNo,
                    StudentName: data.dataValues.StudentFirstName + ' ' + (data.dataValues.StudentLastName ?? ''),
                    AchievedMarks: data.dataValues.WorkFlowStatusId == absentWorkflowId ? 'AB' : subData.dataValues.AchievedMarks,
                    TotalMarks: subData.dataValues.TotalMarks,
                    // PassingMarks: data.dataValues.PassingMarks,
                    // Status: data.dataValues.WorkFlowStatusName,
                });
            });
        });
        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_hh:ii');
        let fileName = 'Exam_Marks_Exported_On' + currentDate + '_' + Math.random().toString(36).slice(-8) + '.xlsx';
        let extension = fileName.split('.').pop();

        // report history entry
        dbReportHistory = await db.ReportHistory.create({
            ReportName: 'Exam Mark Export',
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            TotalDownload: 0,
            FileName: fileName,
            FileExtension: extension,
            ValidUpTo: await common.addDaysSetHours(7),
            Status: enums.ReportStatus.Pending.value,
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: await common.getDate(),
        });

        auditLog.addAuditLogs(
            AuditModules.ExamMark,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        const buffer = await workbook.xlsx.writeBuffer();
        let fileUrl = await awsS3.uploadFile('report' + '/' + fileName, buffer);

        // report history entry
        await db.ReportHistory.update(
            {
                DownloadUrl: fileUrl,
                Status: enums.ReportStatus.Generated.value,
                UpdatedBy: req.token.UserId,
                UpdatedOn: await common.getDate(),
            },
            {
                where: { Id: dbReportHistory.Id },
            }
        );

        return true;
    } catch (error) {
        await db.ReportHistory.update(
            {
                Status: enums.ReportStatus.Failed.value,
            },
            {
                where: { Id: dbReportHistory.Id },
            }
        );
        common.throwException(error);
    }
}
