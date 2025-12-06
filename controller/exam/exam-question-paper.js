var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
var con = require('../../constant');
var common = require('../../utilities/common-function.js');
const Sequelize = require('sequelize');
const { isNull } = require('lodash');
const enums = require('../../enum');
const validator = require('../../utilities/validate-data');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

// req data validation modal
const manageQuestionModal = {
    ExamId: 'required',
    Question: 'required',
    QuestionNo: 'required',
    Type: 'required',
    Weightage: 'required',
    SubjectId: 'required'
};

//manage Question
exports.ManageQuestion = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, manageQuestionModal);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check if exam started
        let examWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM);
        let examCancelledStatusId = examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Cancelled.key).StatusId;
        let examDraftStatusId = examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Draft.key).StatusId;

        let dbExam = await db.Exam.findOne({
            where: {
                Id: req.body.ExamId,
            },
        });

        // check if exam started and Live
        let examStartDateTime = new Date(dbExam.Date);
        examStartDateTime.setHours(Number(dbExam.StartTimeInString.split(':')[0]), Number(dbExam.StartTimeInString.split(':')[1]), 0);
        if (examStartDateTime > new Date() && examDraftStatusId != dbExam.WorkFlowStatusId) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: con.ERR_EXAM_STARTED,
            });
        }
        // check if exam cancelled
        else if (dbExam.WorkFlowStatusId == examCancelledStatusId)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: con.ERR_EXAM_CANCELLED,
            });

        let dbExamSubjectMapping = await db.ExamSubjectMapping.findOne({
            where: {
                ExamId: req.body.ExamId,
                SubjectId: req.body.SubjectId,
            },
        });

        // validate total marks
        let matchCond = { ExamId: req.body.ExamId, IsDeleted: false, SubjectId: req.body.SubjectId };
        if (req.body.Id) matchCond.Id = { $ne: req.body.Id };
        let dbQuestions = await db.ExamQuestion.findAll({
            where: matchCond,
        });
        let totalMarks = req.body.Weightage;
        if (dbQuestions) totalMarks += dbQuestions.reduce((sum, q) => sum + q.Weightage, 0);

        if (!req.body.IsDeleted) {
            // if (dbExam.TotalMarks < totalMarks)
            //     return res.json({
            //         status: HttpStatusCode.CONFLICT,
            //         data: con.ERR_TOTAL_MARK_LIMIT_EXCEED,
            //     });

            if (totalMarks > dbExamSubjectMapping.TotalMarks) {
                const usedMarks = totalMarks - req.body.Weightage;
                const allowedMarks = dbExamSubjectMapping.TotalMarks;
                const remainingMarks = allowedMarks - usedMarks;

                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    data: `Total weightage for this subject is: ${allowedMarks}. Already used: ${usedMarks}. Remaining: ${remainingMarks}.`,
                });
            }
        }
        // create object
        let objToManage = new Object({
            ExamId: req.body.ExamId,
            Question: req.body.Question,
            Answer: JSON.stringify(req.body.Answer),
            OptionCount: req.body.OptionCount,
            Options: JSON.stringify(req.body.Options),
            QuestionNo: req.body.QuestionNo,
            Type: req.body.Type,
            Weightage: req.body.Weightage,
            SubjectId: req.body.SubjectId,
        });
        let auditAction = '';
        // if edit
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.ExamQuestion.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        }
        // on create
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = 0;

            await db.ExamQuestion.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.ExamQuestion,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Question
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: req.body.Id ? con.QUESTION_UPDATED : con.QUESTION_CREATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Questions Import
exports.ImportQuestions = async function (req, res) {
    try {
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: errResponseData,
            });
        }

        // const reducer = (accumulator, currentValue) => accumulator + currentValue;
        // let weightageTotal = req.body.map((ele) => ele.Weightage).reduce(reducer);
        // let dbExamTotalConflict = await db.Exam.findOne({
        //     where: {
        //         TotalMarks: {
        //             $lt: weightageTotal,
        //         },
        //         Id: req.body[0].ExamId,
        //     },
        // });
        // if (dbExamTotalConflict)
        //     return res.status(HttpStatusCode.CONFLICT).json({
        //         status: HttpStatusCode.CONFLICT,
        //         data: con.ERR_QUESTION_PAPER_WEIGHTAGE_CONFLICT + dbExamTotalConflict.TotalMarks.toString(),
        //     });

        let currentDateTime = moment().format();
        req.body.forEach((data) => {
            if (data.QuestionType.toLowerCase() == 'descriptive') {
                data.Type = enums.QuestionType.Descriptive.key;
                data.Answer = data.Answers;
            } else {
                const copyObject = Object.assign({}, data);
                data.Options = [];
                data.OptionCount = 0;
                data.Answers = data.Answers.split(',');
                data.Answers = data.Answers.map((ele) => ele.toLowerCase().replace(/ /g, ''));

                for (const property in copyObject) {
                    if (property.includes('Option') && !property.includes('OptionList') && !isNull(data[property])) {
                        data.OptionCount += 1;
                        let isAnswer = false;
                        if (data.Answers.includes(property.toLowerCase())) {
                            isAnswer = true;
                        }
                        data.Options.push({
                            id: Number(property.replace('Option', '')) - 1,
                            option: data[property],
                            isCorrect: isAnswer,
                        });
                    }
                }
                if (data.QuestionType.toLowerCase() == 'mcq') data.Type = enums.QuestionType.MCQ.key;
                else if (data.QuestionType.toLowerCase() == 'multi-mcq') data.Type = enums.QuestionType.MultipleAnswer.key;
            }

            data.CreatedBy = req.token.UserId;
            data.UpdatedBy = req.token.UserId;
            data.CreatedOn = currentDateTime;
            data.UpdatedOn = currentDateTime;
        });

        let questionsToImport = req.body.map(
            (ele) =>
                new Object({
                    ExamId: ele.ExamId,
                    QuestionNo: ele.QuestionNo.toString(),
                    Question: ele.Question,
                    Type: ele.Type,
                    OptionCount: ele.OptionCount,
                    Options: ele.Options ? JSON.stringify(ele.Options) : '[]',
                    Answer: ele.Answer,
                    Weightage: ele.Weightage,
                    SubjectId: ele.SubjectId,
                    CreatedBy: req.token.UserId,
                    UpdatedBy: req.token.UserId,
                    CreatedOn: ele.CreatedOn,
                    UpdatedOn: ele.UpdatedOn,
                    IsDeleted: false,
                })
        );

        await db.ExamQuestion.bulkCreate(questionsToImport);
        auditLog.addAuditLogs(
            AuditModules.ExamQuestion,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            questionsToImport
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.QUESTIONS_IMPORTED_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function validateData(req, res) {
    try {
        let errResponseData = [];
        let errObj = {};
        const reducer = (accumulator, currentValue) => accumulator + currentValue;
        // Validate total weightage exceeds exam total
        let weightageTotal = req.body.map((ele) => ele.Weightage).reduce(reducer);
        let dbExamTotalConflict = await db.Exam.findOne({
            where: {
                TotalMarks: {
                    $lt: weightageTotal,
                },
                Id: req.body[0].ExamId,
            },
        });
        dbExamTotalConflict = JSON.parse(JSON.stringify(dbExamTotalConflict));

        if (dbExamTotalConflict) {
            errObj = {
                error: [
                    con.ERR_QUESTION_PAPER_WEIGHTAGE_CONFLICT + dbExamTotalConflict.TotalMarks.toString(),
                ],
            };
            errResponseData.push(errObj);
        }

        // Extract subject names from input
        const subjectNames = [
            ...new Set(
                req.body.map((q) => (Array.isArray(q.Subject) ? q.Subject[0]?.toString().trim().toLowerCase() : '')).filter(Boolean)
            ),
        ];

        // Get valid subjects from DB
        const dbSubjects = await db.Subject.findAll({
            where: {
                Name: { $in: subjectNames },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false
            },
            attributes: ['Id', 'Name'],
            raw: true
        });

        const subjectMap = Object.fromEntries(
            dbSubjects.map(s => [s.Name.trim().toLowerCase(), s.Id])
        );

        const examId = req.body[0].ExamId;

        const examSubjectMappings = await db.ExamSubjectMapping.findAll({
            where: {
                ExamId: examId
            },
            raw: true
        });

        const subjectAllowedMarksMap = Object.fromEntries(
            examSubjectMappings.map(s => [s.SubjectId, s.TotalMarks])
        );

        const allowedSubjectIds = new Set(Object.keys(subjectAllowedMarksMap).map(Number));

        const existingQuestions = await db.ExamQuestion.findAll({
            where: {
                ExamId: examId,
                IsDeleted: false
            },
            raw: true
        });

        const existingWeightageMap = {};
        for (const q of existingQuestions) {
            if (!existingWeightageMap[q.SubjectId]) existingWeightageMap[q.SubjectId] = 0;
            existingWeightageMap[q.SubjectId] += q.Weightage;
        }

        const bulkImportWeightageMap = {};

        for (const q of req.body) {
            const errObj = { srNo: q.SrNo, error: [] };

            const subjectName = Array.isArray(q.Subject) && q.Subject.length > 0 ? q.Subject[0] : '';
            const subjectKey = subjectName.toString().trim().toLowerCase();

            if (!subjectKey) {
                errObj.error.push(con.ERR_SUBJECT_NOT_FOUND);
            } else if (!subjectMap[subjectKey]) {
                errObj.error.push(con.ERR_INVALID_SUBJECT.replace('NAME', subjectName));
            } else {
                const subjectId = subjectMap[subjectKey];
                q.SubjectId = subjectId;

                // Check if subject is allowed in this exam
                if (!allowedSubjectIds.has(subjectId)) {
                    errObj.error.push(`Subject '${subjectName}' is not assigned to this exam.`);
                } else {
                    const allowed = subjectAllowedMarksMap[subjectId];
                    const used = existingWeightageMap[subjectId] || 0;
                    const current = bulkImportWeightageMap[subjectId] || 0;
                    const newTotal = used + current + q.Weightage;

                    if (newTotal > allowed) {
                        const remaining = allowed - used;
                        errObj.error.push(
                            `Total weightage for subject '${subjectName}' is: ${allowed}. Already used: ${used}. Remaining for bulk: ${remaining < 0 ? 0 : remaining}.`
                        );
                    }

                    // Update accumulation
                    bulkImportWeightageMap[subjectId] = current + q.Weightage;
                }
            }

            if (errObj.error.length > 0) {
                errResponseData.push(errObj);
            }
        }
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// Get Questions by Exam
exports.GetAllQuestionByExamId = async function (req, res) {
    try {
        let responseData = {};
        // get questions
        let dbQuestions = await db.ExamQuestion.findAll({
            where: {
                ExamId: parseInt(req.params.examId),
                IsDeleted: false,
            },
        });
        if (!dbQuestions) dbQuestions = [];

        // get exam details
        let dbExamDetail = await db.Exam.findOne({
            where: {
                Id: Number(req.params.examId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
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
                    as: 'ExamSubjectMappings',
                    model: db.ExamSubjectMapping,
                    attributes: ['SubjectId'],
                    include: {
                        as: 'Subject',
                        model: db.Subject,
                        attributes: ['Name'],
                    },
                },
            ],
        });

        //get exam subjectName mapping
        dbExamDetail.dataValues.SubjectName = dbExamDetail.ExamSubjectMappings
            ? dbExamDetail.ExamSubjectMappings.map((s) => s?.Subject?.Name).join(', ')
            : '';

        // get exam section mapping data
        dbExamDetail.dataValues.SectionData = await db.ExamSectionMapping.findAll({
            where: {
                ExamId: Number(req.params.examId),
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
        dbExamDetail.dataValues.SectionIds = dbExamDetail.dataValues.SectionData.map((e) => e.Id);

        await dbQuestions.forEach(async (element) => {
            if (!isNull(element.Options)) {
                element.dataValues.Options = JSON.parse(element.Options);
                element.dataValues.Answer = (await common.isJSON(element.Answer)) ? JSON.parse(element.Answer) : element.Answer;
            }
        });
        responseData.Questions = dbQuestions;
        responseData.ExamDetail = dbExamDetail;
        auditLog.addAuditLogs(
            AuditModules.ExamQuestion,
            enums.AuditAction.Visited.key,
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

// Get Only Questions At the time of Give Exam
exports.GetQuestionPaperForStudent = async function (req, res) {
    try {
        let responseData = {};
        // get exam details
        responseData.ExamDetail = await db.Exam.findOne({
            where: {
                $and: [
                    { Id: Number(req.params.examId) },
                    { Date: await common.getFromFormat(new Date(), 'mm/dd/yyyy') },
                    { IsDeleted: false },
                    { ClassId: Number(req.token.ClassId) },
                    { LocationId: Number(req.token.LocationId) },
                    { AcademicYearId: parseInt(req.token.AcademicYearId) },
                    { BranchId: parseInt(req.token.BranchId) },
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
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
                {
                    model: db.Location,
                    attributes: ['Id'],
                },
                {
                    as: 'WorkFlowStatusIdData',
                    model: db.WorkFlowStatus,
                    attributes: [],
                    required: true,
                    where: {
                        Name: enums.ExamStatus.Live.key,
                    },
                },
            ],
        });

        if (!responseData) {
            return res.json({
                data: con.ERR_EXAM_NOT_FOUND,
                status: HttpStatusCode.BAD_REQUEST,
            });
        }

        // get exam section mapping data
        responseData.ExamDetail.dataValues.SectionData = await db.ExamSectionMapping.findAll({
            where: {
                ExamId: Number(req.params.examId),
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
        responseData.ExamDetail.dataValues.SectionIds = responseData.ExamDetail.dataValues.SectionData.map((e) => e.SectionId);
        // error if exam is not for current student
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            req.token.SectionIds = await common.getStudentSectionIds(req.token.StudentAcademicYearMappingId);
        }

        if (!responseData.ExamDetail || !responseData.ExamDetail.dataValues.SectionIds.find((e) => req.token.SectionIds.includes))
            return res.json({
                data: con.ERR_EXAM_STUDENT_CONFLICT,
                status: HttpStatusCode.CONFLICT,
            });

        // verify date-time - if exam is over or not
        var examEndDateTime = new Date(responseData.ExamDetail.Date);
        examEndDateTime.setHours(
            Number(responseData.ExamDetail.EndTimeInString.split(':')[0]),
            Number(responseData.ExamDetail.EndTimeInString.split(':')[1]),
            0
        );
        if (examEndDateTime < new Date())
            return res.json({
                data: con.ERR_EXAM_TIME_CONFLICT,
                status: HttpStatusCode.CONFLICT,
            });
        responseData.ExamDetail.dataValues.TimeLeft = moment
            .utc(moment(examEndDateTime, 'DD/MM/YYYY HH:mm:ss').diff(moment(new Date(), 'DD/MM/YYYY HH:mm:ss')))
            .format('HH:mm:ss');
        let a = responseData.ExamDetail.dataValues.TimeLeft.split(':');
        responseData.ExamDetail.dataValues.SecondsLeft = +a[0] * 60 * 60 + +a[1] * 60 + +a[2];

        // get question paper
        responseData.QuestionList = await db.ExamQuestion.findAll({
            where: {
                IsDeleted: false,
                ExamId: Number(req.params.examId),
            },
        });
        if (responseData.QuestionList.length == 0)
            return res.json({
                data: con.ERR_QUESTION_PAPER_NOT_FOUND,
                status: HttpStatusCode.CONFLICT,
            });
        // remove answer
        responseData.QuestionList.forEach((data) => {
            delete data.dataValues.Answer;
            data.dataValues.Options = JSON.parse(data.dataValues.Options);
            data.dataValues.Options.forEach((element) => {
                element.isCorrect = false;
            });
        });

        auditLog.addAuditLogs(
            AuditModules.ExamQuestionPaper,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Submit Exam Paper
exports.SubmitExamPaper = async function (req, res) {
    try {
        // get exam details
        let dbExam = await db.Exam.findOne({
            where: {
                Id: req.body[0].ExamId,
            },
        });

        // Check if exam is canceled
        if (dbExam.WorkFlowStatusId == 9) {
            return res.json({
                data: con.ERR_EXAM_CANCELLED,
                status: HttpStatusCode.BAD_REQUEST,
            });
        }

        // get question paper
        let dbQuestions = await db.ExamQuestion.findAll({
            where: {
                ExamId: req.body[0].ExamId,
                IsDeleted: false,
            },
        });

        // restrict to submit exam if time is over
        let examEndDateTime = new Date(dbExam.Date);
        examEndDateTime.setHours(Number(dbExam.EndTimeInString.split(':')[0]), Number(dbExam.EndTimeInString.split(':')[1]), 0);
        let currentDateTime = new Date();
        currentDateTime.setSeconds(currentDateTime.getSeconds() + 60);
        if (examEndDateTime < currentDateTime)
            return res.json({
                data: con.ERR_EXAM_SUBMIT_RESTRICT,
                status: HttpStatusCode.CONFLICT,
            });

        // check MCQ questions and count achieved marks
        let currentDate = moment().format();
        let isAllMcq = true;
        let achievedMarks = 0;
        req.body.forEach((element) => {
            element.QuestionId = element.Id;
            let dbQuestion = dbQuestions.find((ele) => ele.Id == element.Id);
            let dbOptions = JSON.parse(dbQuestion.Options);
            if (element.Type == enums.QuestionType.MCQ.key) {
                if (element.Answer && dbOptions.find((ele) => ele.id == element.Answer[0]).isCorrect) {
                    element.IsCorrect = true;
                    achievedMarks += dbQuestion.Weightage;
                    element.AchievedMarks = dbQuestion.Weightage;
                } else {
                    element.AchievedMarks = 0;
                    element.IsCorrect = false;
                }
            } else if (element.Type == enums.QuestionType.MultipleAnswer.key) {
                element.IsCorrect = true;
                dbOptions.forEach((ele) => {
                    if (ele.isCorrect && !element.Answer.includes(ele.id)) element.IsCorrect = false;
                });
                if (element.IsCorrect) {
                    achievedMarks += dbQuestion.Weightage;
                    element.AchievedMarks = dbQuestion.Weightage;
                }
            }
            if (element.Type != enums.QuestionType.Descriptive.key) element.Answer = JSON.stringify(element.Answer);
            else isAllMcq = false;
            element.IsCorrect = null;
            element.StudentYearMappingId = req.token.StudentAcademicYearMappingId;
            element.CreatedOn = currentDate;
            element.CreatedBy = req.token.UserId;
            delete element.Id;
        });
        if (!isAllMcq) achievedMarks = null;

        // add entry in Student Answer
        await db.ExamStudentAnswer.bulkCreate(req.body);
        // update student's achieved marks
        await db.ExamMark.update(
            {
                AchievedMarks: achievedMarks,
                UpdatedOn: currentDate,
                UpdatedBy: Number(req.token.UserId),
            },
            {
                where: {
                    ExamId: req.body[0].ExamId,
                    StudentYearMappingId: req.token.StudentAcademicYearMappingId,
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.ExamQuestionPaper,
            enums.AuditAction.Submitted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            data: con.EXAM_SUBMITTED_SUCCESS,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
