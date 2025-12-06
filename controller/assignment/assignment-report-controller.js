var HttpStatusCode = require('http-status-codes');
const excelJS = require('exceljs');
const handlebars = require('handlebars');
const fs = require('fs');
const puppeteer = require('puppeteer');
const db = require('../../models');
var con = require('../../constant');
const Sequelize = require('sequelize');
var common = require('../../utilities/common-function.js');
const validator = require('../../utilities/validate-data');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const config = require('../../config.json');
const AuditModules = require('../../constants/AuditModules.js');

const assignmentReportModel = {
    AssignmentId: 'required',
    ClassId: 'required',
    SectionId: 'required',
};

// download Assignment report - Image
exports.DownloadImageAssignmentReport = async function (req, res) {
    var browser, page;
    try {
        let data = await getAssignmentReportData(req);
        if (!data) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        var html = await common.readFileAsync(__dirname + '/assignment-report.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            // executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', // Use system Chrome
            // executablePath: '/usr/bin/chromium-browser',
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            // args: ['--no-sandbox'],
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        var htmlToSend = template(data.dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        await page.setContent(htmlToSend, { waitUntil: 'networkidle0' });
        // We set the page content as the generated html by handlebars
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
            AuditModules.AssignmentReport,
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

// download Assignment report - Excel
exports.DownloadExcelAssignmentReport = async function (req, res) {
    try {
        let data = await getAssignmentReportData(req);
        if (!data) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Assignment Report'); // New Worksheet

        /*TITLE*/
        worksheet.mergeCells('A1', 'G2');
        worksheet.getCell(`A1`).alignment = { horizontal: 'center', vertical: 'middle', font: 14 };
        worksheet.getCell(`A1`).font = {
            name: 'Arial',
            family: 2,
            bold: false,
            size: 16,
        };
        worksheet.getCell('C1').value = data.dataToReplace.AssignmentType + ' - ' + data.dataToReplace.AssignmentName;

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(4).font = { bold: true };
        worksheet.getRow(4).values = ['Location', 'Assigned Date', 'Due Date', 'Board', 'Class', 'Section', 'Subject(s)'];
        worksheet.getRow(5).values = [
            data.dataToReplace.LocationName,
            data.dataToReplace.AssignedDate,
            data.dataToReplace.DueDate,
            data.dataToReplace.BoardName,
            data.dataToReplace.ClassName,
            data.dataToReplace.SectionName,
            data.dataToReplace.SubjectName,
        ];
        worksheet.getRow(4).alignment = { vertical: 'middle', horizontal: 'center' };
        worksheet.getRow(5).alignment = { vertical: 'middle', horizontal: 'center' };

        /*Column headers*/
        worksheet.getRow(8).values = ['Sr No', 'Student Name', 'Status'];
        worksheet.getRow(8).font = { bold: true };

        // Column for data in excel. key must match data key
        worksheet.columns = [{ key: 'SrNo' }, { key: 'StudentName' }, { key: 'Status' }];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.key.length < 12 ? 12 : column.key.length + 2;
        });

        // Dump all the data into Excel
        let counter = 1;
        data.dbStudentAcademicYearMapping.forEach((data) => {
            let firstName = data.dataValues.FirstName ?? '';
            let lastName = data.dataValues.LastName ?? '';
            let name = firstName + ` ` + lastName;
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            let row = worksheet.addRow({
                SrNo: counter,
                StudentName: name,
                Status: data.dataValues.AssignmentSubmitted.WorkFlowStatusName,
            });
            row.alignment = { horizontal: 'center', vertical: 'middle' };

            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment;');

        auditLog.addAuditLogs(
            AuditModules.AssignmentReport,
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

async function getAssignmentReportData(req) {
    try {
        // validate request data
        let { isValidate } = await validator(req.body, assignmentReportModel);
        if (!isValidate) return null;
        // get assignment submitted by student by AssignmentId
        let dbAssignmentSubmission = await db.AssignmentSubmission.findAll({
            where: {
                AssignmentId: req.body.AssignmentId,
            },
            include: [
                {
                    model: db.Assignment,
                    attributes: ['Id'],
                    include: [
                        {
                            model: db.Subject,
                            attributes: ['Id'],
                        },
                        {
                            model: db.AssignmentType,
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
                    [Sequelize.literal('Assignment.DueDate'), 'DueDate'],
                    [Sequelize.literal('Assignment.CreatedOn'), 'AssignedDate'],
                    [Sequelize.col('Assignment.Subject.Name'), 'SubjectName'],
                    [Sequelize.col('Assignment.AssignmentType.Name'), 'AssignmentType'],
                    [Sequelize.col('Assignment.Title'), 'AssignmentName'],
                ],
            },
        });

        // get section and subject wise student year mappings
        let stuAcaYearMappingCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            ClassId: req.body.ClassId,
            LocationId: req.body.LocationId,
        };
        let stuAcaYearMappingIds = [];
        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                SectionId: req.body.SectionId,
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
        if (req.body.SubjectId) {
            req.body.SubjectIds = [req.body.SubjectId];
        }
        if (!req.body.SubjectIds || req.body.SubjectIds.length == 0) {
            stuAcaYearMappingIds = dbStudentAcademicYearSectionMapping.map((e) => e.StudentAcademicYearMappingId);
        }
        let dbStudentAcademicYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                SubjectId: { $in: req.body.SubjectIds },
            },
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
        let subjectNames = [...new Set(dbStudentAcademicYearSubjectMapping.map((e) => e.dataValues.SubjectName))].join(', ');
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

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            raw: true,
        });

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
                        BranchId: Number(req.token.BranchId),
                        IsDeleted: false,
                        IsStudentLeft: false,
                        // IsInActive: false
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

        if (dbStudentAcademicYearMapping.length == 0 || dbAssignmentSubmission.length == 0) {
            return null;
        }

        dbStudentAcademicYearMapping = dbStudentAcademicYearMapping.sort((a, b) =>
            a.dataValues.FirstName > b.dataValues.FirstName ? 1 : b.dataValues.FirstName > a.dataValues.FirstName ? -1 : 0
        );

        // map student assignments with student list
        dbStudentAcademicYearMapping.forEach((student) => {
            let studentAssignment = dbAssignmentSubmission.find((e) => student.Id == e.StudentAcademicYearMappingId);

            // set assignments data with color code
            if (studentAssignment) {
                if (studentAssignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_SUBMITTED)
                    studentAssignment.dataValues.ColorCode = '#274e13';
                else if (studentAssignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_NOT_SUBMITTED)
                    studentAssignment.dataValues.ColorCode = '#990000';
                else if (studentAssignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_IMPROPER)
                    studentAssignment.dataValues.ColorCode = '#351c75';
                else if (studentAssignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_SUBMITTED_BUT_NOT_COMPLETE)
                    studentAssignment.dataValues.ColorCode = '#ff9a03';
                else if (studentAssignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_SUBMITTED_LATE)
                    studentAssignment.dataValues.ColorCode = '#a64d79';
                else {
                    studentAssignment.dataValues.WorkFlowStatusName = 'N/A';
                    studentAssignment.dataValues.ColorCode = '#92DFF3';
                }
                student.dataValues.AssignmentSubmitted = studentAssignment.dataValues;
            } else {
                student.dataValues.AssignmentSubmitted = {
                    WorkFlowStatusName: 'N/A',
                    ColorCode: '#ffffff',
                };
            }
        });

        let dataToReplace = {};
        dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
        dataToReplace.ClassName = dbStudentAcademicYearMapping[0].dataValues.ClassName;
        dataToReplace.LocationName = dbStudentAcademicYearMapping[0].dataValues.LocationName;
        dataToReplace.SubjectName = subjectNames == '' ? '-' : subjectNames;
        dataToReplace.SectionName = dbStudentAcademicYearSectionMapping[0].dataValues.SectionName;
        dataToReplace.AssignmentType = dbAssignmentSubmission[0].dataValues.AssignmentType;
        dataToReplace.AssignmentName = dbAssignmentSubmission[0].dataValues.AssignmentName;
        dataToReplace.BoardName = boardNames.join(', ');
        dataToReplace.AssignedDate = await common.getFromFormat(dbAssignmentSubmission[0].dataValues.AssignedDate, 'dd-mm-yyyy');
        dataToReplace.DueDate = await common.getFromFormat(dbAssignmentSubmission[0].dataValues.DueDate, 'dd-mm-yyyy');
        dataToReplace.StudentAssignmentList = '';
        await dbStudentAcademicYearMapping.forEach(async (item, ind) => {
            let submittedOn = item.dataValues.SubmittedOn ? await common.getFromFormat(item.dataValues.SubmittedOn, 'dd-mm-yyyy') : '-';
            // eslint-disable-next-line no-unused-vars
            submittedOn = submittedOn ? submittedOn : '-';
            let firstName = item.dataValues.FirstName ?? '';
            let lastName = item.dataValues.LastName ?? '';
            let name = firstName + ` ` + lastName;
            if (name.length > 17) {
                name = name.substring(0, 17) + '..';
            }
            dataToReplace.StudentAssignmentList +=
                `<tr style="border-radius:3px;">
                        <td width="33%" class="` +
                (ind == 0 ? `border-0` : ``) +
                `">` +
                name +
                `</td>
                        <td width="33%" style="color:` +
                item.dataValues.AssignmentSubmitted.ColorCode +
                `;font-weight:600" class="text-center  ` +
                (ind == 0 ? `border-0` : ``) +
                `">` +
                item.dataValues.AssignmentSubmitted.WorkFlowStatusName +
                `</td>
                       
                        </tr>`;
            // <td width="33%" class="text-center ` + ((ind == 0) ? `border-0` : ``) + `">` + submittedOn+ `</td>
            dataToReplace.StudentAssignmentList += ' ';
        });
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;

        return { dbStudentAcademicYearMapping: dbStudentAcademicYearMapping, dataToReplace: dataToReplace };
    } catch (error) {
        return null;
    }
}

// download weekly assignment report - image
exports.DownloadImageAssignmentWeeklyReport = async function (req, res) {
    var browser, page;
    try {
        let data = await getAssignmentWeeklyReportData(req);
        if (!data) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        var html = await common.readFileAsync(__dirname + '/assignment-report-weekly.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            defaultViewport: { width: 1920, height: 1080 },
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
            AuditModules.AssignmentWeeklyReport,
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

// download weekly assignment report - Excel
exports.DownloadExcelAssignmentWeeklyReport = async function (req, res) {
    try {
        let data = await getAssignmentWeeklyReportData(req);
        if (!data) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Assignment Report'); // New Worksheet

        /*TITLE*/
        worksheet.mergeCells('A1', 'G2');
        worksheet.getCell(`A1`).alignment = { horizontal: 'center', vertical: 'middle', font: 14 };
        worksheet.getCell(`A1`).font = {
            name: 'Arial',
            family: 2,
            bold: false,
            size: 16,
        };
        worksheet.getCell('C1').value =
            'Assignment Weekly Report (' + data.dataToReplace.FromDate + ' to ' + data.dataToReplace.ToDate + ')';

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(4).font = { bold: true };
        worksheet.getRow(4).values = ['Location', 'Board', 'Class', 'Section', 'Subject(s)'];
        worksheet.getRow(5).values = [
            data.dataToReplace.LocationName,
            data.dataToReplace.BoardName,
            data.dataToReplace.ClassName,
            data.dataToReplace.SectionName,
            data.dataToReplace.SubjectName,
        ];
        worksheet.getRow(4).alignment = { vertical: 'middle', horizontal: 'center' };
        worksheet.getRow(5).alignment = { vertical: 'middle', horizontal: 'center' };

        /*Column headers*/
        let dateHeaders = [];
        for (let i = 0; i < data.dateFieldList.length; i++) {
            let dueDate = data.dbStudentAcademicYearMapping.map((e) => e.dataValues[data.dateFieldList[i]].DueDate).filter((e) => e)[0];
            dueDate = dueDate ? await common.getFromFormat(dueDate, 'dd-mm-yyyy') : '-';
            let subjectName =
                data.dbStudentAcademicYearMapping.map((e) => e.dataValues[data.dateFieldList[i]].SubjectName).filter((e) => e)[0] ?? '-';
            let title = data.dbStudentAcademicYearMapping.map((e) => e.dataValues[data.dateFieldList[i]].Title).filter((e) => e)[0] ?? '-';
            dateHeaders.push(
                data.dateFieldList[i].substring(0, 10) +
                '\n' +
                data.dateFieldList[i].substring(12, 15) +
                '\n' +
                subjectName +
                '\n' +
                title +
                '\n' +
                dueDate
            );
        }
        worksheet.getRow(8).values = ['Sr No', 'Student Name', 'Score', 'Not Submitted Count / Toatl Submitted Count', ...dateHeaders];
        worksheet.getRow(8).font = { bold: true };
        worksheet.getRow(8).height = 70;
        worksheet.getRow(8).alignment = { vertical: 'middle', horizontal: 'center' };

        let dateColumns = [];
        for (let i = 0; i < data.dateFieldList.length; i++) {
            dateColumns.push({ key: 'Date_' + i.toString() });
        }
        // Column for data in excel. key must match data key
        worksheet.columns = [
            { key: 'SrNo' },
            { key: 'StudentName' },
            { key: 'Score' },
            { key: 'Not Submitted Count / Toatl Submitted Count' },
            ...dateColumns,
        ];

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
            data.dateFieldList.forEach((dateData, ind) => {
                dateFields['Date_' + ind] = item.dataValues[dateData]['StatusName'];
            });
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            let row = worksheet.addRow({
                SrNo: counter,
                StudentName: name,
                Score: item.dataValues.Score,
                'Not Submitted Count / Toatl Submitted Count': item.dataValues.NotSubmittedCount + `/` + item.dataValues.TotalSubmissions,
                ...dateFields,
            });
            row.alignment = { horizontal: 'center', vertical: 'middle' };

            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment;');

        auditLog.addAuditLogs(
            AuditModules.AssignmentWeeklyReport,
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

async function getAssignmentWeeklyReportData(req) {
    try {
        let assignmentCond = {
            ClassId: req.body.ClassId,
            LocationId: req.body.LocationId,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
            $and: [{ CreatedOn: { $gte: req.body.StartDate } }, { CreatedOn: { $lte: req.body.EndDate } }],
        };

        if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
            assignmentCond.SubjectId = { $in: req.body.SubjectIds };
        }

        // get board names
        let boardNames = (await db.Board.findAll({
            where: {
                Id: { $in: req.body.BoardIds },
            },
        })).map((e) => e.Name);

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            raw: true,
        });

        // get assignment board mapping
        let dbAssBoardMappingData = await db.AssignmentBoardMapping.findAll({
            where: {
                BoardId: { $in: req.body.BoardIds },
            },
            include: [
                {
                    model: db.Assignment,
                    attributes: [],
                    required: true,
                    where: assignmentCond,
                },
            ],
        });
        assignmentCond.Id = { $in: dbAssBoardMappingData.map((e) => e.AssignmentId) };

        // get assignment section mapping data
        let dbAssignmentSectionMappingData = await db.AssignmentSectionMapping.findAll({
            where: {
                SectionId: req.body.SectionId,
            },
            include: [
                {
                    model: db.Assignment,
                    required: true,
                    where: assignmentCond,
                },
            ],
        });

        let assignmentIds = dbAssignmentSectionMappingData.map((e) => e.AssignmentId);

        // get assignment submitted by student by AssignmentId
        let dbAssignmentSubmission = await db.AssignmentSubmission.findAll({
            include: [
                {
                    model: db.Assignment,
                    attributes: ['Id'],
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
                            model: db.Subject,
                            attributes: ['Id'],
                        },
                        {
                            model: db.AssignmentType,
                            attributes: ['Id'],
                        },
                    ],
                    required: true,
                    where: {
                        Id: { $in: assignmentIds },
                    },
                },
                {
                    model: db.WorkFlowStatus,
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatus.Name'), 'WorkFlowStatusName'],
                    [Sequelize.literal('Assignment.DueDate'), 'DueDate'],
                    [Sequelize.literal('Assignment.Title'), 'Title'],
                    [Sequelize.literal('Assignment.CreatedOn'), 'AssignedDate'],
                    [Sequelize.col('Assignment.Subject.Name'), 'SubjectName'],
                    [Sequelize.col('Assignment.Class.Name'), 'ClassName'],
                    [Sequelize.col('Assignment.Location.Name'), 'LocationName'],
                    [Sequelize.col('Assignment.AssignmentType.Name'), 'AssignmentType'],
                ],
            },
        });

        // get section and subject wise student year mappings
        let stuAcaYearMappingCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            ClassId: req.body.ClassId,
            LocationId: req.body.LocationId,
        };
        let stuAcaYearMappingIds = [];
        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                SectionId: req.body.SectionId,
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
        if (!req.body.SubjectIds) {
            stuAcaYearMappingIds = dbStudentAcademicYearSectionMapping.map((e) => e.StudentAcademicYearMappingId);
        }
        let dbStudentAcademicYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                SubjectId: { $in: req.body.SubjectIds },
            },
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
        let subjectNames = [...new Set(dbStudentAcademicYearSubjectMapping.map((e) => e.dataValues.SubjectName))].join(', ');
        if (dbStudentAcademicYearSectionMapping.length > 0 && dbStudentAcademicYearSubjectMapping.length > 0) {
            stuAcaYearMappingIds = await common.getSameValuesFromArrays([
                dbStudentAcademicYearSectionMapping.map((e) => e.StudentAcademicYearMappingId),
                dbStudentAcademicYearSubjectMapping.map((e) => e.StudentAcademicYearMappingId),
            ]);
        }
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
                        // IsInActive: false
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

        if (dbStudentAcademicYearMapping.length == 0 || dbAssignmentSubmission.length == 0) {
            return null;
        }

        dbStudentAcademicYearMapping = dbStudentAcademicYearMapping.sort((a, b) =>
            a.dataValues.FirstName > b.dataValues.FirstName ? 1 : b.dataValues.FirstName > a.dataValues.FirstName ? -1 : 0
        );

        // map student assignment with student list
        let dateFieldList = [];
        await dbStudentAcademicYearMapping.forEach(async (student) => {
            // get user assignment list
            let studentAssignmentList = dbAssignmentSubmission.filter(
                (e) => student.dataValues.Id == e.dataValues.StudentAcademicYearMappingId
            );

            student.dataValues.TotalSubmissions = 0;
            student.dataValues.NotSubmittedCount = 0;
            // set assignment data with color code
            if (studentAssignmentList.length > 0) {
                await studentAssignmentList.forEach(async (assignment, index) => {
                    if (assignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_SUBMITTED)
                        assignment.dataValues.ColorCode = '#274e13';
                    else if (assignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_NOT_SUBMITTED)
                        assignment.dataValues.ColorCode = '#990000';
                    else if (assignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_IMPROPER)
                        assignment.dataValues.ColorCode = '#351c75';
                    else if (assignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_SUBMITTED_BUT_NOT_COMPLETE)
                        assignment.dataValues.ColorCode = '#ff9a03';
                    else if (assignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_SUBMITTED_LATE)
                        assignment.dataValues.ColorCode = '#a64d79';
                    else {
                        assignment.dataValues.WorkFlowStatusName = 'N/A';
                        assignment.dataValues.ColorCode = '#92DFF3';
                    }

                    let date = await common.getFromFormat(assignment.dataValues.AssignedDate, 'dd-mm-yyyy, day');
                    date += assignment.dataValues.AssignmentId.toString();

                    if (assignment.dataValues.AssignedDate >= new Date(req.body.StartDate)) {
                        dateFieldList.push(date);
                        student.dataValues[date] = assignment.dataValues.WorkFlowStatusName;
                        student.dataValues[date] = {
                            StatusName: assignment.dataValues.WorkFlowStatusName,
                            StatusColorCode: assignment.dataValues.ColorCode,
                            SubjectName: assignment.dataValues.SubjectName,
                            DueDate: assignment.dataValues.DueDate,
                            Title: assignment.dataValues.Title,
                        };
                    }

                    if (assignment.dataValues.WorkFlowStatusName != 'N/A') {
                        student.dataValues.TotalSubmissions += 1;
                    }
                    if (assignment.dataValues.WorkFlowStatusName == con.WORKFLOW_STATUS_NOT_SUBMITTED) {
                        student.dataValues.NotSubmittedCount += 1;
                    }
                });
            }

            delete student.dataValues.Class;
            delete student.dataValues.ClassId;
            delete student.dataValues.ClassName;
            delete student.dataValues.Location;
            delete student.dataValues.LocationId;
            delete student.dataValues.LocationName;
            delete student.dataValues.Id;
            delete student.dataValues.Section;
            delete student.dataValues.SectionId;
            delete student.dataValues.SectionName;
            delete student.dataValues.Subject;
            delete student.dataValues.SubjectId;
            delete student.dataValues.SubjectName;
            delete student.dataValues.Student;
            delete student.dataValues.StudentId;
            delete student.dataValues.UserId;
            delete student.dataValues.AcademicYearId;
        });

        dateFieldList = [...new Set(dateFieldList)];
        dateFieldList = dateFieldList.sort(function (x, y) {
            x = new Date(x.substring(3, 6) + x.substring(0, 3) + x.substring(6, 10));
            y = new Date(y.substring(3, 6) + y.substring(0, 3) + y.substring(6, 10));
            if (x < y) {
                return -1;
            }
            if (x > y) {
                return 1;
            }
            return 0;
        });

        dbStudentAcademicYearMapping.forEach((data) => {
            dateFieldList.forEach((field) => {
                if (!data.dataValues[field]) {
                    data.dataValues[field] = {
                        StatusName: 'N/A',
                        StatusColorCode: '#92DFF3',
                        SubjectName: '',
                    };
                }
            });
        });

        let datesToRemove = [];
        dateFieldList.forEach((date) => {
            let isAnyValue = dbStudentAcademicYearMapping.find((e) => e.dataValues[date].StatusName != 'N/A');
            if (!isAnyValue) {
                dbStudentAcademicYearMapping.map((e) => delete e.dataValues[date]);
                datesToRemove.push(date);
            }
        });
        dateFieldList = dateFieldList.filter((e) => !datesToRemove.includes(e));

        for (let i = 0; i < dbStudentAcademicYearMapping.length; i++) {
            let subCount = Object.keys(dbStudentAcademicYearMapping[i].dataValues).filter(
                (e) =>
                    dateFieldList.includes(e) && dbStudentAcademicYearMapping[i].dataValues[e].StatusName == con.WORKFLOW_STATUS_SUBMITTED
            ).length;
            let improperCount = Object.keys(dbStudentAcademicYearMapping[i].dataValues).filter(
                (e) => dateFieldList.includes(e) && dbStudentAcademicYearMapping[i].dataValues[e].StatusName == con.WORKFLOW_STATUS_IMPROPER
            ).length;
            let incompleteCount = Object.keys(dbStudentAcademicYearMapping[i].dataValues).filter(
                (e) =>
                    dateFieldList.includes(e) &&
                    dbStudentAcademicYearMapping[i].dataValues[e].StatusName == con.WORKFLOW_STATUS_SUBMITTED_BUT_NOT_COMPLETE
            ).length;
            let subLateCount = Object.keys(dbStudentAcademicYearMapping[i].dataValues).filter(
                (e) =>
                    dateFieldList.includes(e) &&
                    dbStudentAcademicYearMapping[i].dataValues[e].StatusName == con.WORKFLOW_STATUS_SUBMITTED_LATE
            ).length;
            let totalCount = Object.keys(dbStudentAcademicYearMapping[i].dataValues).filter(
                (e) => dateFieldList.includes(e) && dbStudentAcademicYearMapping[i].dataValues[e].StatusName != 'N/A'
            ).length;

            let subCountScore = await common.getPercentageType2(subCount, totalCount);
            dbStudentAcademicYearMapping[i].dataValues.Score = parseInt(subCountScore);

            let improperCountScore = await common.getPercentageType2(improperCount, totalCount, 75);
            dbStudentAcademicYearMapping[i].dataValues.Score += parseInt(improperCountScore);

            let incompleteCountScore = await common.getPercentageType2(incompleteCount, totalCount, 50);
            dbStudentAcademicYearMapping[i].dataValues.Score += parseInt(incompleteCountScore);

            let subLateCountScore = await common.getPercentageType2(subLateCount, totalCount, 50);
            dbStudentAcademicYearMapping[i].dataValues.Score += parseInt(subLateCountScore);

            if (dbStudentAcademicYearMapping[i].dataValues.Score > 70) {
                dbStudentAcademicYearMapping[i].dataValues.ScoreColorCode = '#274e13';
            } else if (dbStudentAcademicYearMapping[i].dataValues.Score >= 50) {
                dbStudentAcademicYearMapping[i].dataValues.ScoreColorCode = '#f46524';
            } else if (dbStudentAcademicYearMapping[i].dataValues.Score < 50) {
                dbStudentAcademicYearMapping[i].dataValues.ScoreColorCode = '#cc0000';
            }
        }

        let dataToReplace = {};
        dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
        dataToReplace.ClassName = dbAssignmentSubmission[0].dataValues.ClassName ?? '-';
        dataToReplace.LocationName = dbAssignmentSubmission[0].dataValues.LocationName ?? '-';
        dataToReplace.SectionName = dbStudentAcademicYearSectionMapping[0].dataValues.SectionName ?? '-';
        dataToReplace.SubjectName = subjectNames == '' ? '-' : subjectNames;
        dataToReplace.BoardName = boardNames.join(', ');
        dataToReplace.FromDate = await common.getFromFormat(req.body.StartDate, 'dd-mm-yyyy');
        dataToReplace.ToDate = await common.getFromFormat(req.body.EndDate, 'dd-mm-yyyy');
        dataToReplace.StudentAssignmentHeader = `<tr>
        <td class="border-0" width="12%"><strong>Student Name</strong></td>
        <td class="border-0 text-center" width="10%"><strong>Score</strong></td>
        <td class="border-0 text-center" width="10%"><strong>Not Submitted Count / Total Submitted Count</strong></td>
        `;
        let width = 68 / dateFieldList.length;
        for (let i = 0; i < dateFieldList.length; i++) {
            let dueDate = dbStudentAcademicYearMapping.map((e) => e.dataValues[dateFieldList[i]].DueDate).filter((e) => e)[0];
            dueDate = dueDate ? await common.getFromFormat(dueDate, 'dd-mm-yyyy') : '-';
            let subjectName =
                dbStudentAcademicYearMapping.map((e) => e.dataValues[dateFieldList[i]].SubjectName).filter((e) => e)[0] ?? '-';
            let title = dbStudentAcademicYearMapping.map((e) => e.dataValues[dateFieldList[i]].Title).filter((e) => e)[0] ?? '-';
            dataToReplace.StudentAssignmentHeader +=
                `<td class="text-center border-0" width="` +
                width +
                `%"><strong>` +
                dateFieldList[i].substring(0, 10) +
                `<br>` +
                dateFieldList[i].substring(12, 15) +
                `<br>` +
                subjectName +
                `<br>` +
                title +
                `<br>` +
                dueDate +
                `</strong></td>`;
            dataToReplace.StudentAssignmentHeader += ' ';
        }

        dataToReplace.StudentAssignmentBody = '';
        await dbStudentAcademicYearMapping.forEach(async (item) => {
            let firstName = item.dataValues.FirstName ?? '';
            let lastName = item.dataValues.LastName ?? '';
            let name = firstName + ` ` + lastName;
            if (name.length > 17) {
                name = name.substring(0, 17) + '..';
            }
            dataToReplace.StudentAssignmentBody +=
                `<tr style="border-radius:3px;">
                        <td class="border-0"  width="12%">` +
                name +
                `</td>
                        <td class="text-center border-0"  width="10%" style="color:` +
                item.dataValues.ScoreColorCode +
                `;font-weight:600">` +
                item.dataValues.Score +
                `%</td>
                        <td class="text-center border-0"  width="10%">` +
                item.dataValues.NotSubmittedCount +
                `/` +
                item.dataValues.TotalSubmissions +
                `</td>
                        `;
            dateFieldList.forEach((data) => {
                dataToReplace.StudentAssignmentBody +=
                    `<td class="text-center border-0" width="` +
                    width +
                    `%" style="color:` +
                    item.dataValues[data]['StatusColorCode'] +
                    `"><strong>` +
                    item.dataValues[data]['StatusName'] +
                    `</strong></td>`;
                dataToReplace.StudentAssignmentBody += ' ';
            });
            dataToReplace.StudentAssignmentBody += ' ';
            dataToReplace.StudentAssignmentBody += `</tr>`;
        });
        dataToReplace.StudentAssignmentHeader += `</tr>`;
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;

        return { dbStudentAcademicYearMapping: dbStudentAcademicYearMapping, dateFieldList: dateFieldList, dataToReplace: dataToReplace };
    } catch (error) {
        return null;
    }
}
