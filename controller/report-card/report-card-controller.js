const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const config = require('../../config.json');
var _ = require('lodash');
const handlebars = require('handlebars');
const fs = require('fs');
const zip = require('adm-zip');
var path = require('path');
var mime = require('mime');
const puppeteer = require('puppeteer');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const awsS3 = require('../../utilities/aws-s3');

const reportCardConfigStep1Model = {
    Title: 'required',
    LocationId: 'required',
    BoardId: 'required',
    ClassId: 'required',
    SectionIds: 'required',
    InternalCount: 'required',
    DeclarationDate: 'required',
    ReopenDate: 'required',
    ShowGradeAndMarks: 'required',
    ShowAllExam: 'required',
};

const reportCardConfigStep2Model = {
    ReportCardConfigId: 'required',
    ExamType: 'required',
    CustomColumnName: 'required',
    ExamData: 'required',
};

const reportCardConfigStep3Model = {
    ReportCardConfigExamTypeIds: 'required',
    CalculationType: 'required',
    Percentage: 'required',
};

// STEP-1 :- create, update - Report Card Config
exports.ManageReportCardConfigStep1 = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, reportCardConfigStep1Model);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, con.TABLE_ReportCardConfig, ['Title']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: con.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Title: req.body.Title ? req.body.Title.trim() : "",
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            ClassId: req.body.ClassId,
            InternalCount: req.body.InternalCount,
            IsPracticalOfInternal: req.body.IsPracticalOfInternal,
            IsHalfYearly: req.body.IsHalfYearly,
            IsPracticalOfHalfYearly: req.body.IsPracticalOfHalfYearly,
            IsYearlyExam: req.body.IsYearlyExam,
            IsPracticalOfYearly: req.body.IsPracticalOfYearly,
            DeclarationDate: req.body.DeclarationDate,
            ReopenDate: req.body.ReopenDate,
            ShowGradeAndMarks: req.body.ShowGradeAndMarks,
            ShowAllExam: req.body.ShowAllExam,
            ShowPercentage: req.body.ShowPercentage,
            ShowRank: req.body.ShowRank,
            ShowDivision: req.body.ShowDivision,
            ShowDistinction: req.body.ShowDistinction,
            BackgroundURL: req.body.BackgroundURL,
            ShowSystemHeaderFooter: req.body.ShowSystemHeaderFooter,
            GradeSetId: req.body.GradeSetId
        });
        let dbReportCardConfig;
        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.ReportCardConfig.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.REPORT_CARD_CONFIG_DELETED : con.REPORT_CARD_CONFIG_UPDATED;
        }

        // it will create new record
        else {
            objToManage.BranchId = Number(req.token.BranchId);
            objToManage.AcademicYearId = Number(req.token.AcademicYearId);
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            dbReportCardConfig = await db.ReportCardConfig.create(objToManage);
            req.body.ReportCardConfigId = dbReportCardConfig.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = con.REPORT_CARD_CONFIG_CREATED;
        }

        await updateMappingEntriesForStep1(req, res);

        auditLog.addAuditLogs(
            AuditModules.ReportCardConfig,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: dbReportCardConfig,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function updateMappingEntriesForStep1(req, res) {
    try {
        req.body.OldSectionIds = req.body.OldSectionIds || [];
        // if edit Fees
        if (req.body.Id) {
            await db.ReportCardConfigSection.destroy({
                where: {
                    SectionId: { $in: req.body.OldSectionIds.filter((e) => !req.body.SectionIds.includes(e)) },
                    ReportCardConfigId: req.body.Id,
                },
            });
        }

        // create class mapping entries
        // if (!req.body.OldSectionIds) req.body.OldSectionIds = [];
           let classesToCreate = req.body.SectionIds.filter((e) => !req.body.OldSectionIds.includes(e)).map(
            (e) =>
                new Object({
                    ReportCardConfigId: req.body.Id ?? req.body.ReportCardConfigId,
                    SectionId: e,
                })
        );
        if (classesToCreate.length > 0) await db.ReportCardConfigSection.bulkCreate(classesToCreate);

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// STEP-1 :- get by id
exports.GetReportCardConfigStep1ById = async function (req, res) {
    try {
        // get  report card config data
        let responseData = await db.ReportCardConfig.findOne({
            where: {
                IsDeleted: false,
                Id: Number(req.params.id),
            },
        });

        // get report card config section data
        let dbReportCardConfigSection = await db.ReportCardConfigSection.findAll({
            where: {
                ReportCardConfigId: responseData.dataValues.Id,
            },
        });
        responseData.dataValues.OldSectionIds = dbReportCardConfigSection.map((e) => e.SectionId);
        responseData.dataValues.SectionIds = dbReportCardConfigSection.map((e) => e.SectionId);
        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all report card config for listing
exports.GetAllReportCardConfig = async function (req, res) {
    try {
        let responseData = await db.ReportCardConfig.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['Id', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.ReportCardConfig,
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

// STEP-2 :- create, update - Report Card Config
exports.ManageReportCardConfigStep2 = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, reportCardConfigStep2Model);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            ReportCardConfigId: req.body.ReportCardConfigId,
            ExamType: req.body.ExamType,
            ExamNo: req.body.ExamNo,
            CustomColumnName: req.body.CustomColumnName,
        });

        // it will update existing record
        let resMes, auditAction, resData;
        if (req.body.Id) {
            await db.ReportCardConfigExamType.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.REPORT_CARD_CONFIG_DELETED : con.REPORT_CARD_CONFIG_UPDATED;
        }

        // it will create new record
        else {
            resData = await db.ReportCardConfigExamType.create(objToManage);
            req.body.ReportCardConfigExamTypeId = resData.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = con.REPORT_CARD_CONFIG_CREATED;
        }

        let dataAdded = await updateMappingEntriesForStep2(req, res);
        if (resData) resData.dataValues.ExamData = dataAdded;

        auditLog.addAuditLogs(
            AuditModules.ReportCardConfig,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: resData,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function updateMappingEntriesForStep2(req, res) {
    try {
        // if edit Fees
        if (req.body.Id) {
            await db.ReportCardConfigExam.destroy({
                where: {
                    ReportCardConfigExamTypeId: req.body.Id,
                },
            });
        }

        // create class mapping entries
        let classesToCreate = req.body.ExamData.map(
            (data) =>
                new Object({
                    ReportCardConfigExamTypeId: req.body.Id ?? req.body.ReportCardConfigExamTypeId,
                    SubjectId: data.SubjectId,
                    ExamId: data.ExamId,
                    TotalMarks: data.TotalMarks,
                    PracticalExamId: data.PracticalExamId,
                    PracticalTotalMarks: data.PracticalTotalMarks,
                    IsPractical: data.IsPractical,
                })
        );
        let dataAdded;
        if (classesToCreate.length > 0) {
            dataAdded = await db.ReportCardConfigExam.bulkCreate(classesToCreate, {
                returning: true,
            });
        }

        return dataAdded;
    } catch (error) {
        common.throwException(error, res);
    }
}

// STEP-2 :- get by id
exports.GetReportCardConfigStep2ById = async function (req, res) {
    try {
        // get  report card config data
        let responseData = await db.ReportCardConfigExamType.findOne({
            where: {
                ReportCardConfigId: req.body.ReportCardConfigId,
                ExamType: req.body.ExamType,
                ExamNo: req.body.ExamNo,
            },
        });

        if (!responseData)
            return res.json({
                data: null,
            });

        // get report card config section data
        responseData.dataValues.ExamData = await db.ReportCardConfigExam.findAll({
            where: {
                ReportCardConfigExamTypeId: responseData.Id,
                // IsPractical: req.body.IsPractical
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'Name']],
            },
        });

        if (responseData.dataValues.ExamData.length == 0)
            return res.json({
                data: null,
            });

        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllReportCardConfigExamTypes = async function (req, res) {
    try {
        // get  report card config data
        let responseData = await db.ReportCardConfigExamType.findAll({
            where: {
                ReportCardConfigId: Number(req.params.reportConfigId),
            },
        });

        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// STEP-3 :- create, update - Report Card Config
exports.ManageReportCardConfigStep3 = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, reportCardConfigStep3Model);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let responseData;
        let objToManage = new Object({
            ReportCardConfigId: req.body.ReportCardConfigId,
            ReportCardConfigExamTypeIds: JSON.stringify(req.body.ReportCardConfigExamTypeIds),
            CalculationType: req.body.CalculationType,
            Percentage: req.body.Percentage,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            await db.ReportCardConfigExamPercentage.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.REPORT_CARD_CONFIG_DELETED : con.REPORT_CARD_CONFIG_UPDATED;
        }

        // it will create new record
        else {
            responseData = await db.ReportCardConfigExamPercentage.create(objToManage);
            responseData.ReportCardConfigExamTypeIds = JSON.parse(responseData.ReportCardConfigExamTypeIds);
            auditAction = enums.AuditAction.Created.key;
            resMes = con.REPORT_CARD_CONFIG_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.ReportCardConfig,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// STEP-3 :- get by id
exports.GetReportCardConfigStep3 = async function (req, res) {
    try {
        // get  report card config data
        let responseData = await db.ReportCardConfigExamPercentage.findAndCountAll({
            where: {
                ReportCardConfigId: Number(req.params.reportConfigId),
            },
        });

        responseData.rows.forEach((data) => {
            data.dataValues.ReportCardConfigExamTypeIds = JSON.parse(data.dataValues.ReportCardConfigExamTypeIds);
        });

        auditLog.addAuditLogs(
            AuditModules.ReportCardConfig,
            enums.AuditAction.Viewed.key,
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

// // get exams
// let responseData = await await db.ExamSubjectMapping.findAll({
//     where: {
//         SubjectId: req.body.SubjectId,
//         TotalMarks: req.body.TotalMarks
//     },
//     include: [{
//         model: db.Exam,
//         attributes: [],
//         where: {
//             ClassId: req.body.ClassId,
//             LocationId: req.body.LocationId,
//         }
//     }, {
//         model: db.Subject,
//         attributes: [],
//     }],
//     attributes: {
//         include: [
//             [Sequelize.literal('Subject.Name'), 'SubjectName'],
//         ]
//     },
// })
// return res.json({
//     status: HttpStatusCode.OK,
//     data: responseData
// })
//     } catch (error) {
//     common.throwException(error, res)
// }
// }

// Generate ReportCard
exports.GenerateReportCard = async function (req, res) {
    try {
        // create id-card history
        let reportCardHistory = await db.ReportCardHistory.create({
            ReportCardConfigId: Number(req.params.reportConfigId),
            Status: enums.ReportCardStatus.Pending.value,
            UserRoleId: req.token.UserRoleId,
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: new Date(),
        });
        let reportCardHistoryId = reportCardHistory.Id;
        // let reportCardHistoryId = 42
        // let reportCardHistoryId = 232
        // generate zip file
        await generateIdCardZip(req, reportCardHistoryId, res);

        auditLog.addAuditLogs(
            AuditModules.ReportCardConfig,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            data: con.SUC_REPORT_CARD_GENERATE,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Generate Report card
async function generateIdCardZip(req, reportCardHistoryId, res) {
    let page, browser;
    try {
        var zipper = new zip();
        var html = await common.readFileAsync(__dirname + '/report-card-3.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        let responseData = await db.sequelize.query('Exec SP_GetStudentReportCardData :BranchId, :AcademicYearId, :ReportCardConfigId', {
            replacements: {
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId == 'null' ? 0 : req.token.AcademicYearId),
                ReportCardConfigId: Number(req.params.reportConfigId),
            },
            type: Sequelize.QueryTypes.SELECT,
        });

        // console.log("config ========>", {
        //     BranchId: Number(req.token.BranchId),
        //     AcademicYearId: Number(req.token.AcademicYearId == 'null' ? 0 : req.token.AcademicYearId),
        //     ReportCardConfigId: Number(req.params.reportConfigId),
        // })

        let data = _.mapValues(_.groupBy(responseData, 'TableModule'), (clist) => clist.map((car) => _.omit(car, 'TableModule')));
        data.ExamMark = data.ExamMark ?? [];

        // calculate percentage in each entity
        data.ExamMark.forEach(async (examMark) => {
            examMark.AssessmentInPercentage =
                examMark.AchievedMarks || examMark.AchievedMarks == 0 ? (100 * examMark.AchievedMarks) / examMark.TotalMarks : null;
        });

        // group by with student and subject
        const studentExamMark = groupBy(
            data.ExamMark,
            function (item) {
                return [
                    item.StudentAcademicYearMappingId,
                    item.FirstName,
                    item.LastName,
                    item.MiddleName,
                    item.SchoolSrNo,
                    item.RollNo,
                    item.FatherName,
                    item.MotherName,
                    item.ClassName,
                    item.BirthDate,
                    item.DateOfAdmission,
                    item.UserProfileImage,
                    item.TotalDays,
                    item.PresentDays,
                ];
            },
            'ExamAssessment'
        );

        // caclute report card
        studentExamMark.forEach((stuExams) => {
            let examsToConsider = [...new Set(data.ReportCardConfigExam)];
            examsToConsider = data.ReportCardConfigExam.filter((rcc) => rcc.ExamId != null || rcc.PracticalExamId != null);
            let examsTypes = [
                ...new Set(
                    data.ReportCardConfigExamType.map(function (e) {
                        e.TheoryExams = [];
                        e.PracticalExams = [];
                        return e;
                    })
                ),
            ];

            examsToConsider.forEach((examConfig) => {
                // console.log(examConfig)
                let exam = stuExams.ExamAssessment.find((e) => e.SubjectId == examConfig.SubjectId && e.ExamId == examConfig.ExamId);
                let practicalExam = stuExams.ExamAssessment.find(
                    (e) => e.SubjectId == examConfig.SubjectId && e.ExamId == examConfig.PracticalExamId
                );
                if (exam) {
                    examConfig.TheoryExam = exam;
                }
                if (practicalExam) {
                    examConfig.PracticalExam = practicalExam;
                }
                examsTypes.forEach((examType) => {
                    if (examType.Id == examConfig.ReportCardConfigExamTypeId) {
                        if (exam) examType.TheoryExams = [...examType.TheoryExams, exam];
                        if (practicalExam) examType.PracticalExams = [...examType.PracticalExams, practicalExam];
                        // if (exam) examType.TheoryExams.push(exam)
                        // if (practicalExam) examType.PracticalExams.push(practicalExam)
                    }
                });
            });

            examsTypes.forEach((examType) => {
                examType.PracticalExams.forEach((exm) => {
                    let practicalExam = examType.PracticalExams.find((e) => e.SubjectId == exm.SubjectId);
                    exm.PracticalTotalMarks = practicalExam ? practicalExam.TotalMarks : null;
                    exm.PracticalAchievedMarks = practicalExam ? practicalExam.AchievedMarks : null;
                });
                examType.TotalTheoryMarks = examType.TheoryExams.filter((e) => e.TotalMarks).reduce(
                    (a, b) => a + (b['TotalMarks'] || 0),
                    0
                );
                examType.AchievedTheoryMarks = examType.TheoryExams.filter((e) => e.AchievedMarks).reduce(
                    (a, b) => a + (b['AchievedMarks'] || 0),
                    0
                );
                examType.TotalPracticalMarks = examType.PracticalExams.filter((e) => e.PracticalTotalMarks).reduce(
                    (a, b) => a + (b['PracticalTotalMarks'] || 0),
                    0
                );
                examType.AchievedPracticalMarks = examType.PracticalExams.filter((e) => e.PracticalAchievedMarks).reduce(
                    (a, b) => a + (b['PracticalAchievedMarks'] || 0),
                    0
                );
                // ToDo: Add Subject for only practical exams
            });

            // stuExams.ExamTypeDetails = examsTypes;
            stuExams.ExamTypeDetails = JSON.parse(JSON.stringify(examsTypes));
        });

        // Finding Institute from DB
        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.headers.instituteid),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'InstituteAddress'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'InstituteContactNumber'],
                    [Sequelize.literal('UserProfileIdData.Email'), 'InstituteEmail'],
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
            ],
        });

        // Finding Academic Year from DB
        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.token.AcademicYearId),
            },
        });

        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            executablePath: '/snap/bin/chromium',
        });

        // Finding report card config 3 from DB
        const reportConfig3 = await db.ReportCardConfigExamPercentage.findAll({
            where: {
                ReportCardConfigId: Number(req.params.reportConfigId),
            },
            raw: true,
            nest: true,
        });

        const dbReportCardConfig = await db.ReportCardConfig.findOne({
            where: {
                IsDeleted: false,
                Id: req.params.reportConfigId
            },
            attributes: ['Id', 'GradeSetId'],
            raw: true
        })

        const dbGradeRange = await db.GradeRange.findAll({
            where: {
                GradeSetId: dbReportCardConfig.GradeSetId,
                IsDeleted: false
            },
            attributes: ['Id', 'Title', 'StartMark', 'EndMark'],
            raw: true
        })
        
        let eightGradeScale = dbGradeRange.map(item => ({
            Name: item.Title, 
            Start: item.StartMark,
            End: item.EndMark
        }));
        
        // let eightGradeScale = [
        //     { Name: 'A1', Start: 91, End: 100 },
        //     { Name: 'A2', Start: 81, End: 90 },
        //     { Name: 'B1', Start: 71, End: 80 },
        //     { Name: 'B2', Start: 61, End: 70 },
        //     { Name: 'C1', Start: 51, End: 60 },
        //     { Name: 'C2', Start: 41, End: 50 },
        //     { Name: 'D', Start: 33, End: 40 },
        //     { Name: 'E', Start: 0, End: 32 },
        // ];

        let divisionScale = [
            { Name: 'First Division', Limit: 60 },
            { Name: 'Second Division', Limit: 45 },
            { Name: 'Third Division', Limit: 33 },
        ];

        // finding all subjects for students in studentExamMark
        let dbStudentAcademicYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: studentExamMark.map((sem) => sem.StudentAcademicYearMappingId) },
            },
            raw: true,
        });

        // array to store all PDF data
        let AllPdfData = [];

        // classsubmapping using classid
        let classSubjectMapping = await db.ClassSubjectMapping.findAll({
            where: {
                ClassId: data.ReportCardConfig[0].ClassId,
            },
            raw: true,
        });

        let gradeScaleHTML = '<div class="text-center pt-2">';

        eightGradeScale.forEach((grade, index) => {
            gradeScaleHTML += `<span><b>${grade.Name}(${grade.Start} - ${grade.End})</b></span>`;
          // Add a comma if it's not the last item
          if (index < eightGradeScale.length - 1) {
            gradeScaleHTML += ', ';
          }
        });
        
        gradeScaleHTML += '</div>';

        for (var i = 0; i < studentExamMark.length; i++) {
            dataToReplace = {};
            dataToReplace.InstituteName = dbInstitute.Name;
            dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
            dataToReplace.InstituteEmail = dbInstitute.dataValues.InstituteEmail ?? 'N/A';
            dataToReplace.InstituteMobile = dbInstitute.dataValues.InstituteContactNumber ?? 'N/A';
            dataToReplace.InstituteAddress = dbInstitute.dataValues.InstituteAddress ? dbInstitute.dataValues.InstituteAddress : 'N/A';
            dataToReplace.PspCode = dbInstitute.dataValues.PspCode ?? '-';
            dataToReplace.UdiseCode = dbInstitute.dataValues.UdiseCode ?? '-';
            dataToReplace.UserProfileImage = studentExamMark[i].UserProfileImage ?? con.NO_PROFILE_IMG_URL;
            dataToReplace.FirstName = studentExamMark[i].FirstName ?? '';
            dataToReplace.LastName = studentExamMark[i].LastName ?? '';
            dataToReplace.MiddleName = studentExamMark[i].MiddleName ?? '';
            dataToReplace.StudentName = dataToReplace.FirstName + ' ' + dataToReplace.MiddleName + ' ' + dataToReplace.LastName;
            dataToReplace.SchoolSrNo = studentExamMark[i].SchoolSrNo ?? '-';
            dataToReplace.RollNo = studentExamMark[i].RollNo ?? '-';
            dataToReplace.FatherName = studentExamMark[i].FatherName ?? '-';
            dataToReplace.MotherName = studentExamMark[i].MotherName ?? '-';
            dataToReplace.ClassName = studentExamMark[i].ClassName ?? '-';
            dataToReplace.BirthDate = studentExamMark[i].BirthDate ? moment(studentExamMark[i].BirthDate).format('MMMM DD, YYYY') : '-';
            dataToReplace.DateOfAdmission = studentExamMark[i].DateOfAdmission
                ? moment(studentExamMark[i].DateOfAdmission).format('MMMM DD, YYYY')
                : '-';
            dataToReplace.Attendance =
                studentExamMark[i].TotalDays && studentExamMark[i].PresentDays
                    ? `${studentExamMark[i].PresentDays} out of ${studentExamMark[i].TotalDays}`
                    : '-';
            dataToReplace.AcademicYearTitle = dbAcademicYear ? dbAcademicYear.Title : '-';
            dataToReplace.ProductLogo = config.productLogo;
            dataToReplace.ReportCardConfigTitle = data.ReportCardConfig && data.ReportCardConfig[0] ? data.ReportCardConfig[0].Title : '-';
            dataToReplace.DeclarationDate = data.ReportCardConfig?.[0]?.DeclarationDate
                ? moment(data.ReportCardConfig?.[0]?.DeclarationDate).format('MMMM DD, YYYY')
                : '-';
            dataToReplace.ReopenDate = data.ReportCardConfig?.[0]?.ReopenDate
                ? moment(data.ReportCardConfig?.[0]?.ReopenDate).format('MMMM DD, YYYY')
                : '-';
            dataToReplace.ReportCardTables = '';
            dataToReplace.RightColumns = '';
            dataToReplace.LeftColumns = '';
            dataToReplace.StudentPercentage = 0;
            dataToReplace.BackGroundImage = data.ReportCardConfig?.[0]?.BackgroundURL;
            dataToReplace.ShowSystemHeaderFooter = data.ReportCardConfig?.[0]?.ShowSystemHeaderFooter == true ? 'visible' : 'invisible';
            dataToReplace.EightGradeScale =  gradeScaleHTML;
            let columnOptions = {
                ShowGradeAndMarks: data.ReportCardConfig?.[0]?.ShowGradeAndMarks,
                ShowAllExam: data.ReportCardConfig?.[0]?.ShowAllExam,
                ShowDistinction: data.ReportCardConfig?.[0]?.ShowDistinction,
                ShowPercentage: data.ReportCardConfig?.[0]?.ShowPercentage,
                ShowRank: data.ReportCardConfig?.[0]?.ShowRank,
                ShowDivision: data.ReportCardConfig?.[0]?.ShowDivision,
            };

            dataToReplace.ColumnOptions = columnOptions;

            let calculationData = {
                average: [],
                highest: [],
                flat: [],
            };
            let reportConfigThree = [...reportConfig3];

            // if report card config 3 is there generate pdf pased on it else for step2 only
            if (reportConfigThree?.length > 0) {
                reportConfigThree.forEach((rct) => {
                    rct.ExamTypeDatas = studentExamMark[i].ExamTypeDetails.filter((j) => rct.ReportCardConfigExamTypeIds.includes(j.Id));
                    // i.ExamDatas = studentExamMark[i]?.ExamAssessment?.filter((j) =>i.ReportCardConfigExamTypeIds.includes(j.Id))
                    if (rct.CalculationType == enums.CalculationType.Average.value) {
                        calculationData.average.push(rct);
                    } else if (rct.CalculationType == enums.CalculationType.Highest.value) {
                        calculationData.highest.push(rct);
                    } else if (rct.CalculationType == enums.CalculationType.Flat.value) {
                        calculationData.flat.push(rct);
                    }
                });
                let TheorySubjectData = [];
                let PracticalSubjectData = [];

                // find all exams with flat calculation type
                calculationData.flat.forEach((i) => {
                    i.ExamTypeDatas?.forEach((j) => {
                        j?.TheoryExams.forEach((k) => {
                            TheorySubjectData.push({
                                SubjectId: k.SubjectId,
                                SubjectName: k.SubjectName,
                                SubjectPreference: k.SubjectPreference ?? enums.SubjectPreference.Compulsory.value,
                                MarksData: [],
                                ExamWiseData: [],
                            });
                        });
                        j?.PracticalExams.forEach((k) => {
                            PracticalSubjectData.push({
                                SubjectId: k.SubjectId,
                                SubjectName: k.SubjectName,
                                SubjectPreference: k.SubjectPreference ?? enums.SubjectPreference.Compulsory.value,
                                MarksData: [],
                                ExamWiseData: [],
                            });
                        });
                    });
                });

                // find all exams with highest calculation type
                calculationData.highest.forEach((i) => {
                    i.ExamTypeDatas?.forEach((j) => {
                        j?.TheoryExams.forEach((k) => {
                            TheorySubjectData.push({
                                SubjectId: k.SubjectId,
                                SubjectName: k.SubjectName,
                                SubjectPreference: k.SubjectPreference ?? enums.SubjectPreference.Compulsory.value,
                                MarksData: [],
                                ExamWiseData: [],
                            });
                        });
                        j?.PracticalExams.forEach((k) => {
                            PracticalSubjectData.push({
                                SubjectId: k.SubjectId,
                                SubjectName: k.SubjectName,
                                SubjectPreference: k.SubjectPreference ?? enums.SubjectPreference.Compulsory.value,
                                MarksData: [],
                                ExamWiseData: [],
                            });
                        });
                    });
                });

                // find all exams with average calculation type
                calculationData.average.forEach((i) => {
                    i.ExamTypeDatas?.forEach((j) => {
                        j?.TheoryExams.forEach((k) => {
                            TheorySubjectData.push({
                                SubjectId: k.SubjectId,
                                SubjectName: k.SubjectName,
                                SubjectPreference: k.SubjectPreference ?? enums.SubjectPreference.Compulsory.value,
                                MarksData: [],
                                ExamWiseData: [],
                            });
                        });
                        j?.PracticalExams.forEach((k) => {
                            PracticalSubjectData.push({
                                SubjectId: k.SubjectId,
                                SubjectName: k.SubjectName,
                                SubjectPreference: k.SubjectPreference ?? enums.SubjectPreference.Compulsory.value,
                                MarksData: [],
                                ExamWiseData: [],
                            });
                        });
                    });
                });

                // let subjectData = []
                // studentExamMark[0].ExamAssessment.forEach((se)=>{
                //     subjectData.push({ SubjectId: se.SubjectId, SubjectName: se.SubjectName, SubjectPreference: se.SubjectPreference ?? enums.SubjectPreference.Compulsory.value, MarksData: [] })
                // });
                TheorySubjectData = _.uniqBy(TheorySubjectData, 'SubjectId');
                PracticalSubjectData = _.uniqBy(PracticalSubjectData, 'SubjectId');

                let subjectData = [...TheorySubjectData, ...PracticalSubjectData];
                subjectData = _.uniqBy(subjectData, 'SubjectId');

                // highest from all marks logic
                if (calculationData.highest?.length > 0) {
                    calculationData.highest.forEach((ch) => {
                        let TheoryExams = [];
                        let PracticalExams = [];
                        ch.ExamTypeDatas?.forEach((j) => {
                            TheoryExams = [...TheoryExams, ...j.TheoryExams];
                            PracticalExams = [...PracticalExams, ...j.PracticalExams];
                        });

                        subjectData.forEach((sub) => {
                            let theoryExamIds = TheoryExams?.filter((k) => k.SubjectId == sub.SubjectId)?.map((e) => e.ExamId);
                            let practicalExamIds = PracticalExams?.filter((k) => k.SubjectId == sub.SubjectId)?.map((e) => e.ExamId);

                            let theoryStudentExam = studentExamMark[i]?.ExamAssessment.filter(
                                (k) => k.SubjectId == sub.SubjectId && theoryExamIds.includes(k.ExamId)
                            );
                            let practicalStudentExam = studentExamMark[i]?.ExamAssessment.filter(
                                (k) => k.SubjectId == sub.SubjectId && practicalExamIds.includes(k.ExamId)
                            );

                            // let TheoryTotalMarks = Math.max(...theoryStudentExam.map((o) => o.TotalMarks));
                            // let TheoryMaxMarks = Math.max(...theoryStudentExam.map((o) => o.AchievedMarks));
                            // let PracticalTotalMarks = Math.max(...practicalStudentExam.map((o) => o.PracticalTotalMarks));
                            // let PracticalMaxMarks = Math.max(...practicalStudentExam.map((o) => o.PracticalAchievedMarks));

                            let TheoryTotalMarks = theoryStudentExam.length > 0
                            ? Math.max(...theoryStudentExam.map((o) => o.TotalMarks))
                            : null;

                        let TheoryMaxMarks = theoryStudentExam.length > 0
                            ? Math.max(...theoryStudentExam.map((o) => o.AchievedMarks))
                            : null;

                        let PracticalTotalMarks = practicalStudentExam.length > 0
                            ? Math.max(...practicalStudentExam.map((o) => o.PracticalTotalMarks))
                            : null;

                        let PracticalMaxMarks = practicalStudentExam.length > 0
                            ? Math.max(...practicalStudentExam.map((o) => o.PracticalAchievedMarks))
                            : null;


                            sub.MarksData.push({
                                TheoryTotalMarks: TheoryTotalMarks ? (TheoryTotalMarks / 100) * ch.Percentage : null,
                                TheoryAchievedMarks: TheoryMaxMarks ? (TheoryMaxMarks / 100) * ch.Percentage : null,
                                PracticalTotalMarks: PracticalTotalMarks ? (PracticalTotalMarks / 100) * ch.Percentage : null,
                                PracticalAchievedMarks: PracticalMaxMarks ? (PracticalMaxMarks / 100) * ch.Percentage : null,
                                CustomColumnName: ch.ExamTypeDatas.map((e) => e?.CustomColumnName)?.join(','),
                            });
                        });
                    });
                }
                // average of all marks logic
                if (calculationData.average?.length > 0) {
                    calculationData.average.forEach((ch) => {
                        let TheoryExams = [];
                        let PracticalExams = [];
                        ch.ExamTypeDatas?.forEach((j) => {
                            TheoryExams = [...TheoryExams, ...j.TheoryExams];
                            PracticalExams = [...PracticalExams, ...j.PracticalExams];
                        });

                        subjectData.forEach((sub) => {
                            let theoryExamIds = TheoryExams?.filter((k) => k.SubjectId == sub.SubjectId)?.map((e) => e.ExamId);
                            let practicalExamIds = PracticalExams?.filter((k) => k.SubjectId == sub.SubjectId)?.map((e) => e.ExamId);

                            let theoryStudentExam = studentExamMark[i]?.ExamAssessment.filter(
                                (k) => k.SubjectId == sub.SubjectId && theoryExamIds.includes(k.ExamId)
                            );
                            let practicalStudentExam = studentExamMark[i]?.ExamAssessment.filter(
                                (k) => k.SubjectId == sub.SubjectId && practicalExamIds.includes(k.ExamId)
                            );

                            let TheoryTotalMarks = _.meanBy(theoryStudentExam, (se) => se.TotalMarks);
                            let TheoryAchievedMarks = _.meanBy(theoryStudentExam, (se) => se.AchievedMarks);
                            let PracticalTotalMarks = _.meanBy(practicalStudentExam, (se) => se.PracticalTotalMarks);
                            let PracticalAchievedMarks = _.meanBy(practicalStudentExam, (se) => se.PracticalAchievedMarks);

                            sub.MarksData.push({
                                TheoryTotalMarks: TheoryTotalMarks ? (TheoryTotalMarks / 100) * ch.Percentage : null,
                                TheoryAchievedMarks: TheoryAchievedMarks ? (TheoryAchievedMarks / 100) * ch.Percentage : null,
                                PracticalTotalMarks: PracticalTotalMarks ? (PracticalTotalMarks / 100) * ch.Percentage : null,
                                PracticalAchievedMarks: PracticalAchievedMarks ? (PracticalAchievedMarks / 100) * ch.Percentage : null,
                                CustomColumnName: ch.ExamTypeDatas.map((e) => e?.CustomColumnName)?.join(','),
                            });
                        });
                    });
                }
                // flat of marks logic
                if (calculationData.flat?.length > 0) {
                    calculationData.flat.forEach((ch) => {
                        let TheoryExams = ch.ExamTypeDatas?.[0]?.TheoryExams;
                        let PracticalExams = ch.ExamTypeDatas?.[0]?.PracticalExams;

                        subjectData.forEach((sub) => {
                            let theoryExamId = TheoryExams?.find((k) => k.SubjectId == sub.SubjectId)?.ExamId;
                            let practicalExamId = PracticalExams?.find((k) => k.SubjectId == sub.SubjectId)?.ExamId;

                            let theoryStudentExam = studentExamMark[i]?.ExamAssessment.find(
                                (k) => k.SubjectId == sub.SubjectId && k.ExamId == theoryExamId
                            );
                            let practicalStudentExam = studentExamMark[i]?.ExamAssessment.find(
                                (k) => k.SubjectId == sub.SubjectId && k.ExamId == practicalExamId
                            );

                            let TheoryTotalMarks = theoryStudentExam?.TotalMarks;
                            let TheoryAchievedMarks = theoryStudentExam?.AchievedMarks;
                            let PracticalTotalMarks = practicalStudentExam?.PracticalTotalMarks;
                            let PracticalAchievedMarks = practicalStudentExam?.PracticalAchievedMarks;
                            sub.MarksData.push({
                                TheoryTotalMarks: TheoryTotalMarks ? (TheoryTotalMarks / 100) * ch.Percentage : null,
                                TheoryAchievedMarks: TheoryAchievedMarks ? (TheoryAchievedMarks / 100) * ch.Percentage : null,
                                PracticalTotalMarks: PracticalTotalMarks ? (PracticalTotalMarks / 100) * ch.Percentage : null,
                                PracticalAchievedMarks: PracticalAchievedMarks ? (PracticalAchievedMarks / 100) * ch.Percentage : null,
                                CustomColumnName: ch.ExamTypeDatas.map((e) => e?.CustomColumnName)?.join(','),
                            });
                        });
                    });
                }
                // adding student marks exams wise in subject
                subjectData.forEach((sub) => {
                    studentExamMark[i].ExamTypeDetails.forEach((etd) => {
                        let TheoryExam = etd.TheoryExams.find((te) => te.SubjectId == sub.SubjectId);
                        let PracticalExam = etd.PracticalExams.find((pe) => pe.SubjectId == sub.SubjectId);

                        let StudentTheory = null;
                        let StudentPractical = null;
                        if (TheoryExam) {
                            StudentTheory = studentExamMark[i]?.ExamAssessment?.find(
                                (sem) => sem.ExamId == TheoryExam.ExamId && sem.SubjectId == sub.SubjectId
                            );
                        }
                        if (PracticalExam) {
                            StudentPractical = studentExamMark[i]?.ExamAssessment?.find(
                                (sem) => sem.ExamId == PracticalExam.ExamId && sem.SubjectId == sub.SubjectId
                            );
                        }
                        sub.ExamWiseData.push({
                            TheoryTotalMarks: StudentTheory?.TotalMarks ? StudentTheory?.TotalMarks : null,
                            TheoryAchievedMarks: StudentTheory?.AchievedMarks ? StudentTheory?.AchievedMarks : null,
                            PracticalTotalMarks: StudentPractical?.PracticalTotalMarks ? StudentPractical?.PracticalTotalMarks : null,
                            PracticalAchievedMarks: StudentPractical?.PracticalAchievedMarks
                                ? StudentPractical?.PracticalAchievedMarks
                                : null,
                            CustomColumnName: etd.CustomColumnName,
                            ExamTypeId: etd.Id,
                        });
                    });
                });

                let studentSubjects = dbStudentAcademicYearSubjectMapping
                    .filter((sysm) => sysm.StudentAcademicYearMappingId == studentExamMark[i].StudentAcademicYearMappingId)
                    .map((s) => s.SubjectId);

                subjectData = subjectData.filter((sub) => studentSubjects.includes(sub.SubjectId));
                var subjectDataAllType = [];
                // filtering all Compulsory and Optional Subjects from subjectData array
                subjectData.forEach((sub) => {   
                     // let classSubject = classSubjectMapping.find((i) => i.SubjectId == sub.SubjectId);
                     // sub.SubjectType = classSubject.SubjectType;
                        let classSubject = classSubjectMapping.filter((i) => i.SubjectId == sub.SubjectId);
                        classSubject.forEach((classSub) => {
                        let subjectClone = { ...sub }; // clone the subject object
                        subjectClone.SubjectType = classSub.SubjectType;
                        subjectDataAllType.push(subjectClone);
                    });
                });

                subjectData = _.orderBy(
                    subjectDataAllType,
                    [
                        (row) => {
                            return Number(row.SubjectType);
                        },
                    ],
                    ['asc']
                );

                let CompulsorySubjectData = subjectData.filter(
                    (i) =>
                        (i.SubjectType == enums.SubjectType.Compulsory.value || i.SubjectType == enums.SubjectType.Optional.value) &&
                        i.SubjectPreference == enums.NewSubjectPreference.Educational.value
                );

                // let CompulsorySubjectData = subjectData.filter(
                //     (i) =>
                //         i.SubjectPreference == enums.SubjectPreference.Compulsory.value ||
                //         i.SubjectPreference == enums.SubjectPreference.Optional.value
                // );

                // total marks for student
                let grandTotal = {
                    TheoryTotalMarks: 0,
                    PracticalTotalMarks: 0,
                    TheoryAchievedMarks: 0,
                    PracticalAchievedMarks: 0,
                    TotalMarks: 0,
                    TotalAchieved: 0,
                };

                // calculate total based on Compulsory and Optional subjects
                if (CompulsorySubjectData?.length > 0) {
                    grandTotal.TheoryTotalMarks =
                        _.sumBy(CompulsorySubjectData, ({ MarksData }) =>
                            _.sumBy(MarksData, function (o) {
                                return Math.round(o.TheoryTotalMarks);
                            })
                        ) ?? 0;
                    grandTotal.PracticalTotalMarks =
                        _.sumBy(CompulsorySubjectData, ({ MarksData }) =>
                            _.sumBy(MarksData, function (o) {
                                return Math.round(o.PracticalTotalMarks);
                            })
                        ) ?? 0;
                    grandTotal.TheoryAchievedMarks =
                        _.sumBy(CompulsorySubjectData, ({ MarksData }) =>
                            _.sumBy(MarksData, function (o) {
                                return Math.round(o.TheoryAchievedMarks);
                            })
                        ) ?? 0;
                    grandTotal.PracticalAchievedMarks =
                        _.sumBy(CompulsorySubjectData, ({ MarksData }) =>
                            _.sumBy(MarksData, function (o) {
                                return Math.round(o.PracticalAchievedMarks);
                            })
                        ) ?? 0;
                    grandTotal.TotalMarks = grandTotal.TheoryTotalMarks + grandTotal.PracticalTotalMarks;
                    grandTotal.TotalAchieved = grandTotal.TheoryAchievedMarks + grandTotal.PracticalAchievedMarks;
                }

                // finding student percentage and division from academic subject marks
                dataToReplace.StudentPercentage = Number((grandTotal.TotalAchieved / grandTotal.TotalMarks) * 100);
                let studentPercentage = Number(dataToReplace.StudentPercentage.toFixed(2));
                let studentDivision = divisionScale.find((ds) => studentPercentage >= ds.Limit);

                // Percentage Column
                if (columnOptions.ShowPercentage == true) {
                    dataToReplace.RightColumns += `<label style="width: 165px;">Percentage:</label>
                    <span class="mark-text">${studentPercentage}%</span><br />`;
                }

                // Division Column
                if (columnOptions.ShowDivision == true) {
                    dataToReplace.LeftColumns += `<label style="width: 165px;">Division:</label>
                    <span class="mark-text">${studentDivision?.Name ?? '-'}</span><br />`;
                }

                // filtering all Additional Subjects from subjectData array
                // let AdditionalSubjectData = subjectData.filter(i=>i.SubjectPreference == enums.SubjectPreference.Additional.value);

                let AdditionalSubjectData = subjectData.filter((i) => i.SubjectType == enums.SubjectType.Additional.value);

                // filtering all NonEducational Subjects from subjectData array
                let NonEducationalSubjectData = subjectData.filter(
                    (i) => i.SubjectPreference == enums.NewSubjectPreference.NonEducational.value
                );

                // If data then generate pdf for the same
                if (CompulsorySubjectData?.length > 0) {
                    const CompulsoryTable = await generateAcademicTable(
                        CompulsorySubjectData,
                        'Academic Subjects',
                        eightGradeScale,
                        enums.SubjectType.Compulsory,
                        columnOptions.ShowGradeAndMarks,
                        columnOptions
                    );
                    dataToReplace.ReportCardTables += CompulsoryTable;
                }
                if (AdditionalSubjectData?.length > 0) {
                    const AdditionalTable = await generateAcademicTable(
                        AdditionalSubjectData,
                        'Additional Subjects',
                        eightGradeScale,
                        enums.SubjectType.Additional,
                        columnOptions.ShowGradeAndMarks
                    );
                    dataToReplace.ReportCardTables += AdditionalTable;
                }
                if (NonEducationalSubjectData?.length > 0) {
                    const NonEducationalTable = await generateAcademicTable(
                        NonEducationalSubjectData,
                        'Non Educational Subjects',
                        eightGradeScale,
                        0,
                        columnOptions.ShowGradeAndMarks,
                        columnOptions,
                        true
                    );
                    dataToReplace.ReportCardTables += NonEducationalTable;
                }

                // Show all exam wise marks table
                let ShowAllExams = columnOptions.ShowAllExam == true ? true : false;
                if (ShowAllExams) {
                    if (CompulsorySubjectData?.length > 0) {
                        const CompulsoryTable = await generateExamTable(
                            CompulsorySubjectData,
                            studentExamMark[i].ExamTypeDetails,
                            'Academic Subjects (Exam Wise Marks)',
                            eightGradeScale,
                            enums.SubjectPreference.Compulsory
                        );
                        dataToReplace.ReportCardTables += CompulsoryTable;
                    }
                    if (AdditionalSubjectData?.length > 0) {
                        const AdditionalTable = await generateExamTable(
                            AdditionalSubjectData,
                            studentExamMark[i].ExamTypeDetails,
                            'Additional Subjects (Exam Wise Marks)',
                            eightGradeScale,
                            enums.SubjectPreference.Additional
                        );
                        dataToReplace.ReportCardTables += AdditionalTable;
                    }
                    if (NonEducationalSubjectData?.length > 0) {
                        const NonEducationalTable = await generateExamTable(
                            NonEducationalSubjectData,
                            studentExamMark[i].ExamTypeDetails,
                            'Non Educational Subjects (Exam Wise Marks)',
                            eightGradeScale,
                            enums.SubjectPreference.NonEducational
                        );
                        dataToReplace.ReportCardTables += NonEducationalTable;
                    }
                }
            } else {
                studentExamMark[i].ExamTypeDetails.forEach((data) => {
                    dataToReplace.ReportCardTables += `<div class="row mt-5">
                        <div class="col-12 text-center">
                            <h5><u>${data.CustomColumnName}</u></h5>
                        </div>
                        <div class="col-12">
                            <table style="width:100%">
                                <tr>
                                    <th rowspan="2" class="text-center">Sr No.</th>
                                    <th rowspan="2" class="text-center">Subject</th>
                                    <th colspan="2" class="text-center">Max Marks</th>
                                    <th colspan="2" class="text-center">Obtained Marks</th>
                                    <th rowspan="2" class="text-center">Total</th>
                                </tr>
                                <tr>
                                    <td class="text-center"><b>Theory</b></td>
                                    <td class="text-center"><b>Practical/Oral</b></td>
                                    <td class="text-center"><b>Theory</b></td>
                                    <td class="text-center"><b>Practical/Oral</b></td>
                                </tr>`;

                    data.TheoryExams.forEach((exam, index) => {
                        dataToReplace.ReportCardTables += `
                                <tr>
                                    <td class="text-center">${index + 1}</td>
                                    <td class="text-center">${exam.SubjectName ?? '-'}</td>
                                    <td class="text-center">${exam.TotalMarks ?? '-'}</td>
                                    <td class="text-center">${exam.PracticalTotalMarks ?? '-'}</td>
                                    <td class="text-center">${exam.AchievedMarks ?? '-'}</td>
                                    <td class="text-center">${exam.PracticalAchievedMarks ?? '-'}</td>
                                    <td class="text-center">${exam.AchievedMarks + (exam.PracticalAchievedMarks ?? 0)}</td>
                                </tr>`;
                    });

                    dataToReplace.ReportCardTables += `<tr>
                                    <td class="text-right"></td>
                                    <td class="text-center">GRAND TOTAL</td>
                                    <td class="text-center"><b>${data.TotalTheoryMarks ?? '-'}</b></td>
                                    <td class="text-center"><b>${data.TotalPracticalMarks ?? '-'}</b></td>
                                    <td class="text-center"><b>${data.AchievedTheoryMarks ?? '-'}</b></td>
                                    <td class="text-center"><b>${data.AchievedPracticalMarks ?? '-'}</b></td>
                                    <td class="text-center"><b>${data.AchievedTheoryMarks + (data.AchievedPracticalMarks ?? 0)}</b></td>
                                </tr>
                            </table>
                        </div>
                    </div>`;
                });
            }

            // adding the generated PDF data in Array.
            AllPdfData.push({ dataToReplace: dataToReplace });
        }

        // All students will sorted by percentage and hence rank will index + 1
        AllPdfData = _.orderBy(
            AllPdfData,
            [
                (row) => {
                    return Number(row.dataToReplace.StudentPercentage);
                },
            ],
            ['desc']
        );

        for (var j = 0; j < AllPdfData.length; j++) {
            var dataToReplace = AllPdfData[j].dataToReplace;

            // Total Students Column
            if (dataToReplace.ColumnOptions?.ShowRank) {
                dataToReplace.RightColumns += `<label style="width: 165px;">Total Students:</label>
                <span class="mark-text">${studentExamMark?.length}</span><br />`;
            }

            // Student Rank is (index + 1) since data is sorted by percentage.
            if (dataToReplace.ColumnOptions?.ShowRank) {
                dataToReplace.RightColumns += `<label style="width: 165px;">Rank:</label>
                <span class="mark-text">${j + 1 <= 10 ? j + 1 : '-'}</span><br />`;
            }
            var htmlToSend = template(dataToReplace);

            // we are using headless mode
            page = await browser.newPage();

            // We set the page content as the generated html by handlebars
            await page.setContent(htmlToSend, { waitUntil: 'load' });

            // We use pdf function to generate the pdf in the same folder as this file.
            const buffer = await page.pdf({
                margin: { top: '20px', right: '30px', bottom: '20px', left: '30px' },
                preferCSSPageSize: true,
                printBackground: true,
                format: 'A4',
            });
            await page.close();
            await browser.close();
            zipper.addFile(
                j + 1 + '. ' + dataToReplace.StudentName + '-' + dataToReplace.BirthDate + '.pdf',
                buffer
            );
        }

        // let path = config.docRootDir + '/report-cards';
        // if (!fs.existsSync(path)) {
        //     shell.mkdir('-p', path);
        // }
        let fileName = new Date().getTime().toString() + '.zip';
        // let fileUrl = config.virtualDirBaseUrl + 'report-cards/' + fileName;
        // fs.writeFileSync(path + '/' + fileName, zipper.toBuffer());
        let fileUrl = await awsS3.uploadFile('report-cards' + '/' + fileName, zipper.toBuffer());

        await db.ReportCardHistory.update(
            {
                Status: enums.ReportCardStatus.Generated.value,
                FileUrl: fileUrl,
                FileName: fileName,
            },
            {
                where: {
                    Id: reportCardHistoryId,
                },
            }
        );
        return true;
        function groupBy(array, f, keyName) {
            let groups = {};
            let groupByKeyArray = [];
            array.forEach(function (o) {
                var group = JSON.stringify(f(o));
                groups[group] = groups[group] || [];
                groups[group].push(o);
            });
            let arrayGrouped = Object.keys(groups).map(function (group) {
                return groups[group];
            });
            arrayGrouped.forEach((data) => {
                let obj = {};
                obj.StudentAcademicYearMappingId = data[0].StudentAcademicYearMappingId;
                obj.FirstName = data[0].FirstName;
                obj.LastName = data[0].LastName;
                obj.MiddleName = data[0].MiddleName;
                obj.RollNo = data[0].RollNo;
                obj.SchoolSrNo = data[0].SchoolSrNo;
                obj.FatherName = data[0].FatherName;
                obj.MotherName = data[0].MotherName;
                obj.ClassName = data[0].ClassName;
                obj.BirthDate = data[0].BirthDate;
                obj.DateOfAdmission = data[0].DateOfAdmission;
                obj.UserProfileImage = data[0].UserProfileImage;
                obj.TotalDays = data[0].TotalDays;
                obj.PresentDays = data[0].PresentDays;
                obj[keyName] = data;
                // obj.AssessmentData = data
                groupByKeyArray.push(obj);
            });
            return groupByKeyArray;
        }
    } catch (error) {
        await db.ReportCardHistory.update(
            {
                Status: enums.ReportCardStatus.Failed.value,
            },
            {
                where: {
                    Id: reportCardHistoryId,
                },
            }
        );
        common.throwException(error, res);
    }
}

function generateAcademicTable(
    dataArray,
    title,
    eightGradeScale = [],
    type,
    ShowGradeAndMarks = 1,
    columnOptions = {},
    isNonEducational = false
) {
    return new Promise((resolve, reject) => {
        try {
            let table = '';

            table += `<div class="row mt-3">
                        <div class="col-12">
                            <div class="text-center pt-2">
                                <h5>${title}</h5>
                            </div>
                            <table class ="test" style="width:100%";>`;

            // if (type == enums.SubjectPreference.NonEducational) {

            if (isNonEducational == true) {
                if (ShowGradeAndMarks == 2) {
                    table += `<tr>
                    <th class="text-center">Sr No.</th>
                    <th class="text-center">Subject</th>
                    <th class="text-center">Max Marks</th>
                    <th class="text-center">Obtained Marks</th>
                    </tr>`;
                } else if (ShowGradeAndMarks == 3) {
                    table += `<tr>
                    <th class="text-center">Sr No.</th>
                    <th class="text-center">Subject</th>
                    <th class="text-center">Grade</th>
                    </tr>`;
                } else {
                    table += `<tr>
                    <th class="text-center">Sr No.</th>
                    <th class="text-center">Subject</th>
                    <th class="text-center">Max Marks</th>
                    <th class="text-center">Obtained Marks</th>
                    <th class="text-center">Grade</th>
                    </tr>`;
                }
            } else {
                if (ShowGradeAndMarks == 2) {
                    table += `<tr>
                        <th rowspan="2" class="text-center">Sr No.</th>
                        <th rowspan="2" class="text-center">Subject</th>
                        <th colspan="2" class="text-center">Max Marks</th>
                        <th colspan="2" class="text-center">Obtained Marks</th>
                        <th rowspan="2" class="text-center">Total</th>
                        </tr>
                    <tr>
                        <td class="text-center"><b>Theory</b></td>
                        <td class="text-center"><b>Practical/Oral</b></td>
                        <td class="text-center"><b>Theory</b></td>
                        <td class="text-center"><b>Practical/Oral</b></td>
                    </tr>`;
                } else if (ShowGradeAndMarks == 3) {
                    table += `<tr>
                        <th class="text-center">Sr No.</th>
                        <th class="text-center">Subject</th>
                        <th class="text-center">Grade</th>
                        </tr`;
                } else {
                    table += `<tr>
                        <th rowspan="2" class="text-center">Sr No.</th>
                        <th rowspan="2" class="text-center">Subject</th>
                        <th colspan="2" class="text-center">Max Marks</th>
                        <th colspan="2" class="text-center">Obtained Marks</th>
                        <th rowspan="2" class="text-center">Total</th>
                        <th rowspan="2" class="text-center">Grade</th>
                        </tr>
                    <tr>
                        <td class="text-center"><b>Theory</b></td>
                        <td class="text-center"><b>Practical/Oral</b></td>
                        <td class="text-center"><b>Theory</b></td>
                        <td class="text-center"><b>Practical/Oral</b></td>
                    </tr>`;
                }
            }

            const renderDistinction = (subject, percentage) => {
                if (
                    subject.SubjectType == enums.SubjectType.Compulsory.value &&
                    (columnOptions?.ShowDistinction == enums.ShowDistinctionOptions.Both.value ||
                        columnOptions?.ShowDistinction == enums.ShowDistinctionOptions.OnlyCompulsory.value)
                ) {
                    if (percentage > 75) {
                        return 'D';
                    }
                    return '';
                } else if (
                    subject.SubjectType == enums.SubjectType.Optional.value &&
                    (columnOptions?.ShowDistinction == enums.ShowDistinctionOptions.Both.value ||
                        columnOptions?.ShowDistinction == enums.ShowDistinctionOptions.OnlyOptional.value)
                ) {
                    if (percentage > 75) {
                        return 'D';
                    }
                    return '';
                }
                return '';
            };

            var subjectTypeMap = {};
            var hasMultipleTypes = {};
            var subjectTypeNameMap ={};

            if (isNonEducational == true) {
            dataArray.forEach(row => {
                if (!subjectTypeMap[row.SubjectId]) {
                    subjectTypeMap[row.SubjectId] = new Set();
                }
                subjectTypeMap[row.SubjectId].add(row.SubjectType);
            });

            Object.keys(subjectTypeMap).forEach(subjectId => {
                hasMultipleTypes[subjectId] = subjectTypeMap[subjectId].size > 1;
            });
            enums.SubjectType.enums.forEach(enumItem => {
            subjectTypeNameMap[enumItem.value] = enumItem.key;
            });
            }            

            dataArray.forEach((row, index) => {
                let totals = {
                    TheoryTotalMarks:
                        _.sumBy(row.MarksData, function (o) {
                            return Math.round(o.TheoryTotalMarks);
                        }) ?? 0,
                    PracticalTotalMarks:
                        _.sumBy(row.MarksData, function (o) {
                            return Math.round(o.PracticalTotalMarks);
                        }) ?? 0,
                    TheoryAchievedMarks:
                        _.sumBy(row.MarksData, function (o) {
                            return Math.round(o.TheoryAchievedMarks);
                        }) ?? 0,
                    PracticalAchievedMarks:
                        _.sumBy(row.MarksData, function (o) {
                            return Math.round(o.PracticalAchievedMarks);
                        }) ?? 0,
                    TotalMarks:
                        _.sumBy(row.MarksData, function (o) {
                            return Math.round(o.TheoryTotalMarks);
                        }) +
                            _.sumBy(row.MarksData, function (o) {
                                return Math.round(o.PracticalTotalMarks);
                            }) || 0,
                    TotalAchieved:
                        _.sumBy(row.MarksData, function (o) {
                            return Math.round(o.TheoryAchievedMarks);
                        }) +
                            _.sumBy(row.MarksData, function (o) {
                                return Math.round(o.PracticalAchievedMarks);
                            }) || 0,
                };

                let subjectPercentage = 0;
                let grade = eightGradeScale.find((g) => {
                    // if(type == enums.SubjectPreference.NonEducational){
                    if (isNonEducational == true) {
                        subjectPercentage = (totals.TheoryAchievedMarks / totals.TheoryTotalMarks) * 100;
                    } else {
                        subjectPercentage =
                            ((totals.TheoryAchievedMarks + totals.PracticalAchievedMarks) /
                                (totals.TheoryTotalMarks + totals.PracticalTotalMarks)) *
                            100;
                    }
                    subjectPercentage = Math.round(subjectPercentage);
                    if (subjectPercentage >= g.Start && subjectPercentage <= g.End) {
                        return g;
                    }
                    return false;
                });

                // if (type == enums.SubjectPreference.NonEducational) {
                if (isNonEducational == true) {
                    table += `
                    <tr>
                        <td class="text-center">${index + 1}</td>
                        <td class="text-center">${row.SubjectName ?? '-'}${hasMultipleTypes[row.SubjectId] ? ` (${subjectTypeNameMap[row.SubjectType]})` : ''}</td>`;
                    if (ShowGradeAndMarks == 1 || ShowGradeAndMarks == 2) {
                        table += `<td class="text-center">${totals?.TheoryTotalMarks}</td>
                        <td class="text-center">${totals?.TheoryAchievedMarks}</td>`;
                    }
                    if (ShowGradeAndMarks == 1 || ShowGradeAndMarks == 3) {
                        table += `<td class="text-center">${grade?.Name ?? '-'}</td>`;
                    }
                    table += `</tr>`;
                } else {
                    table += `
                    <tr>
                        <td class="text-center">${index + 1}</td>
                        <td class="text-center">${row.SubjectName ?? '-'}</td>`;
                    if (ShowGradeAndMarks == 1 || ShowGradeAndMarks == 2) {
                        table += `<td class="text-center">${totals?.TheoryTotalMarks}</td>
                        <td class="text-center">${totals?.PracticalTotalMarks}</td>
                        <td class="text-center">${totals?.TheoryAchievedMarks}</td>
                        <td class="text-center">${totals?.PracticalAchievedMarks}</td>
                        <td class="text-center">${totals?.TotalAchieved} ${renderDistinction(row, subjectPercentage)}</td>`;
                    }
                    if (ShowGradeAndMarks == 1 || ShowGradeAndMarks == 3) {
                        table += `<td class="text-center">${grade?.Name ?? '-'}</td>`;
                    }
                    table += `</tr>`;
                }
            });

            let grandTotal = {
                TheoryTotalMarks: 0,
                PracticalTotalMarks: 0,
                TheoryAchievedMarks: 0,
                PracticalAchievedMarks: 0,
                TotalMarks: 0,
                TotalAchieved: 0,
            };
            if (dataArray?.length > 0) {
                grandTotal = {
                    TheoryTotalMarks:
                        _.sumBy(dataArray, ({ MarksData }) =>
                            _.sumBy(MarksData, function (o) {
                                return Math.round(o.TheoryTotalMarks);
                            })
                        ) ?? 0,
                    PracticalTotalMarks:
                        _.sumBy(dataArray, ({ MarksData }) =>
                            _.sumBy(MarksData, function (o) {
                                return Math.round(o.PracticalTotalMarks);
                            })
                        ) ?? 0,
                    TheoryAchievedMarks:
                        _.sumBy(dataArray, ({ MarksData }) =>
                            _.sumBy(MarksData, function (o) {
                                return Math.round(o.TheoryAchievedMarks);
                            })
                        ) ?? 0,
                    PracticalAchievedMarks:
                        _.sumBy(dataArray, ({ MarksData }) =>
                            _.sumBy(MarksData, function (o) {
                                return Math.round(o.PracticalAchievedMarks);
                            })
                        ) ?? 0,
                    TotalMarks:
                        _.sumBy(
                            dataArray,
                            ({ MarksData }) =>
                                _.sumBy(MarksData, function (o) {
                                    return Math.round(o.TheoryTotalMarks);
                                }) +
                                _.sumBy(MarksData, function (o) {
                                    return Math.round(o.PracticalTotalMarks);
                                })
                        ) ?? 0,
                    TotalAchieved:
                        _.sumBy(
                            dataArray,
                            ({ MarksData }) =>
                                _.sumBy(MarksData, function (o) {
                                    return Math.round(o.TheoryAchievedMarks);
                                }) +
                                _.sumBy(MarksData, function (o) {
                                    return Math.round(o.PracticalAchievedMarks);
                                })
                        ) ?? 0,
                };
            }

            let overallGrade = eightGradeScale.find((g) => {
                let percentage = 0;
                // if(type == enums.SubjectPreference.NonEducational){
                if (isNonEducational == true) {
                    percentage = (grandTotal.TheoryAchievedMarks / grandTotal.TheoryTotalMarks) * 100;
                } else {
                    percentage =
                        ((grandTotal.TheoryAchievedMarks + grandTotal.PracticalAchievedMarks) /
                            (grandTotal.TheoryTotalMarks + grandTotal.PracticalTotalMarks)) *
                        100;
                }
                percentage = Math.round(percentage);
                if (percentage >= g.Start && percentage <= g.End) {
                    return g;
                }
                return false;
            });

            if (type == enums.SubjectType.Additional) {
                table += `<tr>
                    <td class="text-right"></td>
                    <td colspan="2" class="text-center"><b>Result: ${overallGrade?.Name == 'E' ? 'Fail' : 'Pass'}</b></td>`;
            
                if (ShowGradeAndMarks == 1) {
                    table += `<td class="text-center"></td>
                    <td class="text-center"></td>
                    <td class="text-center"></td>
                    <td class="text-center"></td>
                    <td class="text-center"></td>`;
                } else {
                    table += `<td class="text-center"></td>`;
                }   
            
                table += `</tr>`;
            }
            
            table += `<tr>
            <td class="text-right"></td>
            <td class="text-center">GRAND TOTAL</td>`;
            
            // else if (type == enums.SubjectPreference.NonEducational) {
            if (isNonEducational == true) {
                if (ShowGradeAndMarks == 1 || ShowGradeAndMarks == 2) {
                    table += `<td class="text-center"><b>${grandTotal?.TheoryTotalMarks}</b></td>
                    <td class="text-center"><b>${grandTotal?.TheoryAchievedMarks}</b></td>`;
                }
                if (ShowGradeAndMarks == 1 || ShowGradeAndMarks == 3) {
                    table += `<td class="text-center"><b>${overallGrade?.Name || '-'}</b></td>`;
                }
            } else {
                if (ShowGradeAndMarks == 1 || ShowGradeAndMarks == 2) {
                    table += `<td class="text-center"><b>${grandTotal?.TheoryTotalMarks}</b></td>
                    <td class="text-center"><b>${grandTotal?.PracticalTotalMarks}</b></td>
                    <td class="text-center"><b>${grandTotal?.TheoryAchievedMarks}</b></td>
                    <td class="text-center"><b>${grandTotal?.PracticalAchievedMarks}</b></td>
                    <td class="text-center"><b>${grandTotal?.TotalAchieved}</b></td>`;
                }
                if (ShowGradeAndMarks == 1 || ShowGradeAndMarks == 3) {
                    table += `<td class="text-center"><b>${overallGrade?.Name || '-'}</b></td>`;
                }
            }
            
            table += `</tr>
                </table>
            </div>
            </div>`;
            

            resolve(table);
        } catch (err) {
            reject(err);
        }
    });
}

function generateExamTable(dataArray, ExamTypeDetails, title, eightGradeScale = [], type) {
    return new Promise((resolve, reject) => {
        try {
            dataArray.forEach((sub) => {
                sub.TheoryTotalMarks =
                    _.sumBy(sub.ExamWiseData, function (o) {
                        return Math.round(o.TheoryTotalMarks);
                    }) ?? 0;
                sub.TheoryTotalAchieved =
                    _.sumBy(sub.ExamWiseData, function (o) {
                        return Math.round(o.TheoryAchievedMarks);
                    }) ?? 0;
                sub.PracticalTotalMarks =
                    _.sumBy(sub.ExamWiseData, function (o) {
                        return Math.round(o.PracticalTotalMarks);
                    }) ?? 0;
                sub.PracticalTotalAchieved =
                    _.sumBy(sub.ExamWiseData, function (o) {
                        return Math.round(o.PracticalAchievedMarks);
                    }) ?? 0;
            });

            let table = `<div class="row mt-3">
            <div class="col-12">
                <div class="text-center pt-2">
                    <h5>${title}</h5>
                </div>
                <table style="width:100%">
                    <tr>
                        <th class="text-center" rowspan="2">Sr No.</th>
                        <th class="text-center" rowspan="2">Subject</th>`;

            ExamTypeDetails.forEach((etd) => {
                table += `<th class="text-center" colspan="2">${etd.CustomColumnName}</th>`;
            });
            table += `<th class="text-center" rowspan="2">Total</th>
            </tr>`;

            table += `<tr>`;
            ExamTypeDetails.forEach((etd) => {
                let SubExam = [];
                dataArray.forEach((sub) => {
                    let filteredData = sub.ExamWiseData.filter((se) => se.ExamTypeId == etd.Id);
                    SubExam.push(...SubExam, ...filteredData);
                });

                //

                let TheoryMark = Math.max(...SubExam.map((o) => o.TheoryTotalMarks)) ?? 0;
                let PracticalMark = Math.max(...SubExam.map((o) => o.PracticalTotalMarks)) ?? 0;
                table += `<th class="text-center">T(${TheoryMark == 0 ? '-' : TheoryMark})</th>
                <th class="text-center">P(${PracticalMark == 0 ? '-' : PracticalMark})</th>`;
            });
            table += `</tr>`;
            var subjectTypeMap = {};
            var hasMultipleTypes = {};
            var subjectTypeNameMap = {};

            if(type == enums.SubjectPreference.NonEducational){
                dataArray.forEach(sub => {
                    if (!subjectTypeMap[sub.SubjectId]) {
                        subjectTypeMap[sub.SubjectId] = new Set();
                    }
                    subjectTypeMap[sub.SubjectId].add(sub.SubjectType);
                });

                Object.keys(subjectTypeMap).forEach(subjectId => {
                    hasMultipleTypes[subjectId] = subjectTypeMap[subjectId].size > 1;
                });
                enums.SubjectType.enums.forEach(enumItem => {
                subjectTypeNameMap[enumItem.value] = enumItem.key;
                });
            }
            dataArray.forEach((sub, index) => {
                table += `
                <tr>
                    <td class="text-center">${index + 1}</td>
                    <td class="text-center">${sub.SubjectName}${hasMultipleTypes[sub.SubjectId] ? ` (${subjectTypeNameMap[sub.SubjectType]})` : ''}</td>`;

                ExamTypeDetails.forEach((etd) => {
                    let SubjectExam = sub.ExamWiseData.find((se) => se.ExamTypeId == etd.Id);
                    let SubjectTheory = SubjectExam?.TheoryAchievedMarks ? SubjectExam.TheoryAchievedMarks : 0;
                    let SubjectPractical = SubjectExam?.PracticalAchievedMarks ? SubjectExam.PracticalAchievedMarks : 0;
                    table += `<td class="text-center">${SubjectTheory}</td>
                    <td class="text-center">${SubjectPractical}</td>`;
                });
                // let SubjectTheoryTotal = _.sumBy(sub.ExamWiseData, function(o) { return Math.round(o.TheoryAchievedMarks); }) ?? 0;
                // let SubjectPracticalTotal = _.sumBy(sub.ExamWiseData, function(o) { return Math.round(o.PracticalAchievedMarks); }) ?? 0;
                table += `<td class="text-center">${sub.TheoryTotalAchieved + sub.PracticalTotalAchieved}</td>`;
                table += `</tr>`;
            });

            table += `<tr>
                <td class="text-center"></td>
                <td class="text-center">GRAND TOTAL</th>`;

            ExamTypeDetails.forEach((etd) => {
                let exams = [];
                dataArray.forEach((sub) => {
                    let subjectExam = sub.ExamWiseData.find((se) => se.ExamTypeId == etd.Id);
                    if (subjectExam) exams.push({ ...subjectExam, SubjectId: sub.SubjectId, SubjectName: sub.SubjectName });
                });

                let TheoryTotalAchived = _.sumBy(exams, 'TheoryAchievedMarks') ?? 0;
                let PracticalTotalAchived = _.sumBy(exams, 'PracticalAchievedMarks') ?? 0;

                table += `<td class="text-center"><b>${TheoryTotalAchived == 0 ? 0 : TheoryTotalAchived}</b></td>
                <td class="text-center"><b>${PracticalTotalAchived == 0 ? 0 : PracticalTotalAchived}</b></td>`;
            });

            let TheoryGrandTotal =
                _.sumBy(dataArray, function (o) {
                    return Math.round(o.TheoryTotalAchieved);
                }) ?? 0;
            let PracticalGrandTotal =
                _.sumBy(dataArray, function (o) {
                    return Math.round(o.PracticalTotalAchieved);
                }) ?? 0;

            table += `<td class="text-center"><b>${TheoryGrandTotal + PracticalGrandTotal}</b></td></tr>`;

            table += `</table>
                </div>
            </div>`;

            resolve(table);
        } catch (err) {
            reject(err);
        }
    });
}
//Get all Report Card History
exports.GetAllReportCard = async function (req, res) {
    try {
        let responseData = await db.ReportCardHistory.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            include: [
                {
                    model: db.ReportCardConfig,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('ReportCardConfig.Title'), 'ReportCardConfigTitle']],
            },
            order: [['Id', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.ReportCardHistory,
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
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Download Report Card ZIP
exports.DownloadReportCard = async function (req, res) {
    try {
        let dbReportCardHistory = await db.ReportCardHistory.findOne({
            where: {
                Id: Number(req.params.reportCardHistoryId),
            },
        });

        if (dbReportCardHistory.Status != enums.ReportCardStatus.Generated.value)
            return res.json({
                error: con.REPORT_CARD_GENERATE_IN_PROGRESS,
                status: HttpStatusCode.CONFLICT,
            });

        var file = config.docRootDir + '/report-cards/' + dbReportCardHistory.FileName;

        if (!fs.existsSync(file))
            return res.json({
                error: con.REPORT_CARD_DOWNLOAD_NO_FILE_FOUND,
                status: HttpStatusCode.CONFLICT,
            });

        var filename = path.basename(file);
        var mimetype = mime.lookup(file);
        res.setHeader('Content-disposition', 'attachment; filename=' + filename);
        res.setHeader('Content-type', mimetype);
        var fileStream = fs.createReadStream(file);
        fileStream.pipe(res);
    } catch (error) {
        common.throwException(error, res);
    }
};

// delete - ReportCardConfig
exports.DeleteReportCardConfig = async function (req, res) {
    try {
        let reportCardConfig = await db.ReportCardConfig.findOne({
            where: {
                Id: req.body.ReportCardConfigId,
                IsDeleted: false,
            },
        });
        if (!reportCardConfig) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Not Found',
            });
        }
        reportCardConfig.set({
            IsDeleted: true,
            UpdatedBy: req.token.UserId,
            UpdatedOn: await common.getDate(),
        });

        await reportCardConfig.save();
        auditLog.addAuditLogs(
            AuditModules.ReportCardConfig,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            reportCardConfig.dataValues,
            reportCardConfig.dataValues.Title
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: con.REPORT_CARD_CONFIG_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
exports.GetReportCardConfigAllBackgroundImages = async function (req, res) {
    try {
        const dbReportCardConfig = await db.ReportCardConfig.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                BackgroundURL: { $ne: null },
            },
            attributes: [[Sequelize.fn('MAX', Sequelize.col('Id')), 'Id'], 'BackgroundURL'],
            order: [[Sequelize.col('Id'), 'DESC']],
            group: ['BackgroundURL'],
            limit: 1,
        });

        let BackgroundURLArray = dbReportCardConfig.map((i) => i.BackgroundURL);

        return res.json({
            status: HttpStatusCode.OK,
            data: BackgroundURLArray,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
