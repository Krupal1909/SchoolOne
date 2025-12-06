var HttpStatusCode = require('http-status-codes');
const excelJS = require('exceljs');
const handlebars = require('handlebars');
const fs = require('fs');
const puppeteer = require('puppeteer');
const db = require('../../models');
var con = require('../../constant');
const Sequelize = require('sequelize');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const config = require('../../config.json');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');

const examSetReportModel = {
    ExamIdSet1: 'required',
};

// download Exam report - Image
exports.DownloadImageExamSetWeeklyReport = async function (req, res) {
    var browser, page;
    try {
        let data = await getExamReportData(req);
        if (!data) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }
        if (data.status !== HttpStatusCode.OK) {
            return res.status(data.status).json({
                status: data.status,
                data: data.data,
            });
        }

        var html = await common.readFileAsync(__dirname + '/exam-report.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        var htmlToSend = template(data.dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend);
        let content = await page.$('html');
        let imageBuffer = await content.screenshot({ omitBackground: true });
        await page.close();
        await browser.close();
        res.writeHead(200, {
            'Content-Type': 'image/png',
            'Content-Length': imageBuffer.length,
            'Content-disposition': 'attachment;',
        });
        auditLog.addAuditLogs(
            AuditModules.ExamReport,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        res.end(imageBuffer);
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
};

// download Exam report - Excel
exports.DownloadExcelExamSetWeeklyReport = async function (req, res) {
    try {
        let data = await getExamReportData(req);
        if (!data) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }
        if (data.status !== HttpStatusCode.OK) {
            return res.status(data.status).json({
                status: data.status,
                data: data.data,
            });
        }

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Exam Set Report'); // New Worksheet

        /*TITLE*/
        worksheet.mergeCells('A1', 'H2');
        worksheet.getCell(`A1`).alignment = { horizontal: 'center', vertical: 'middle', font: 14 };
        worksheet.getCell(`A1`).font = {
            name: 'Arial',
            family: 2,
            bold: false,
            size: 16,
        };
        worksheet.getCell('C1').value = data.dataToReplace.ExamType + ' - ' + data.dataToReplace.ExamName;

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(4).font = { bold: true };
        worksheet.getRow(4).values = ['Location', 'Board', 'Class', 'Section', 'Subject(s)', 'Exam Type', 'Exam Set-1'];
        worksheet.getRow(5).values = [
            data.dataToReplace.LocationName,
            data.dataToReplace.BoardName,
            data.dataToReplace.ClassName,
            data.dataToReplace.SectionName,
            data.dataToReplace.SubjectName,
            data.dataToReplace.Exam1Type,
            data.dataToReplace.Exam1Date + ' (' + data.dataToReplace.Exam1Name + ')',
            // data.dataToReplace.Exam2Date +  ' (' + data.dataToReplace.Exam2Name + ')' ,
            // data.dataToReplace.Exam2Date + (data.dataToReplace.Exam2Name ? ' (' + data.dataToReplace.Exam2Name + ')' : '')

        ];
        worksheet.getRow(4).alignment = { vertical: 'middle', horizontal: 'center' };
        worksheet.getRow(5).alignment = { vertical: 'middle', horizontal: 'center' };

        /*Column headers*/
        let subjectHeaders = [];
        data.dbExamMarks[0].dataValues.ExamMarkSubjectData.forEach((examMarkSub) => {
            subjectHeaders.push(
                examMarkSub.dataValues.SubjectName +
                '\n(TM : ' +
                examMarkSub.dataValues.TotalMarks +
                ', PM : ' +
                examMarkSub.dataValues.PassingMarks +
                ')'
            );
        });
        worksheet.getRow(8).values = [
            'Sr No',
            'Student Name',
            'Total' +
            '\n(TM : ' +
            data.dbExamMarks[0].dataValues.TotalMarks +
            ', PM : ' +
            data.dbExamMarks[0].dataValues.PassingMarks +
            ')',
            ...subjectHeaders,
        ];
        worksheet.getRow(8).font = { bold: true };
        worksheet.getRow(8).height = 40;
        worksheet.getRow(8).alignment = { vertical: 'middle', horizontal: 'center' };

        let dateColumns = [];
        for (let i = 0; i < data.dbExamMarks[0].dataValues.ExamMarkSubjectData.length; i++) {
            dateColumns.push({ key: 'Date_' + i.toString() });
        }
        // Column for data in excel. key must match data key
        worksheet.columns = [{ key: 'SrNo' }, { key: 'StudentName' }, { key: 'Total' }, ...dateColumns];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.key.length < 12 ? 12 : column.key.length + 2;
        });

        // Dump all the data into Excel
        let counter = 1;
        data.dbStudentAcademicYearMapping.forEach((item) => {
            let firstName = item.dataValues.FirstName ?? '';
            let lastName = item.dataValues.LastName ?? '';
            let name = firstName + ` ` + lastName;
            let dateFields = {};
            item.dataValues.ExamSubmitted.ExamMarkSubjectData.forEach((markData, ind) => {
                dateFields['Date_' + ind] = markData['AchievedMarks'];
            });
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            let row = worksheet.addRow({
                SrNo: counter,
                StudentName: name,
                Total: item.dataValues.ExamSubmitted.AchievedMarks,
                ...dateFields,
            });
            row.alignment = { horizontal: 'center', vertical: 'middle' };

            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment;');

        auditLog.addAuditLogs(
            AuditModules.ExamReport,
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

async function getExamReportData(req) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, examSetReportModel);
        if (!isValidate)
            return {
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            };

        let examIds = [Number(req.body.ExamIdSet1)];
        if (req.body.ExamIdSet2 && Number(req.body.ExamIdSet2)) {
            examIds.push(Number(req.body.ExamIdSet2));
        }
        let examMarkCond = {
            ExamId: { $in: examIds },
        };

        // get exam mark of student
        let dbExamMarks = await db.ExamMark.findAll({
            where: examMarkCond,
            include: [
                {
                    model: db.Exam,
                    attributes: ['Id'],
                    include: [
                        {
                            model: db.ExamType,
                            attributes: ['Id'],
                        },
                        {
                            model: db.Class,
                            attributes: ['Id'],
                        },
                        {
                            model: db.Location,
                            attributes: ['Id'],
                        },
                    ],
                },
                {
                    model: db.WorkFlowStatus,
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatus.Name'), 'WorkFlowStatusName'],
                    [Sequelize.literal('Exam.Name'), 'ExamName'],
                    [Sequelize.literal('Exam.Date'), 'ExamDate'],
                    [Sequelize.literal('Exam.CreatedOn'), 'AssignedDate'],
                    [Sequelize.literal('Exam.TotalMarks'), 'TotalMarks'],
                    [Sequelize.literal('Exam.PassingMarks'), 'PassingMarks'],
                    [Sequelize.col('Exam.ExamType.Name'), 'ExamTypeName'],
                    [Sequelize.col('Exam.Class.Name'), 'ClassName'],
                    [Sequelize.col('Exam.Location.Name'), 'LocationName'],
                ],
            },
        });

        // get exam mark subject mapping data
        let examSubCond = {
            ExamMarkId: { $in: dbExamMarks.map((e) => e.Id) },
        };
        if (req.body.SubjectIds && req.body.SubjectIds.length != 0) {
            examSubCond.SubjectId = { $in: req.body.SubjectIds };
        }
        let examMarkSubjects = await db.ExamMarkSubjectMapping.findAll({
            where: examSubCond,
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
        dbExamMarks.forEach((data) => {
            data.dataValues.ExamMarkSubjectData = examMarkSubjects.filter((e) => e.ExamMarkId == data.Id);
            data.dataValues.ExamMarkSubjectData = data.dataValues.ExamMarkSubjectData.sort((a, b) => a.SubjectId - b.SubjectId);
            if (data.dataValues.AttachmentJson) {
                data.dataValues.AttachmentJson = JSON.parse(data.dataValues.AttachmentJson);
            }
        });

        // get section and subject wise student year mappings
        let stuAcaYearMappingCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            ClassId: Number(req.body.ClassId),
            LocationId: Number(req.body.LocationId),
        };

        if (req.body.SectionId && Number(req.body.SectionId)) {
            req.body.SectionIds = [req.body.SectionId];
        }
        let stuAcaYearMappingIds = [];
        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                SectionId: { $in: req.body.SectionIds },
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: stuAcaYearMappingCond,
                    required: true,
                },
                {
                    model: db.Section,
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
        });
        let studentAcademicYearSubjectMappingCond = {};
        if (req.body.SubjectIds && req.body.SubjectIds.length != 0) {
            studentAcademicYearSubjectMappingCond.SubjectId = { $in: req.body.SubjectIds };
            stuAcaYearMappingIds = dbStudentAcademicYearSectionMapping.map((e) => e.StudentAcademicYearMappingId);
        }
        let dbStudentAcademicYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            where: studentAcademicYearSubjectMappingCond,
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: stuAcaYearMappingCond,
                    required: true,
                },
                {
                    model: db.Subject,
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Subject.Name'), 'SubjectName']],
            },
        });
        if (dbStudentAcademicYearSectionMapping.length > 0 && dbStudentAcademicYearSubjectMapping.length > 0) {
            stuAcaYearMappingIds = await common.getSameValuesFromArrays([
                dbStudentAcademicYearSectionMapping.map((e) => e.StudentAcademicYearMappingId),
                dbStudentAcademicYearSubjectMapping.map((e) => e.StudentAcademicYearMappingId),
            ]);
        }
        // get board names
        let boardNames = (await db.Board.findAll({
            where: {
                Id: { $in: req.body.BoardIds },
            },
        })).map((e) => e.Name);

        // get student year mapping data
        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: {
                Id: { $in: stuAcaYearMappingIds },
                IsActive: true,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.Class,
                    attributes: ['Id'],
                },
                {
                    model: db.Location,
                    attributes: ['Id'],
                },
                {
                    model: db.Student,
                    attributes: ['Id'],
                    required: true,
                    where: {
                        BoardId: { $in: req.body.BoardIds },
                        IsDeleted: false,
                        IsStudentLeft: false,
                        // IsInActive: false,
                        BranchId: Number(req.token.BranchId),
                    },
                    include: [
                        {
                            model: db.Board,
                            attributes: ['Id'],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('Class.Name'), 'ClassName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                    [Sequelize.literal('Student.UserId'), 'UserId'],
                    [Sequelize.literal('Student.FirstName'), 'FirstName'],
                    [Sequelize.literal('Student.LastName'), 'LastName'],
                    [Sequelize.col('Student.Board.Name'), 'BoardName'],
                ],
            },
        });

        if (dbStudentAcademicYearMapping.length == 0 || dbExamMarks.length == 0) {
            return {
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            };
        }

        dbStudentAcademicYearMapping = dbStudentAcademicYearMapping.sort((a, b) =>
            a.dataValues.FirstName > b.dataValues.FirstName ? 1 : b.dataValues.FirstName > a.dataValues.FirstName ? -1 : 0
        );

        let examSet1Details = {}
            // examSet2Details = {};

        // OLD : According To Exam Set-1 And Exam Set-2
        // map exam mark with student list
        // for (let i = 0; i < dbStudentAcademicYearMapping.length; i++) {
        //     let studentExamSet1Marks = dbExamMarks.find(
        //         (e) => dbStudentAcademicYearMapping[i].Id == e.StudentYearMappingId && e.ExamId == Number(req.body.ExamIdSet1)
        //     );
        //     let studentExamSet2Marks = dbExamMarks.find(
        //         (e) => dbStudentAcademicYearMapping[i].Id == e.StudentYearMappingId && e.ExamId == Number(req.body.ExamIdSet2)
        //     );

        //     if (studentExamSet1Marks) {
        //         examSet1Details.Date = studentExamSet1Marks.dataValues.ExamDate;
        //         examSet1Details.ExamName = studentExamSet1Marks.dataValues.ExamName;
        //         examSet1Details.ExamType = studentExamSet1Marks.dataValues.ExamTypeName;
        //     }
        //     if (studentExamSet2Marks) {
        //         examSet2Details.Date = studentExamSet2Marks.dataValues.ExamDate;
        //         examSet2Details.ExamName = studentExamSet2Marks.dataValues.ExamName;
        //         examSet2Details.ExamType = studentExamSet2Marks.dataValues.ExamTypeName;
        //     }

        //     // set exam mark data with color code
        //     if (studentExamSet1Marks || studentExamSet2Marks) {
        //         let studentExamMarks;
        //         if (studentExamSet1Marks && !studentExamSet2Marks) {
        //             studentExamMarks = studentExamSet1Marks;
        //         } else if (!studentExamSet1Marks && studentExamSet2Marks) {
        //             studentExamMarks = studentExamSet2Marks;
        //         } else if (studentExamSet1Marks && studentExamSet2Marks) {
        //             if (studentExamSet1Marks.dataValues.AchievedMarks && !studentExamSet2Marks.dataValues.AchievedMarks) {
        //                 studentExamMarks = studentExamSet1Marks;
        //             } else if (studentExamSet2Marks.dataValues.AchievedMarks && !studentExamSet1Marks.dataValues.AchievedMarks) {
        //                 studentExamMarks = studentExamSet2Marks;
        //             } else if (studentExamSet2Marks.dataValues.AchievedMarks && studentExamSet1Marks.dataValues.AchievedMarks) {
        //                 if (studentExamSet1Marks.dataValues.ExamMarkSubjectData.length >= 1) {
        //                     studentExamMarks = studentExamSet1Marks;
        //                 } else {
        //                     studentExamMarks = studentExamSet2Marks;
        //                 }
        //             } else {
        //                 studentExamMarks = studentExamSet1Marks;
        //             }
        //         }

        //         let examSubjectData = studentExamMarks.dataValues.ExamMarkSubjectData ?? [];
        //         await examSubjectData.forEach(async (subMark) => {
        //             if (!subMark.dataValues.AchievedMarks && subMark.dataValues.AchievedMarks != 0) {
        //                 subMark.dataValues.ColorCode = '#FFCCCB';
        //                 subMark.dataValues.AchievedMarks = '-';
        //             } else if (!subMark.dataValues.AchievedMarks && subMark.dataValues.AchievedMarks == 0) {
        //                 subMark.dataValues.ColorCode = '#FEFEBE';
        //             } else if ((await common.getPercentageType2(subMark.dataValues.AchievedMarks, subMark.dataValues.TotalMarks)) > 70) {
        //                 subMark.dataValues.ColorCode = '#9ccc9c';
        //             } else if ((await common.getPercentageType2(subMark.dataValues.AchievedMarks, subMark.dataValues.TotalMarks)) <= 70) {
        //                 subMark.dataValues.ColorCode = '#FEFEBE';
        //             } else {
        //                 subMark.dataValues.AchievedMarks = 'Not Reviewed';
        //                 subMark.dataValues.ColorCode = '#92DFF3';
        //             }
        //         });

        //         if (
        //             !studentExamMarks.dataValues.AchievedMarks &&
        //             studentExamMarks.dataValues.AchievedMarks != 0 &&
        //             studentExamMarks.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_NOT_ATTEMPTED
        //         ) {
        //             studentExamMarks.dataValues.ColorCode = '#FFCCCB';
        //             studentExamMarks.dataValues.AchievedMarks = 'Absent';
        //         } else if (
        //             (await common.getPercentageType2(studentExamMarks.dataValues.AchievedMarks, studentExamMarks.dataValues.TotalMarks)) >
        //             70
        //         )
        //             studentExamMarks.dataValues.ColorCode = '#9ccc9c';
        //         else if (
        //             (await common.getPercentageType2(studentExamMarks.dataValues.AchievedMarks, studentExamMarks.dataValues.TotalMarks)) <=
        //             70
        //         )
        //             studentExamMarks.dataValues.ColorCode = '#FEFEBE';
        //         else {
        //             studentExamMarks.dataValues.AchievedMarks = 'Not Reviewed';
        //             studentExamMarks.dataValues.ColorCode = '#92DFF3';
        //         }
        //         dbStudentAcademicYearMapping[i].dataValues.ExamSubmitted = studentExamMarks.dataValues;
        //     } else {
        //         dbStudentAcademicYearMapping[i].dataValues.ExamSubmitted = {
        //             ExamMarkSubjectData: [],
        //             ColorCode: '#FFCCCB',
        //             AchievedMarks: 'N/A',
        //         };
        //     }
        // }


        //Current: Accourding to 1 Exam Date
        for (let i = 0; i < dbStudentAcademicYearMapping.length; i++) {
            let studentExamSet1Marks = dbExamMarks.find(
                (e) => dbStudentAcademicYearMapping[i].Id == e.StudentYearMappingId && e.ExamId == Number(req.body.ExamIdSet1)
            );
        
            if (studentExamSet1Marks) {
                examSet1Details.Date = studentExamSet1Marks.dataValues.ExamDate;
                examSet1Details.ExamName = studentExamSet1Marks.dataValues.ExamName;
                examSet1Details.ExamType = studentExamSet1Marks.dataValues.ExamTypeName;
            }
        
            // Set exam mark data with color code
            if (studentExamSet1Marks) {
                let studentExamMarks = studentExamSet1Marks;
        
                let examSubjectData = studentExamMarks.dataValues.ExamMarkSubjectData ?? [];
                await examSubjectData.forEach(async (subMark) => {
                    if (!subMark.dataValues.AchievedMarks && subMark.dataValues.AchievedMarks != 0) {
                        subMark.dataValues.ColorCode = '#FFCCCB';
                        subMark.dataValues.AchievedMarks = '-';
                    } else if (!subMark.dataValues.AchievedMarks && subMark.dataValues.AchievedMarks == 0) {
                        subMark.dataValues.ColorCode = '#FEFEBE';
                    } else if ((await common.getPercentageType2(subMark.dataValues.AchievedMarks, subMark.dataValues.TotalMarks)) > 70) {
                        subMark.dataValues.ColorCode = '#9ccc9c';
                    } else if ((await common.getPercentageType2(subMark.dataValues.AchievedMarks, subMark.dataValues.TotalMarks)) <= 70) {
                        subMark.dataValues.ColorCode = '#FEFEBE';
                    } else {
                        subMark.dataValues.AchievedMarks = 'Not Reviewed';
                        subMark.dataValues.ColorCode = '#92DFF3';
                    }
                });
        
                if (
                    !studentExamMarks.dataValues.AchievedMarks &&
                    studentExamMarks.dataValues.AchievedMarks != 0 &&
                    studentExamMarks.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_NOT_ATTEMPTED
                ) {
                    studentExamMarks.dataValues.ColorCode = '#FFCCCB';
                    studentExamMarks.dataValues.AchievedMarks = 'Absent';
                } else if (
                    (await common.getPercentageType2(studentExamMarks.dataValues.AchievedMarks, studentExamMarks.dataValues.TotalMarks)) >
                    70
                )
                    studentExamMarks.dataValues.ColorCode = '#9ccc9c';
                else if (
                    (await common.getPercentageType2(studentExamMarks.dataValues.AchievedMarks, studentExamMarks.dataValues.TotalMarks)) <=
                    70
                )
                    studentExamMarks.dataValues.ColorCode = '#FEFEBE';
                else {
                    studentExamMarks.dataValues.AchievedMarks = 'Not Reviewed';
                    studentExamMarks.dataValues.ColorCode = '#92DFF3';
                }
                dbStudentAcademicYearMapping[i].dataValues.ExamSubmitted = studentExamMarks.dataValues;
            } else {
                dbStudentAcademicYearMapping[i].dataValues.ExamSubmitted = {
                    ExamMarkSubjectData: [],
                    ColorCode: '#FFCCCB',
                    AchievedMarks: 'N/A',
                };
            }
        }

        //For Display ExamSet-1 and ExamSet-2 In Excel Title 
        let examName;
        
        if (examSet1Details.ExamName) {
            examName = examSet1Details.ExamName;
        }
        
        // let examName;
        // if (examSet1Details.ExamName && !examSet2Details.ExamName) {
        //     examName = examSet1Details.ExamName;
        // }

        // if (examSet1Details.ExamName && examSet2Details.ExamName) {
        //     examName = examSet1Details.ExamName + " - " + examSet2Details.ExamName;
        // }


        let subjectNames = [];
        let dataToReplace = {};
        dataToReplace.Exam1Date = await common.getFromFormat(examSet1Details.Date, 'dd-mm-yyyy');
        // dataToReplace.Exam2Date = examSet2Details.Date ? await common.getFromFormat(examSet2Details.Date, 'dd-mm-yyyy') : '-';
        dataToReplace.Exam1Name = examSet1Details.ExamName;
        // dataToReplace.Exam2Name = examSet2Details.ExamName ? examSet2Details.ExamName : '';
        dataToReplace.ExamName = examName;
        dataToReplace.Exam1Type = examSet1Details.ExamType;
        // dataToReplace.Exam2Type = examSet2Details.ExamType;
        dataToReplace.ClassName = dbStudentAcademicYearMapping[0].dataValues.ClassName;
        dataToReplace.SectionName = dbStudentAcademicYearSectionMapping[0].dataValues.SectionName ?? '-';
        dataToReplace.LocationName = dbStudentAcademicYearMapping[0].dataValues.LocationName;
        dataToReplace.BoardName = boardNames.join(', ');
        dataToReplace.ExamType = dbExamMarks[0].dataValues.ExamTypeName;
        dataToReplace.StudentExamHeader =
            `<tr>
        <td class="border-0" width="30%"><strong>Student Name</strong></td>
        <td class="text-center border-0" width="20%"><strong>Total <br>(TM : ` +
            dbExamMarks[0].dataValues.TotalMarks +
            `, PM : ` +
            dbExamMarks[0].dataValues.PassingMarks +
            `)</strong></td>`;
        let width = 50 / dbExamMarks[0].dataValues.ExamMarkSubjectData.length;
        dbExamMarks[0].dataValues.ExamMarkSubjectData.forEach((data) => {
            subjectNames.push(data.dataValues.SubjectName);
            if (dbExamMarks[0].dataValues.ExamMarkSubjectData.length > 1) {
                dataToReplace.StudentExamHeader +=
                    `<td class="text-center border-0" width="` +
                    width +
                    `%"><strong>` +
                    data.dataValues.SubjectName +
                    ' <br>(TM : ' +
                    data.dataValues.TotalMarks +
                    ', PM : ' +
                    data.dataValues.PassingMarks +
                    `)</strong></td>`;
                dataToReplace.StudentExamHeader += ' ';
            }
        });
        dataToReplace.StudentExamHeader += `</tr>`;
        dataToReplace.StudentExamList = '';
        await dbStudentAcademicYearMapping.forEach(async (item, ind) => {
            let firstName = item.dataValues.FirstName ?? '';
            let lastName = item.dataValues.LastName ?? '';
            let name = firstName + ` ` + lastName;
            if (name.length > 17) {
                name = name.substring(0, 17) + '..';
            }
            dataToReplace.StudentExamList +=
                `<tr style="border-radius:3px;">
                        <td class=""  width="30%" style="background-color:` +
                item.dataValues.ExamSubmitted.ColorCode +
                `">` +
                name +
                `</td>
                        <td class="text-center  "  width="20%" style="background-color:` +
                item.dataValues.ExamSubmitted.ColorCode +
                `">` +
                (item.dataValues.ExamSubmitted.AchievedMarks ?? '-') +
                `</td>
                        `;
            if (item.dataValues.ExamSubmitted.ExamMarkSubjectData.length > 1) {
                item.dataValues.ExamSubmitted.ExamMarkSubjectData.forEach((subMark) => {
                    dataToReplace.StudentExamList +=
                        `<td class="text-center  "  width="` +
                        width +
                        `%" style="background-color:` +
                        subMark.dataValues.ColorCode +
                        `">` +
                        (subMark.AchievedMarks ?? '-') +
                        `</td>`;
                });
            }
            dataToReplace.StudentExamList += ' ';
            dataToReplace.StudentExamList += `</tr>`;
        });

        dataToReplace.SubjectName = [...new Set(subjectNames)].join(', ');
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;

        return {
            status: HttpStatusCode.OK,
            dbExamMarks: dbExamMarks,
            dbStudentAcademicYearMapping: dbStudentAcademicYearMapping,
            dataToReplace: dataToReplace,
        };
    } catch (error) {
        return null;
    }
}

const examModel = {
    ClassId: 'required',
    BoardIds: 'required',
    LocationId: 'required',
    SectionIds: 'required',
    ExamId: 'required',
}
//get All Toppers Data
exports.GetAllToppersData = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, examModel);
        if (!isValidate)
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let examFilter = {};
        let examIdFilter = {};
        let sectionFilter = {};
        let boardFilter = {};
        
        if (req?.body?.LocationId) {
            examFilter.LocationId =  req.body.LocationId ;
        }
        if (req?.body?.ClassId) {
            examFilter.ClassId =  req.body.ClassId ;
        }
        if (req?.body?.BoardIds) {
            boardFilter.BoardId = { [Op.in]: req.body.BoardIds };
        }
        if (req?.body?.SectionIds) {
            sectionFilter.SectionId = { [Op.in]: req.body.SectionIds };
        }
        if (req?.body?.ExamId) {
            examIdFilter.ExamId = req.body.ExamId;
        }

        let responseData = await db.ExamMark.findAll({
            where: {
                AchievedMarks: {[Op.ne]: null},
                ...examIdFilter
            },
            attributes: [
                'Id',
                'AchievedMarks',
                'StudentYearMappingId',
                [Sequelize.col('Exam.Id'), 'ExamId'],
                [Sequelize.col('Exam.Name'), 'ExamName'],
                [Sequelize.col('Exam.ClassId'), 'ClassId'],
                [Sequelize.col('Exam.TotalMarks'), 'TotalMarks'],
                [Sequelize.col('Exam.PassingMarks'), 'PassingMarks'],
                [Sequelize.col('Exam.Class.Name'), 'ClassName'],
                [Sequelize.col('Exam.LocationId'), 'LocationId'],
                [Sequelize.col('Exam.Location.Name'), 'LocationName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.BoardId'), 'BoardId'],
                [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                [Sequelize.col('StudentAcademicYearMapping.StudentAcademicYearSectionMappings.SectionId'), 'SectionId'],
                [Sequelize.col('StudentAcademicYearMapping.StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.col('StudentAcademicYearMapping.AcademicYear.Title'), 'AcademicYearName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'RollNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UIDNumber'), 'UIDNumber'],
                [
                    Sequelize.fn(
                        'CONCAT',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.MiddleName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
            ],
            include: [
                {
                    model: db.Exam,
                    attributes: [],
                    where: {
                        BranchId: req.token.BranchId,
                        AcademicYearId: req.token.AcademicYearId,
                        IsDeleted: false,
                        ...examFilter,
                    },
                    include: [
                        {
                            model: db.ExamBoardMapping,
                            as: 'ExamBoardMappings',
                            where: boardFilter,
                            attributes: [],
                        },
                        {
                            model: db.ExamSectionMapping,
                            as: 'ExamSectionMappings',
                            where: sectionFilter,
                            attributes: [],
                            include: [
                                {
                                    model: db.Section,
                                    attributes: [],
                                },
                            ],
                        },
                        {
                            model: db.Class,
                            attributes: [],
                        },
                        {
                            model: db.Location,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                            include: [
                                { 
                                    model: db.UserProfile, 
                                    attributes: [] 
                                },
                                { 
                                    model: db.Board, 
                                    attributes: [] ,
                                }
                            ],
                        },
                        {
                            model: db.StudentAcademicYearSectionMapping,
                            as: 'StudentAcademicYearSectionMappings',
                            attributes: [],
                            include: {
                                model: db.Section,
                                attributes: []
                            }
                        },
                        {
                            model: db.AcademicYear,
                            as: 'AcademicYear',
                            attributes: [],
                        },
                    ],
                },
            ],
            order: [['AchievedMarks', 'DESC']],
            raw: true,
        });

        let examSubjectData = await db.ExamSubjectMapping.findAll({
            where: {
                ExamId: {[Op.in]: responseData.map((e) => e.ExamId)}
            },
            attributes:  ['Id', 'ExamId', 'SubjectId'],
            include: {
                model: db.Subject,
                attributes: ['Name']
            }
        });

        // Add subjects directly to responseData
        responseData.forEach((record) => {
            const subjectNames = examSubjectData
                .filter((subject) => subject.ExamId === record.ExamId)
                .map((subject) => subject.Subject?.Name || '')
                .join(', ');

            record.SubjectNames = subjectNames;
        });

        auditLog.addAuditLogs(
            AuditModules.ExamReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};