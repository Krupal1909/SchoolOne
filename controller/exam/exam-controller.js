const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const excelJS = require('exceljs');
const notifications = require('../../constants/notifications.js');
const moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const examModel = {
    Name: 'required',
};

const examLiveModel = {
    Name: 'required',
    Date: 'required',
    StartTimeInString: 'required',
    EndTimeInString: 'required',
    ClassId: 'required',
    SectionIds: 'required',
    TotalMarks: 'required',
    PassingMarks: 'required',
};

// create, update and delete - Exam
exports.ManageExam = async function (req, res) {
    try {
        // validate request data

        // check if selected dat is holiday
        let dateFilter = await common.getRangeFilter('StartDate', 'EndDate', req.body.Date);
        let dbHoliday = await db.Holiday.findOne({
            where: {
                $and: [{ BranchId: Number(req.token.BranchId) }, { IsDeleted: false }, dateFilter],
            },
        });
        if (dbHoliday && !req.body.IsConfirmed) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: con.ERR_SELECTED_DATE_HOLIDAY,
            });
        }

        let notificationAction = '';
        let notificationData = {
            Module: notifications.ExamScheduled.Module,
        };
        // if exam is live check the required data
        let examWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM);
        let examLiveStatusId = examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Live.key).StatusId;
        let modelToValidate = req.body.WorkFlowStatusId == examLiveStatusId ? examLiveModel : examModel;
        let { isValidate, validationError } = await validator(req.body, modelToValidate);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        //Check Duplicate entries of name
        const isDuplicate = await common.checkDuplicateName(req, con.TABLE_Exam, ['Name']);
        if (isDuplicate) {
            return res.json({
                status:  HttpStatusCode.CONFLICT,
                data: con.ERR_ENTITY_DUPLICATION,
            });
        }

        // create object from request data
        let objToManage = new Object({
            ExamTypeId: req.body.ExamTypeId,
            Name: req.body.Name,
            Date: req.body.Date,
            StartTimeInFloat: req.body.StartTimeInFloat,
            EndTimeInFloat: req.body.EndTimeInFloat,
            StartTimeInString: req.body.StartTimeInString,
            EndTimeInString: req.body.EndTimeInString,
            DurationInMinutes: req.body.DurationInMinutes,
            ClassId: req.body.ClassId,
            LocationId: req.body.LocationId,
            TotalMarks: req.body.TotalMarks,
            PassingMarks: req.body.PassingMarks,
            GradeSetId: req.body.GradeSetId,
            WorkFlowStatusId: !req.body.Id
                ? examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Draft.key).StatusId
                : req.body.WorkFlowStatusId,
            Instructions: req.body.Instructions,
            IsOnline: req.body.IsOnline,
            AttachmentJson: req.body.AttachmentJson,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
            }

            await db.Exam.update(objToManage, {
                exclude: req?.token?.BranchId ? [req?.token?.BranchId] : [],
                where: {
                    Id: req.body.Id,
                },
            });
            await updateMappingEntries(req, res);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.EXAM_DELETED : con.EXAM_UPDATED;
            // notification
            if (!objToManage.IsDeleted) {
                notificationAction = 'rescheduled';
                (notificationData.Title = common.replaceString(notifications.ExamScheduled.Title, { '{{Action}}': notificationAction })),
                    (notificationData.Description = common.replaceString(notifications.ExamScheduled.Body, {
                        '{{Title}}': objToManage?.Name,
                        '{{Action}}': notificationAction,
                        '{{ExamDate}}': moment(objToManage?.Date).format('YYYY-MM-DD'),
                        '{{StartTime}}': objToManage?.StartTimeInString,
                    }));
                notificationData.EntityId = req.body.Id;
            }
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbExam = await db.Exam.create(objToManage);
            req.body.ExamId = dbExam.Id;
            await updateMappingEntries(req, res);

            auditAction = enums.AuditAction.Created.key;
            resMes = con.EXAM_CREATED;
            notificationAction = 'scheduled';
            (notificationData.Title = common.replaceString(notifications.ExamScheduled.Title, { '{{Action}}': notificationAction })),
                (notificationData.Description = common.replaceString(notifications.ExamScheduled.Body, {
                    '{{Title}}': objToManage.Name,
                    '{{Action}}': notificationAction,
                    '{{ExamDate}}': moment(objToManage?.Date).format('YYYY-MM-DD'),
                    '{{StartTime}}': objToManage?.StartTimeInString,
                })),
                (notificationData.EntityId = dbExam.Id);
        }

        // For Added Subject Wise Notification
        let subjectIds = req.body.ExamSubjectData.map((s)=> s.SubjectId);
        // notification
        common.createNotification(
            req,
            notificationData,
            notifications.ExamScheduled.Permissions, // Permissions
            notifications.ExamScheduled.Value, // Entity Name
            notifications.ExamScheduled.UserRoles,
            [],
            [],
            [req.body.LocationId],
            [req.body.ClassId],
            req.body.SectionIds,
            subjectIds,
            [],
            []
        );

        auditLog.addAuditLogs(
            AuditModules.Exam,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function updateMappingEntries(req, res) {
    try {
        // if exam deleted
        if (req.body.IsDeleted) {
            return true;
        }

        // destroy mapping which deleted
        if (req.body.Id) {
            req.body.SectionIdsRemoved = req.body.OldSectionIds.filter((e) => !req.body.SectionIds.includes(e.SectionId)).map(
                (e) => e.SectionId
            );
            await db.ExamSectionMapping.destroy({
                where: {
                    ExamId: req.body.Id,
                    SectionId: { $in: req.body.SectionIdsRemoved },
                },
            });
            req.body.SectionIds = req.body.SectionIds.filter((e) => !req.body.OldSectionIds.map((f) => f.SectionId).includes(e));
        }
        let dataToInsert = req.body.SectionIds
            ? req.body.SectionIds.map(
                (m) =>
                    new Object({
                        ExamId: req.body.Id ?? req.body.ExamId,
                        SectionId: m,
                    })
            )
            : [];
        await db.ExamSectionMapping.bulkCreate(dataToInsert);

        // destroy mapping which deleted
        if (req.body.Id) {
            req.body.BoardIdsRemoved = req.body.OldBoardIds.filter((e) => !req.body.BoardIds.includes(e.BoardId)).map((e) => e.BoardId);
            await db.ExamBoardMapping.destroy({
                where: {
                    ExamId: req.body.Id,
                    BoardId: { $in: req.body.BoardIdsRemoved },
                },
            });
            req.body.BoardIds = req.body.BoardIds.filter((e) => !req.body.OldBoardIds.map((f) => f.BoardId).includes(e));
        }
        let boardDataToInsert = req.body.BoardIds
            ? req.body.BoardIds.map(
                (m) =>
                    new Object({
                        ExamId: req.body.Id ?? req.body.ExamId,
                        BoardId: m,
                    })
            )
            : [];
        await db.ExamBoardMapping.bulkCreate(boardDataToInsert);

        // exam subject mapping
        await db.ExamSubjectMapping.destroy({
            where: {
                Id: { $notIn: req.body.ExamSubjectData.map((e) => e.Id) },
                ExamId: req.body.Id ?? req.body.ExamId,
            },
        });
        let examSubjectMapping = [];
        await req.body.ExamSubjectData.forEach(async (data) => {
            if (data.Id) {
                await db.ExamSubjectMapping.update(
                    {
                        SubjectId: data.SubjectId,
                        TotalMarks: data.TotalMarks,
                        PassingMarks: data.PassingMarks,
                        GradeSetId: data.GradeSetId,
                    },
                    {
                        where: { Id: data.Id },
                    }
                );
            } else {
                examSubjectMapping.push({
                    ExamId: req.body.Id ?? req.body.ExamId,
                    SubjectId: data.SubjectId,
                    TotalMarks: data.TotalMarks,
                    PassingMarks: data.PassingMarks,
                    GradeSetId: data.GradeSetId,
                });
            }
        });
        await db.ExamSubjectMapping.bulkCreate(examSubjectMapping);

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// bulk Exam status update
exports.BulkUpdateExamStatus = async function (req, res) {
    try {
        let examWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM);
        let liveExamStatusId = examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Live.key).StatusId;
        // validate exams
        // if exam live
        if (req.body.WorkFlowStatusId == liveExamStatusId) {
            var dbExamQuestionData = await db.ExamQuestion.findAll(
                {
                    where: {
                        ExamId: { $in: req.body.ExamsToUpdate.map((e) => e.Id) },
                        IsDeleted: false
                    }
                }
            )
            let dbExams = await db.Exam.findAll({
                where: {
                    Id: { $in: req.body.ExamsToUpdate.map((e) => e.Id) },
                    WorkFlowStatusId: { $ne: liveExamStatusId },
                },
            });
            let errResponseData = [];
            let examSectionData = await db.ExamSectionMapping.findAll({
                where: {
                    ExamId: { $in: req.body.ExamsToUpdate.map((e) => e.Id) },
                },
            });
            let examBoardData = await db.ExamBoardMapping.findAll({
                where: {
                    ExamId: { $in: req.body.ExamsToUpdate.map((e) => e.Id) },
                },
            });
            let examSubjectData = await db.ExamSubjectMapping.findAll({
                where: {
                    ExamId: { $in: req.body.ExamsToUpdate.map((e) => e.Id) },
                },
            });
            dbExams.forEach((data, index) => {
                let errObj = {
                    srNo: index + 1,
                    name: data.dataValues.Name,
                    errors: [],
                };
                // Check if the exam has a question paper(For online exam)
                if (data.IsOnline == true) {
                    if (!dbExamQuestionData.find((e) => e.ExamId == data.Id)) {
                        errObj.errors.push(`Question paper not set for exam: ${data.dataValues.Name}`);
                    }
                    // Check if total question marks are less than exam's TotalMarks (subject wise)
                    let examQuestionTotalMarks = dbExamQuestionData
                        .filter((q) => q.ExamId === data.Id)
                        .reduce((sum, q) => sum + (q.Weightage || 0), 0);

                    if (examQuestionTotalMarks < data.dataValues.TotalMarks) {
                        errObj.errors.push(
                            `Total question marks (${examQuestionTotalMarks}) are less than the required total (${data.dataValues.TotalMarks}) for exam: ${data.dataValues.Name}`
                        );
                    }
                }

                // check if Exam is in cancelled
                if (
                    data.WorkFlowStatusId == examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Cancelled.key).StatusId
                ) {
                    errObj.errors.push(con.ERR_EXAM_CAN_NOT_LIVE.replace('NAME', data.dataValues.Name));
                }
                // required field validate to live exam
                if (!data.dataValues.ExamTypeId) errObj.errors.push(con.ERR_EXAM_TYPE_NOT_FOUND);
                if (!data.dataValues.Date) errObj.errors.push(con.ERR_EXAM_DATE_NOT_FOUND);
                if (!data.dataValues.StartTimeInString) errObj.errors.push(con.ERR_EXAM_START_TIME_NOT_FOUND);
                if (!data.dataValues.EndTimeInString) errObj.errors.push(con.ERR_EXAM_END_TIME_NOT_FOUND);
                if (!data.dataValues.ClassId) errObj.errors.push(con.ERR_EXAM_CLASS_NOT_FOUND);
                if (!data.dataValues.LocationId) errObj.errors.push(con.ERR_EXAM_LOCATION_NOT_FOUND);
                if (!data.dataValues.TotalMarks) errObj.errors.push(con.ERR_EXAM_TOTAL_MARKS_NOT_FOUND);
                if (!data.dataValues.PassingMarks) errObj.errors.push(con.ERR_EXAM_PASSING_MARKS_NOT_FOUND);
                if (!examSectionData.find((e) => e.ExamId == data.Id)) errObj.errors.push(con.ERR_EXAM_SECTION_NOT_FOUND);
                if (!examBoardData.find((e) => e.ExamId == data.Id)) errObj.errors.push(con.ERR_EXAM_BOARD_NOT_FOUND);
                if (!examSubjectData.find((e) => e.ExamId == data.Id)) errObj.errors.push(con.ERR_EXAM_SUBJECT_NOT_FOUND);
                if (errObj.errors.length > 0) errResponseData.push(errObj);
            });
            if (errResponseData.length > 0)
                return res.json({
                    status: HttpStatusCode.MULTI_STATUS,
                    data: errResponseData,
                });

            // board filter
            let studentFilter = {
                IsDeleted: false,
                IsStudentLeft: false,
                // IsInActive: false
            };
            studentFilter.BoardId = { $in: examBoardData.map((e) => e.BoardId) };

            // if there is no error and exam is online then create exam marks entry
            let dbAcaYearStudentSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    SectionId: { $in: examSectionData.map((e) => e.SectionId) },
                },
                include: [
                    {
                        model: db.StudentAcademicYearMapping,
                        required: true,
                        where: {
                            ClassId: { $in: dbExams.map((e) => e.ClassId) },
                            LocationId: { $in: dbExams.map((e) => e.LocationId) },
                            AcademicYearId: Number(req.token.AcademicYearId),
                            IsActive: true,
                            IsDeleted: false,
                        },
                        include: [
                            {
                                model: db.Student,
                                required: true,
                                where: studentFilter,
                            },
                        ],
                    },
                ],
                attributes: {
                    include: [
                        [Sequelize.literal('StudentAcademicYearMapping.ClassId'), 'ClassId'],
                        [Sequelize.literal('StudentAcademicYearMapping.LocationId'), 'LocationId'],
                        [Sequelize.literal('StudentAcademicYearMapping.StudentId'), 'StudentId'],
                    ],
                },
            });
            let dbAcaYearStudentSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
                where: {
                    SubjectId: { $in: examSubjectData.map((e) => e.SubjectId) },
                },
                include: [
                    {
                        model: db.StudentAcademicYearMapping,
                        required: true,
                        where: {
                            ClassId: { $in: dbExams.map((e) => e.ClassId) },
                            LocationId: { $in: dbExams.map((e) => e.LocationId) },
                            AcademicYearId: Number(req.token.AcademicYearId),
                            IsActive: true,
                            IsDeleted: false,
                        },
                        include: [
                            {
                                model: db.Student,
                                required: true,
                                where: studentFilter,
                            },
                        ],
                    },
                ],
                attributes: {
                    include: [
                        [Sequelize.literal('StudentAcademicYearMapping.ClassId'), 'ClassId'],
                        [Sequelize.literal('StudentAcademicYearMapping.LocationId'), 'LocationId'],
                        [Sequelize.literal('StudentAcademicYearMapping.StudentId'), 'StudentId'],
                    ],
                },
            });

            let examMarkToInsert = [];
            let currentDate = await common.getDate();
            // let examMarkWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM_MARK)
            await req.body.ExamsToUpdate.forEach(async (exam) => {
                let dbExam = dbExams.find((e) => e.Id == exam.Id);
                let examSectionIds = examSectionData.filter((e) => e.ExamId == exam.Id);
                let examSubjectIds = examSubjectData.filter((e) => e.ExamId == exam.Id);
                let sectionStudentYearMappingIds = new Set(
                    dbAcaYearStudentSectionMappingData
                        .filter(
                            (e) =>
                                e.dataValues.ClassId == dbExam.ClassId &&
                                e.dataValues.LocationId == dbExam.LocationId &&
                                examSectionIds.map((e) => e.SectionId).includes(e.SectionId)
                        )
                        .map((e) => e.StudentAcademicYearMappingId)
                );
                let subjectStudentYearMappingIds = new Set(
                    dbAcaYearStudentSubjectMappingData
                        .filter(
                            (e) =>
                                e.dataValues.ClassId == dbExam.ClassId &&
                                e.dataValues.LocationId == dbExam.LocationId &&
                                examSubjectIds.map((e) => e.SubjectId).includes(e.SubjectId)
                        )
                        .map((e) => e.StudentAcademicYearMappingId)
                );
                let studentYearMappingIds = [
                    ...new Set(
                        await common.getSameValuesFromArrays([[...sectionStudentYearMappingIds], [...subjectStudentYearMappingIds]])
                    ),
                ];
                studentYearMappingIds.forEach((stuId) => {
                    examMarkToInsert.push({
                        ExamId: exam.Id,
                        StudentYearMappingId: stuId,
                        // WorkFlowStatusId: examMarkWorkFlowStatus.find(e => e.dataValues.Status == con.WORKFLOW_STATUS_NOT_ATTEMPTED).StatusId,
                        CreatedBy: req.token.UserId,
                        CreatedOn: currentDate,
                    });
                });
            });
            let examMarkCreated = await db.ExamMark.bulkCreate(examMarkToInsert, {
                returning: true,
            });

            // bulk create exam mark subject mapping
            let examMarkSubjectMapping = [];
            examMarkToInsert.forEach((data, index) => {
                let examSubjects = examSubjectData.filter((e) => e.ExamId == data.ExamId);
                examSubjects.forEach((sub) => {
                    examMarkSubjectMapping.push({
                        ExamSubjectMappingId: sub.Id,
                        SubjectId: sub.SubjectId,
                        ExamMarkId: examMarkCreated[index].dataValues.Id,
                    });
                });

                
            });

            // notification
            let notificationData = {
                Module: notifications.ExamLive.Module,
                Title: notifications.ExamLive.Title,
                Description: notifications.ExamLive.Body,
            };
            common.createNotification(
                req,
                notificationData,
                notifications.ExamLive.Permissions, // Permissions
                notifications.ExamLive.Value, // Entity Name
                notifications.ExamLive.UserRoles,
                [],
                [],
                [],
                [],
                [],
                [],
                examMarkToInsert.map((e) => e.StudentYearMappingId)
            );
            await db.ExamMarkSubjectMapping.bulkCreate(examMarkSubjectMapping);
        }
        // if exam cancelled
        else if (
            req.body.WorkFlowStatusId == examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Cancelled.key).StatusId
        ) {
            let dbExams = await db.Exam.findAll({
                where: {
                    Id: { $in: req.body.ExamsToUpdate.map((e) => e.Id) },
                },
            });
            let errResponseData = [];
            dbExams.forEach((data, index) => {
                let errObj = {
                    srNo: index,
                    name: data.dataValues.Name,
                    errors: [],
                };
                // check if Exam is in Draft stage
                if (data.WorkFlowStatusId == examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Draft.key).StatusId) {
                    errObj.errors.push(con.ERR_EXAM_CAN_NOT_CANCEL.replace('NAME', data.dataValues.Name));
                }
                // check if Exam started
                let examStartDateTime = new Date(data.dataValues.Date);
                let examEndDateTime = new Date(data.dataValues.Date);

                examStartDateTime.setHours(
                    Number(data.dataValues.StartTimeInString.split(':')[0]),
                    Number(data.dataValues.StartTimeInString.split(':')[1]),
                    0
                );
                examEndDateTime.setHours(
                    Number(data.dataValues.EndTimeInString.split(':')[0]),
                    Number(data.dataValues.EndTimeInString.split(':')[1]),
                    0
                );

                if (new Date() > examStartDateTime && new Date() < examEndDateTime)
                    errObj.errors.push(con.ERR_EXAM_STARTED.replace('NAME', data.dataValues.Name));

                if (errObj.errors.length > 0) errResponseData.push(errObj);
            });
            if (errResponseData.length > 0)
                return res.json({
                    status: HttpStatusCode.MULTI_STATUS,
                    data: errResponseData,
                });

            // notification
            let dbExamStudentMapping = await db.ExamMark.findAll({
                where: {
                    ExamId: { $in: req.body.ExamsToUpdate.map((e) => e.Id) },
                },
                attributes: ['StudentYearMappingId'],
            });

            // notification
            let notificationData = {
                Module: notifications.ExamCancelled.Module,
                Title: notifications.ExamCancelled.Title,
                Description: notifications.ExamCancelled.Body,
            };
            common.createNotification(
                req,
                notificationData,
                notifications.ExamCancelled.Permissions, // Permissions
                notifications.ExamCancelled.Value, // Entity Name
                notifications.ExamCancelled.UserRoles,
                [],
                [],
                [],
                [],
                [],
                [],
                dbExamStudentMapping.map((e) => e.StudentYearMappingId)
            );
        }

        // update exam status
        await db.Exam.update(
            { WorkFlowStatusId: req.body.WorkFlowStatusId, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.ExamsToUpdate.map((e) => e.Id) },
                },
            }
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: con.EXAM_BULK_UPDATE_STATUS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk delete - Exam
exports.BulkDeleteExam = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete exam
        await db.Exam.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.Exam,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.EXAM_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        let examWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM);
        let conflictedExam = await db.Exam.findAll({
            where: {
                Id: { $in: dataToDelete.map((e) => e.Id) },
                WorkFlowStatusId: examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Live.key).StatusId,
            },
        });
        if (conflictedExam.length > 0)
            conflictedExam.forEach((exam , index) => {
                let errObj = {
                    srNo: index + 1,
                    name: exam.dataValues.Name,
                    errors: [con.ERR_EXAM_CAN_NOT_DELETE.replace('NAME', exam.dataValues.Name)],
                };
                errResponseData.push(errObj);
            });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all Exam for listing and dropdown
exports.GetAllExam = async function (req, res) {
    try {
        let examTypeFilter = [];
        let classFilter = [];
        let locationFilter = [];
        let statusFilter = [];
        let gradeSetFilter = [];
        let customFilters = [];
        let subjectFilter = [];
        let boardFilter = [];
        let examTypeFilterKendo;
        let classFilterKendo;
        let locationFilterKendo;
        let statusFilterKendo;
        let gradeSetFilterKendo;

        // set grid filters
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ExamTypeName') {
                    examTypeFilterKendo = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ClassName') {
                    classFilterKendo = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LocationName') {
                    locationFilterKendo = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'WorkFlowStatusName') {
                    statusFilterKendo = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'GradeSetName') {
                    gradeSetFilterKendo = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Title');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        // set grid sorting
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'ExamTypeName') {
                sort = [{ model: db.ExamType, as: 'ExamTypeIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ClassName') {
                sort = [{ model: db.Class, as: 'ClassIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'LocationName') {
                sort = [{ model: db.Location, as: 'LocationIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'WorkFlowStatusName') {
                sort = [{ model: db.WorkFlowStatus, as: 'WorkFlowStatusIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'GradeSetName') {
                sort = [{ model: db.GradeSet, as: 'GradeSetIdData' }, 'Title', req.body.state.sort[0].dir];
            }
        }

        // if faculty login
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            // get class of faculty
            let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
            // apply class filter for faculty
            customFilters.push({
                ClassId: {
                    $in: facultyClassIds,
                },
            });

            // get location of faculty
            let facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);
            // apply location filter for faculty
            customFilters.push({
                LocationId: {
                    $in: facultyLocationIds,
                },
            });

            // get subject of faculty
            let facultySubjectIds = await common.getFacultySubjectIds(req.token.FacultyId);
            if (req.token.IsClassTeacher) {
                let classSubjectIds = await common.getAllSubjectByClassIds(req.token.ClassTeacherOfClassId);
                facultySubjectIds = [...facultySubjectIds, ...classSubjectIds];
            }
            // get exam subject data
            let examSubjectMappingData = await db.ExamSubjectMapping.findAll({
                where: {
                    SubjectId: { $in: facultySubjectIds },
                },
                include: [
                    {
                        model: db.Exam,
                        attributes: [],
                        where: {
                            ClassId: {
                                $in: facultyClassIds,
                            },
                        },
                    },
                ],
            });
            // add subject filter for faculty
            customFilters.push({ Id: { $in: examSubjectMappingData.map((e) => e.ExamId) } });
        }
        // if admin login
        else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            // get location of admin
            let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
            // apply location filter for admin
            customFilters.push({
                LocationId: {
                    $in: adminLocationIds,
                },
            });
        }
        // // if student login
        // else if (req.token.UserRoleId == enums.UserRole.Student.value) {
        //     // get student year mapping data
        //     let stuAcaYearMappingData = await db.StudentAcademicYearMapping.findOne({
        //         where: {
        //             StudentId: req.token.StudentId,
        //             AcademicYearId: Number(req.token.AcademicYearId)
        //         }
        //     })
        //     // add class filter for student
        //     customFilters.push({ ClassId: stuAcaYearMappingData.ClassId })
        //     // add location filter for student
        //     customFilters.push({ LocationId: stuAcaYearMappingData.LocationId })

        //     // get student subject mapping
        //     let stuAcaYearSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
        //         where: {
        //             StudentAcademicYearMappingId: stuAcaYearMappingData.Id
        //         }
        //     })
        //     // get exam subject data
        //     let examSubjectMappingData = await db.ExamSubjectMapping.findAll({
        //         where: {
        //             SubjectId: { $in: stuAcaYearSubjectMappingData.map(e => e.SubjectId) }
        //         },
        //         include: [{
        //             model: db.Exam,
        //             attributes: [],
        //             where: {
        //                 ClassId: stuAcaYearMappingData.ClassId
        //             }
        //         }]
        //     })
        //     // add subject filter for student
        //     let subjectExamFilter = { Id: { $in: examSubjectMappingData.map(e => e.ExamId) } }

        //     // get student section mapping
        //     let stuAcaYearSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
        //         where: {
        //             StudentAcademicYearMappingId: stuAcaYearMappingData.Id
        //         }
        //     })
        //     // get exam section data
        //     let examSectionMappingData = await db.ExamSectionMapping.findAll({
        //         where: {
        //             SectionId: { $in: stuAcaYearSectionMappingData.map(e => e.SectionId) }
        //         },
        //         include: [{
        //             model: db.Exam,
        //             attributes: [],
        //             where: {
        //                 ClassId: stuAcaYearMappingData.ClassId
        //             }
        //         }]
        //     })
        //     // add section filter for student
        //     let sectionExamFilter = { Id: { $in: examSectionMappingData.map(e => e.ExamId) } }

        //     // add section filter for student
        //     customFilters.push({
        //         $and: [
        //             subjectExamFilter,
        //             sectionExamFilter
        //         ]
        //     })
        // }

        // custom filters
        if (req.body.customFilters.Date) {
            customFilters.push({ Date: req.body.customFilters.Date });
        }
        if (req.body.customFilters.BoardIds) {
            boardFilter.push({ BoardId: req.body.customFilters.BoardIds });
        }
        if (req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) {
            classFilter.push({ Id: { $in: req.body.customFilters.ClassIds } });
        }
        if (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0) {
            locationFilter.push({ Id: { $in: req.body.customFilters.LocationIds } });
        }
        // if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
        //     subjectFilter.push({ Id: { $in: req.body.customFilters.SubjectIds } });
        // }
        if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
            let examSubjectMappingData = await db.ExamSubjectMapping.findAll({
                where: {
                    SubjectId: { $in: req.body.customFilters.SubjectIds }
                },
                attributes: ['ExamId']
            });

            // Add the filter for exam IDs
            customFilters.push({
                Id: {
                    $in: examSubjectMappingData.map((e) => e.ExamId)
                }
            });
        }
        if (req.body.customFilters.ExamTypeId) {
            examTypeFilter.push({ Id: req.body.customFilters.ExamTypeId });
        }

        // get exam data
        let examCond = {
            $and: [
                { BranchId: Number(req.token.BranchId) },
                { AcademicYearId: Number(req.token.AcademicYearId) },
                { IsDeleted: false },
                filters,
                customFilters,
            ],
        };
        let responseData = await db.Exam.findAndCountAll({
            where: examCond,
            attributes: {
                include: [
                    [Sequelize.literal('GradeSetIdData.Title'), 'GradeSetName'],
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('ExamTypeIdData.Name'), 'ExamTypeName'],
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatusName'],
                    [Sequelize.literal('LocationIdData.Name'), 'LocationName'],
                ],
            },
            include: [
                {
                    as: 'ClassIdData',
                    model: db.Class,
                    attributes: [],
                    required: classFilterKendo || classFilter.length > 0 ? true : false,
                    where: classFilterKendo ?? classFilter,
                },
                {
                    as: 'LocationIdData',
                    model: db.Location,
                    attributes: [],
                    required: locationFilterKendo || locationFilter.length > 0 ? true : false,
                    where: locationFilterKendo ?? locationFilter,
                },
                {
                    as: 'ExamTypeIdData',
                    model: db.ExamType,
                    attributes: [],
                    required:
                        examTypeFilterKendo || examTypeFilter.length > 0 || (examTypeFilter && examTypeFilter.length > 0) ? true : false,
                    where: examTypeFilterKendo ?? examTypeFilter,
                },
                {
                    as: 'WorkFlowStatusIdData',
                    model: db.WorkFlowStatus,
                    attributes: [],
                    required: statusFilterKendo || statusFilter.length > 0 ? true : false,
                    where: statusFilterKendo ?? statusFilter,
                },
                {
                    as: 'GradeSetIdData',
                    model: db.GradeSet,
                    attributes: [],
                    required: gradeSetFilterKendo || gradeSetFilter.length > 0 ? true : false,
                    where: gradeSetFilterKendo ?? gradeSetFilter,
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        // get exam section mapping data
        let examSections = await db.ExamSectionMapping.findAll({
            where: {
                ExamId: { $in: responseData.rows.map((e) => e.Id) },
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
        let examBoards = await db.ExamBoardMapping.findAll({
            where: {
                ExamId: { $in: responseData.rows.map((e) => e.Id) },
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

        // get exam subject mapping data
        let examSubjects = await db.ExamSubjectMapping.findAll({
            where: {
                ExamId: { $in: responseData.rows.map((e) => e.Id) },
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

        // set exam and subject data in faculties
        responseData.rows.forEach((data) => {
            let sectionData = examSections.filter((e) => e.ExamId == data.Id);
            data.dataValues.SectionNames = [...new Set(sectionData.map((e) => e.dataValues.SectionName))];
            data.dataValues.SectionIds = [...new Set(sectionData.map((e) => e.Id))];
            data.dataValues.OldSectionIds = [...new Set(sectionData.map((e) => e.Id))];

            data.dataValues.ExamSubjectData = examSubjects.filter((e) => e.ExamId == data.Id);
            data.dataValues.SubjectNames = [...new Set(data.dataValues.ExamSubjectData.map((e) => e.dataValues.SubjectName))];
            data.dataValues.SubjectIds = [...new Set(data.dataValues.ExamSubjectData.map((e) => e.Id))];
            data.dataValues.OldSubjectIds = [...new Set(data.dataValues.ExamSubjectData.map((e) => e.Id))];

            let boardData = examBoards.filter((e) => e.ExamId == data.Id);
            data.dataValues.BoardNames = [...new Set(boardData.map((e) => e.dataValues.BoardName))];
            data.dataValues.BoardIds = [...new Set(boardData.map((e) => e.Id))];
            data.dataValues.OldBoardIds = [...new Set(boardData.map((e) => e.Id))];

            if (data.dataValues.AttachmentJson) {
                data.dataValues.AttachmentJson = JSON.parse(data.dataValues.AttachmentJson);
            }
        });

        auditLog.addAuditLogs(
            AuditModules.Exam,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // save grid filters
        common.saveGridFilters(con.GRID_EXAM, req.body, req.token.UserId);

        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get exams for Students  // Give Exam
exports.GetAllExamForStudent = async function (req, res) {
    try {
        let examTypeFilter = [];
        let classFilter = [];
        let statusFilter = [];
        let gradeSetFilter = [];
        let customFilters = [];

        // Get the current date
        const currentDate = new Date();

        // get student year mapping data
        let stuAcaYearMappingData = await db.StudentAcademicYearMapping.findOne({
            where: {
                StudentId: req.token.StudentId,
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });
        // add class filter for student
        customFilters.push({ ClassId: stuAcaYearMappingData.ClassId });
        // add location filter for student
        customFilters.push({ LocationId: stuAcaYearMappingData.LocationId });

        // get student subject mapping
        let stuAcaYearSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
            },
        });
        // get exam subject data
        let examSubjectMappingData = await db.ExamSubjectMapping.findAll({
            where: {
                SubjectId: { $in: stuAcaYearSubjectMappingData.map((e) => e.SubjectId) },
            },
            include: [
                {
                    model: db.Exam,
                    attributes: [],
                    where: {
                        ClassId: stuAcaYearMappingData.ClassId,
                    },
                },
            ],
        });
        // add subject filter for student
        let subjectExamFilter = { Id: { $in: examSubjectMappingData.map((e) => e.ExamId) } };

        // get student section mapping
        let stuAcaYearSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
            },
        });
        // get exam section data
        let examSectionMappingData = await db.ExamSectionMapping.findAll({
            where: {
                SectionId: { $in: stuAcaYearSectionMappingData.map((e) => e.SectionId) },
            },
            include: [
                {
                    model: db.Exam,
                    attributes: [],
                    where: {
                        ClassId: stuAcaYearMappingData.ClassId,
                    },
                },
            ],
        });
        // add section filter for student
        let sectionExamFilter = { Id: { $in: examSectionMappingData.map((e) => e.ExamId) } };

        // add section filter for student
        customFilters.push({
            $and: [subjectExamFilter, sectionExamFilter],
        });

        // get exam data
        let examCond = {
            $and: [
                { BranchId: Number(req.token.BranchId) },
                { AcademicYearId: Number(req.token.AcademicYearId) },
                { IsDeleted: false },
                { Date: { $gte: currentDate } },
                { WorkFlowStatusId: { $in: [8, 9] } },
                customFilters,
            ],
        };
        let responseData = await db.Exam.findAndCountAll({
            where: examCond,
            attributes: {
                include: [
                    [Sequelize.literal('GradeSetIdData.Title'), 'GradeSetName'],
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('ExamTypeIdData.Name'), 'ExamTypeName'],
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatusName'],
                ],
            },
            include: [
                {
                    as: 'ClassIdData',
                    model: db.Class,
                    attributes: [],
                    required: classFilter.length > 0 ? true : false,
                    where: classFilter,
                },
                {
                    as: 'ExamTypeIdData',
                    model: db.ExamType,
                    attributes: [],
                    required: examTypeFilter.length > 0 ? true : false,
                    where: examTypeFilter,
                },
                {
                    as: 'WorkFlowStatusIdData',
                    model: db.WorkFlowStatus,
                    attributes: [],
                    required: statusFilter.length > 0 ? true : false,
                    where: statusFilter,
                },
                {
                    as: 'GradeSetIdData',
                    model: db.GradeSet,
                    attributes: [],
                    required: gradeSetFilter.length > 0 ? true : false,
                    where: gradeSetFilter,
                },
            ],
        });

        // get exam section mapping data
        let examSections = await db.ExamSectionMapping.findAll({
            where: {
                ExamId: { $in: responseData.rows.map((e) => e.Id) },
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

        // get exam subject mapping data
        let examSubjects = await db.ExamSubjectMapping.findAll({
            where: {
                ExamId: { $in: responseData.rows.map((e) => e.Id) },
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

        // set exam and subject data in faculties
        responseData.rows.forEach((data) => {
            data.dataValues.SectionData = examSections.filter((e) => e.ExamId == data.Id);
            data.dataValues.SectionIds = data.dataValues.SectionData.map((e) => e.Id);

            data.dataValues.ExamSubjectData = examSubjects.filter((e) => e.ExamId == data.Id);

            if (data.dataValues.AttachmentJson) {
                data.dataValues.AttachmentJson = JSON.parse(data.dataValues.AttachmentJson);
            }
        });

        auditLog.addAuditLogs(
            AuditModules.Exam,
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

// get Exam by Id for edit
exports.GetExamById = async function (req, res) {
    try {
        let responseData = await db.Exam.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('ExamTypeIdData.Name'), 'ExamTypeName'],
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatusName'],
                ],
            },
            include: [
                {
                    as: 'ClassIdData',
                    model: db.Class,
                    attributes: [],
                },
                {
                    as: 'ExamTypeIdData',
                    model: db.ExamType,
                    attributes: [],
                },
                {
                    as: 'WorkFlowStatusIdData',
                    model: db.WorkFlowStatus,
                    attributes: [],
                },
            ],
        });

        // get exam section mapping data
        responseData.dataValues.SectionData = await db.ExamSectionMapping.findAll({
            where: {
                ExamId: Number(req.params.id),
            },
            attributes: {
                include: [[Sequelize.literal('SectionIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Section,
                    as: 'SectionIdData',
                    attributes: ['Name'],
                },
            ],
        });
        responseData.dataValues.SectionIds = responseData.dataValues.SectionData.map((e) => e.SectionId);
        responseData.dataValues.OldSectionIds = responseData.dataValues.SectionData.map((e) => e.SectionId);

        // get exam board mapping data
        responseData.dataValues.BoardData = await db.ExamBoardMapping.findAll({
            where: {
                ExamId: Number(req.params.id),
            },
            attributes: {
                include: [[Sequelize.literal('BoardIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Board,
                    as: 'BoardIdData',
                    attributes: [],
                },
            ],
        });
        responseData.dataValues.BoardIds = responseData.dataValues.BoardData.map((e) => e.BoardId);
        responseData.dataValues.OldBoardIds = responseData.dataValues.BoardData.map((e) => e.BoardId);

        if (responseData.dataValues.AttachmentJson) {
            responseData.dataValues.AttachmentJson = JSON.parse(responseData.dataValues.AttachmentJson);
        }

        // get exam subject mapping data
        responseData.dataValues.ExamSubjectData = await db.ExamSubjectMapping.findAll({
            where: {
                ExamId: Number(req.params.id),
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

        auditLog.addAuditLogs(
            AuditModules.Exam,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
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

// exam bulk import
exports.BulkImportExam = async function (req, res) {
    try {
        // validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // set import data
        let dataToImport = [];
        let examStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM);
        let examDraftStatusId = examStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Draft.key).StatusId;
        let currentDate = await common.getDate();
        req.body.DataToImport.forEach((data) => {
            dataToImport.push({
                WorkFlowStatusId: examDraftStatusId,
                ExamTypeId: data.ExamTypeId,
                Name: data.Name,
                Date: data.Date,
                StartTimeInFloat: data.StartTimeInFloat,
                EndTimeInFloat: data.EndTimeInFloat,
                StartTimeInString: data.StartTimeInString,
                EndTimeInString: data.EndTimeInString,
                DurationInMinutes: data.DurationInMinutes,
                ClassId: data.ClassId,
                LocationId: data.LocationId,
                TotalMarks: data.TotalMarks,
                PassingMarks: data.PassingMarks,
                GradeSetId: data.GradeSetId,
                Instructions: data.Instructions,
                IsOnline: data.IsOnline,
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                CreatedOn: currentDate,
                CreatedBy: req.token.UserId,
            });
        });

        if (dataToImport.length == 0) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: "No data Inserted"
            })
        }

        // create bulk admin entries
        let examCreated = await db.Exam.bulkCreate(dataToImport, {
            returning: true,
        });

        // update mapping entries
        await createMappingEntries(req, examCreated, res);

        auditLog.addAuditLogs(
            AuditModules.Exam,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        res.json({
            status: HttpStatusCode.OK,
            data: con.EXAM_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let sections = req.body.DataToImport.map((ele) => ele.Sections);
        sections = [].concat.apply([], sections);
        sections = [...new Set(sections.map((ele) => ele.trim()))];
        let subjects = req.body.DataToImport.map((ele) => ele.Subjects);
        subjects = [].concat.apply([], subjects);
        subjects = [...new Set(subjects.map((ele) => ele.trim()))];
        let boards = req.body.DataToImport.map((ele) => ele.Boards);
        boards = [].concat.apply([], boards);
        boards = [...new Set(boards.map((ele) => ele.trim()))];
        let classes = req.body.DataToImport.map((ele) => ele.Class.toString().trim());
        let locations = req.body.DataToImport.map((ele) => ele.Location.toString().trim());
        let gradeSets = req.body.DataToImport.map((ele) => (ele.GradeSet ? ele.GradeSet.trim() : null)).filter((e) => e);
        let examTypes = req.body.DataToImport.map((ele) => ele.ExamType.trim());

        let dbGradeSetData = await db.GradeSet.findAll({
            where: {
                Title: {
                    $in: gradeSets,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Title'],
        });
        let dbExamTypeData = await db.ExamType.findAll({
            where: {
                Name: {
                    $in: examTypes,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        let dbSubjectData = await db.Subject.findAll({
            where: {
                Name: {
                    $in: subjects,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });
        let dbSectionData = await db.Section.findAll({
            where: {
                Name: {
                    $in: sections,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        let dbClassData = await db.Class.findAll({
            where: {
                Name: {
                    $in: classes,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        let dbLocationData = await db.Location.findAll({
            where: {
                Name: {
                    $in: locations,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        let dbBoardData = await db.Board.findAll({
            where: {
                Name: {
                    $in: boards,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });
        let dbClassSubMappingData = await db.ClassSubjectMapping.findAll({
            where: {
                ClassId: {
                    $in: dbClassData.map((ele) => ele.Id),
                },
            },
            attributes: ['SubjectId', 'ClassId'],
        });
        let dbClassSecMappingData = await db.ClassSectionMapping.findAll({
            where: {
                ClassId: {
                    $in: dbClassData.map((ele) => ele.Id),
                },
            },
        });

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            data.Name = data.Name.toString();
            let errObj = {};
            data.SectionIds = [];
            data.ExamSubjectData = [];
            errObj.srNo = data.SrNo;
            errObj.error = [];
            // validate class
            if (data.Class != '') {
                if (dbClassData.map((ele) => ele.Name.trim().toLowerCase()).includes(data.Class.toString().trim().toLowerCase()))
                    data.ClassId = dbClassData.find(
                        (ele) => ele.Name.trim().toLowerCase() == data.Class.toString().trim().toLowerCase()
                    ).Id;
                else errObj.error.push(con.ERR_CLASS_NOT_FOUND);
            }

            // validate location
            if (data.Location != '') {
                if (dbLocationData.map((ele) => ele.Name.trim().toLowerCase()).includes(data.Location.toString().trim().toLowerCase()))
                    data.LocationId = dbLocationData.find(
                        (ele) => ele.Name.trim().toLowerCase() == data.Location.toString().trim().toLowerCase()
                    ).Id;
                else errObj.error.push(con.ERR_LOCATION_NOT_FOUND);
            }

            if (data.Subjects != '') {
                if (dbSubjectData.map((ele) => ele.Name.trim().toLowerCase()).includes(data.Subjects.toString().trim().toLowerCase()))
                    data.SubjectIds = dbSubjectData.find(
                        (ele) => ele.Name.trim().toLowerCase() == data.Subjects.toString().trim().toLowerCase()
                    ).Id;
                else errObj.error.push(con.ERR_SUBJECT_NOT_FOUND);
            }
            if (data.Sections.length == 0) {
                errObj.error.push(con.ERR_SECTION_NOT_FOUND);
            }
            // if (data.Subjects.length == 0) {
            //     errObj.error.push(con.ERR_SUBJECT_NOT_FOUND);
            // }
            if (data.Boards.length == 0) {
                errObj.error.push(con.ERR_BOARD_NOT_FOUND);
            }

            // validate board
            if (data.Boards && data.Boards.length > 0) {
                data.BoardIds = [];
                data.Boards.forEach((boa) => {
                    let dbBoardObj = dbBoardData.find((dbs) => {
                        return dbs.Name.toLowerCase().trim() == boa.toLowerCase().trim();
                    });
                    if (dbBoardObj == undefined) errObj.error.push(con.ERR_INVALID_BOARD.replace('NAME', boa));
                    else {
                        data.BoardIds.push(dbBoardObj.Id);
                    }
                });
            }

            // validate grade set
            if (data.GradeSet && data.GradeSet != '') {
                if (dbGradeSetData.map((ele) => ele.Title.trim().toLowerCase()).includes(data.GradeSet.trim().toLowerCase()))
                    data.GradeSetId = dbGradeSetData.find((ele) => ele.Title.trim().toLowerCase() == data.GradeSet.trim().toLowerCase()).Id;
                else if (data.GradeSet != '') errObj.error.push(con.ERR_GRADE_SET_NOT_FOUND);
            }
            // validate exam type
            if (data.ExamType != '') {
                if (dbExamTypeData.map((ele) => ele.Name.trim().toLowerCase()).includes(data.ExamType.trim().toLowerCase()))
                    data.ExamTypeId = dbExamTypeData.find((ele) => ele.Name.trim().toLowerCase() == data.ExamType.trim().toLowerCase()).Id;
                else errObj.error.push(con.ERR_EXAM_TYPE_NOT_FOUND);
            }
            // validate sections
            if (data.Sections && data.Sections.length > 0) {
                data.SectionIds = [];
                data.Sections.forEach((sec) => {
                    let dbSecObj = dbSectionData.find((dbs) => {
                        return dbs.Name.toLowerCase().trim() == sec.toLowerCase().trim();
                    });
                    if (dbSecObj == undefined) errObj.error.push(con.ERR_INVALID_SECTION.replace('NAME', sec));
                    else if (!dbClassSecMappingData.map((ele) => ele.SectionId).includes(dbSecObj.Id))
                        errObj.error.push(con.ERR_SECTION_NOT_ASSOCIATE_WITH_CLASS.replace('SECTION', sec));
                    else {
                        data.SectionIds.push(dbSecObj.Id);
                    }
                });
            }

            // validate subjects
            if (data.Subjects && data.Subjects.length > 0) {
                data.SubjectIds = [];
                data.Subjects.forEach((sub) => {
                    let dbSubObj = dbSubjectData.find((dbs) => {
                        return dbs.Name.toLowerCase().trim() == sub.toLowerCase().trim();
                    });
                    if (dbSubObj == undefined) errObj.error.push(con.ERR_INVALID_SUBJECT.replace('NAME', sub));
                    else if (!dbClassSubMappingData.map((ele) => ele.SubjectId).includes(dbSubObj.Id))
                        errObj.error.push(con.ERR_SUBJECT_NOT_ASSOCIATE_WITH_CLASS.replace('SUBJECT', sub));
                    else {
                        data.SubjectIds.push(dbSubObj.Id);
                    }
                });
            }

            // push error object to final error array
            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
async function createMappingEntries(req, examCreated, res) {
    try {
        let examSectionMappingDataToImport = [];
        req.body.DataToImport.forEach((data, index) => {
            data.SectionIds.forEach((ele) => {
                examSectionMappingDataToImport.push({
                    SectionId: ele,
                    ExamId: examCreated[index].dataValues.Id,
                });
            });
        });
        await db.ExamSectionMapping.bulkCreate(examSectionMappingDataToImport);

        let examSubjectMappingDataToImport = [];
        req.body.DataToImport.forEach((data, index) => {
            data.SubjectIds.forEach((ele) => {
                examSubjectMappingDataToImport.push({
                    SubjectId: ele,
                    ExamId: examCreated[index].dataValues.Id,
                    TotalMarks: data.TotalMarks ? data.TotalMarks / data.SubjectIds.length : null,
                    PassingMarks: data.PassingMarks ? data.PassingMarks / data.SubjectIds.length : null,
                });
            });
        });
        await db.ExamSubjectMapping.bulkCreate(examSubjectMappingDataToImport);

        let examBoardMappingDataToImport = [];
        req.body.DataToImport.forEach((data, index) => {
            data.BoardIds.forEach((ele) => {
                examBoardMappingDataToImport.push({
                    BoardId: ele,
                    ExamId: examCreated[index].dataValues.Id,
                });
            });
        });

        await db.ExamBoardMapping.bulkCreate(examBoardMappingDataToImport);

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// Check Eligibility Of Student For Exam
exports.CheckStudentEligibilityForExam = async function (req, res) {
    try {
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
        }
        // check exam details
        let dbExam = await db.Exam.findOne({
            where: {
                $and: [
                    { ClassId: Number(req.token.ClassId) },
                    { Id: Number(req.params.examId) },
                    { Date: await common.getFromFormat(new Date(), 'mm/dd/yyyy') },
                    { AcademicYearId: parseInt(req.token.AcademicYearId) },
                    { BranchId: parseInt(req.token.BranchId) },
                    { IsDeleted: false },
                ],
            },
        });

        // if exam not found
        if (!dbExam)
            return res.json({
                data: con.ERR_EXAM_NOT_AVAILABLE,
                status: HttpStatusCode.CONFLICT,
            });

        // if exam over
        if (dbExam.EndTimeInFloat < parseFloat(await common.getFromFormat(new Date(), 'hh.ii'))) {
            return res.json({
                data: con.ERR_EXAM_TIME_CONFLICT,
                status: HttpStatusCode.CONFLICT,
            });
        }

        // check if question paper exist or not
        let dbQuestions = await db.ExamQuestion.findOne({
            where: {
                ExamId: Number(req.params.examId),
                IsDeleted: false,
            },
        });
        if (!dbQuestions)
            return res.json({
                data: con.ERR_EXAM_HAS_NO_QUESTION,
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
            });

        // check if exam already given or not
        let examMarkWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM_MARK);
        let dbMarks = await db.ExamMark.findOne({
            where: {
                ExamId: Number(req.params.examId),
                StudentYearMappingId: req.token.StudentAcademicYearMappingId,
                WorkFlowStatusId: examMarkWorkFlowStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_ATTEMPTED).StatusId,
            },
        });
        if (dbMarks)
            return res.json({
                data: con.ERR_EXAM_ALREADY_GIVEN,
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
            });

        let dbAnswers = await db.ExamStudentAnswer.findOne({
            where: {
                ExamId: Number(req.params.examId),
                StudentYearMappingId: req.token.StudentAcademicYearMappingId,
            },
        });

        if (dbAnswers)
            return res.json({
                data: con.ERR_EXAM_ALREADY_GIVEN,
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
            });

        return res.json({
            data: con.EXAM_STUDENT_ELIGIBLE,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get exam name drop-down for insert mark
exports.GetAllExamNamesByFilter = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = [];
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };

        // apply filters
        if (req.body.ExamTypeId) {
            matchCond.ExamTypeId = req.body.ExamTypeId;
        }
        if (req.body.ClassId) {
            matchCond.ClassId = req.body.ClassId;
        }
        if (req.body.LocationId) {
            matchCond.LocationId = req.body.LocationId;
        }

        let examWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM);
        let examLiveStatusId = examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Live.key).StatusId;
        let examDraftStatusId = examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Draft.key).StatusId;
        matchCond.WorkFlowStatusId = examLiveStatusId;

        if (req.body.IsDraftExam) {
            matchCond.WorkFlowStatusId = {
                $in: [examLiveStatusId, examDraftStatusId],
            };
        }

        // get exams
        responseData = await db.Exam.findAll({
            where: matchCond,
            attributes: ['Id', 'Name'],
        });

        if (req.body.SectionId) req.body.SectionIds = [req.body.SectionId];
        if (req.body.SubjectId) req.body.SubjectIds = [req.body.SubjectId];
        if (req.body.BoardId) req.body.BoardIds = [req.body.BoardId];

        // get exam section mapping data
        if (req.body.SectionIds && req.body.SectionIds.length > 0) {
            let dbExamSectionMapping = await db.ExamSectionMapping.findAll({
                where: {
                    ExamId: { $in: responseData.map((e) => e.dataValues.Id) },
                    SectionId: { $in: req.body.SectionIds },
                },
            });

            // apply sections filter
            let sectionExamResponseData = [];
            responseData.forEach((data) => {
                if (dbExamSectionMapping.find((e) => e.dataValues.ExamId == data.dataValues.Id)) {
                    sectionExamResponseData.push(data);
                }
            });
            responseData = sectionExamResponseData;
        }

        // get exam board mapping data
        if (req.body.BoardIds && req.body.BoardIds.length > 0) {
            let dbExamBoardMapping = await db.ExamBoardMapping.findAll({
                where: {
                    ExamId: { $in: responseData.map((e) => e.dataValues.Id) },
                    BoardId: { $in: req.body.BoardIds },
                },
            });

            // apply boards filter
            let boardExamResponseData = [];
            responseData.forEach((data) => {
                if (dbExamBoardMapping.find((e) => e.dataValues.ExamId == data.dataValues.Id)) {
                    boardExamResponseData.push(data);
                }
            });
            responseData = boardExamResponseData;
        }

        // get exam subject mapping data
        let examSubjCond = {
            ExamId: { $in: responseData.map((e) => e.dataValues.Id) },
        };
        if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
            examSubjCond.SubjectId = { $in: req.body.SubjectIds };
        }
        if (req.body.TotalMarks) {
            examSubjCond.TotalMarks = req.body.TotalMarks;
        }
        let dbExamSubjectMapping = await db.ExamSubjectMapping.findAll({
            where: examSubjCond,
        });

        // apply subjects filter
        let subjectExamResponseData = [];
        responseData.forEach((data) => {
            if (dbExamSubjectMapping.find((e) => e.dataValues.ExamId == data.dataValues.Id)) {
                subjectExamResponseData.push(data);
            }
        });
        responseData = subjectExamResponseData;

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelExam = async function (req, res) {
    try {
        let dbExam = await db.Exam.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('GradeSetIdData.Title'), 'GradeSetName'],
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('ExamTypeIdData.Name'), 'ExamTypeName'],
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatusName'],
                    [Sequelize.literal('LocationIdData.Name'), 'LocationName'],
                ],
            },
            include: [
                {
                    as: 'ClassIdData',
                    model: db.Class,
                    attributes: [],
                },
                {
                    as: 'LocationIdData',
                    model: db.Location,
                    attributes: [],
                },
                {
                    as: 'ExamTypeIdData',
                    model: db.ExamType,
                    attributes: [],
                },
                {
                    as: 'WorkFlowStatusIdData',
                    model: db.WorkFlowStatus,
                    attributes: [],
                },
                {
                    as: 'GradeSetIdData',
                    model: db.GradeSet,
                    attributes: [],
                },
            ],
        });

        // get exam section mapping data
        let examSections = await db.ExamSectionMapping.findAll({
            where: {
                ExamId: { $in: dbExam.map((e) => e.Id) },
            },
            attributes: {
                include: [[Sequelize.literal('SectionIdData.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    as: 'SectionIdData',
                    attributes: [],
                },
            ],
        });

        // get exam Board mapping data
        let examBoards = await db.ExamBoardMapping.findAll({
            where: {
                ExamId: { $in: dbExam.map((e) => e.Id) },
            },
            attributes: {
                include: [[Sequelize.literal('BoardIdData.Name'), 'BoardName']],
            },
            include: [
                {
                    model: db.Board,
                    as: 'BoardIdData',
                    attributes: [],
                },
            ],
        });

        // get exam subject mapping data
        let examSubjects = await db.ExamSubjectMapping.findAll({
            where: {
                ExamId: { $in: dbExam.map((e) => e.Id) },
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

        // set section and subjects in exams
        dbExam.forEach((data) => {
            // add subject data
            data.dataValues.SubjectNames = [
                ...new Set(
                    examSubjects.filter((e) => e.ExamId == data.Id).map((e) => e.dataValues.SubjectName + ' : ' + e.dataValues.TotalMarks)
                ),
            ].join(', ');
            // add section data
            data.dataValues.SectionNames = [
                ...new Set(examSections.filter((e) => e.ExamId == data.Id).map((e) => e.dataValues.SectionName)),
            ].join(', ');
            // add board data
            data.dataValues.BoardNames = [
                ...new Set(examBoards.filter((e) => e.ExamId == data.Id).map((e) => e.dataValues.BoardName)),
            ].join(', ');
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Students'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            // { header: "Sr No", key: "SrNo" },
            { header: 'Name', key: 'Name' },
            { header: 'Exam Type', key: 'ExamTypeName' },
            { header: 'Date', key: 'Date' },
            { header: 'Start Time', key: 'StartTimeInString' },
            { header: 'End Time', key: 'EndTimeInString' },
            { header: 'Location', key: 'LocationName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Board(s)', key: 'BoardNames' },
            { header: 'Section(s)', key: 'SectionNames' },
            { header: 'Subject : Total Marks', key: 'SubjectNames' },
            { header: 'Total Marks', key: 'TotalMarks' },
            { header: 'Passing Marks', key: 'PassingMarks' },
            { header: 'Grade Set', key: 'GradeSetName' },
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
        await dbExam.forEach(async (data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                Name: data.dataValues.Name,
                ExamTypeName: data.dataValues.ExamTypeName,
                Date: data.dataValues.Date,
                StartTimeInString: data.dataValues.StartTimeInString,
                EndTimeInString: data.dataValues.EndTimeInString,
                LocationName: data.dataValues.LocationName,
                BoardNames: data.dataValues.BoardNames,
                ClassName: data.dataValues.ClassName,
                SectionNames: data.dataValues.SectionNames,
                SubjectNames: data.dataValues.SubjectNames,
                TotalMarks: data.dataValues.TotalMarks,
                PassingMarks: data.dataValues.PassingMarks,
                GradeSetName: data.dataValues.GradeSetName,
            });
        });
        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_hh:ii');
        let fileName = 'Exam_Exported_On' + currentDate + '.xlsx';
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + fileName);

        auditLog.addAuditLogs(
            AuditModules.Exam,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
