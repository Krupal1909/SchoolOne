const HttpStatusCode = require('http-status-codes');
const handlebars = require('handlebars');
const fs = require('fs');
const puppeteer = require('puppeteer');
const Sequelize = require('sequelize');
const excelJS = require('exceljs');
const config = require('../../config.json');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const AuditModules = require('../../constants/AuditModules.js');

const attendanceReportModel = {
    LocationId: 'required',
    BoardIds: 'required',
    ClassId: 'required',
    // SectionId: 'required',
    StartDate: 'required',
    EndDate: 'required',
};

// download weekly attendance report - image
exports.DownloadImageAttendanceWeeklyReportOld = async function (req, res) {
    var browser, page;
    try {
        let data = await getAttendanceWeeklyReportData(req);
        if (!data) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        var html = await common.readFileAsync(__dirname + '/attendance-report-weekly.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            // executablePath: '/usr/bin/chromium-browser',
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            // args: ['--no-sandbox'],
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            defaultViewport: { width: 1920, height: 1080 },
        });

        var htmlToSend = template(data.dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        await page.setContent(htmlToSend);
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
            AuditModules.Attendance,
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

// download weekly attendance report - Excel
exports.DownloadExcelAttendanceWeeklyReportOld = async function (req, res) {
    try {
        let data = await getAttendanceWeeklyReportData(req);
        if (!data) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Attendance Report'); // New Worksheet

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
            'Attendance Weekly Report (' + data.dataToReplace.FromDate + ' to ' + data.dataToReplace.ToDate + ')';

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
            let subjectName =
                data.dbStudentAcademicYearMapping.map((e) => e.dataValues[data.dateFieldList[i]].SubjectName).filter((e) => e)[0] ?? '-';
            dateHeaders.push(data.dateFieldList[i].substring(0, 10) + '\n' + data.dateFieldList[i].substring(12, 15) + '\n' + subjectName);
        }
        worksheet.getRow(8).values = ['Sr No', 'Student Name', 'Score(%)', ...dateHeaders];
        worksheet.getRow(8).font = { bold: true };
        worksheet.getRow(8).height = 50;
        worksheet.getRow(8).alignment = { vertical: 'middle', horizontal: 'center' };

        let dateColumns = [];
        for (let i = 0; i < data.dateFieldList.length; i++) {
            dateColumns.push({ key: 'Date_' + i.toString() });
        }
        // Column for data in excel. key must match data key
        worksheet.columns = [{ key: 'SrNo' }, { key: 'StudentName' }, { key: 'Score' }, ...dateColumns];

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
                ...dateFields,
            });
            row.alignment = { horizontal: 'center', vertical: 'middle' };

            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment;');

        auditLog.addAuditLogs(
            AuditModules.Attendance,
            enums.AuditAction.Generated.key,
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

async function getAttendanceWeeklyReportData(req) {
    try {
        // get board names
        let boardNames = (await db.Board.findAll({
            where: {
                Id: { $in: req.body.BoardIds },
            },
        })).map((e) => e.Name);

        let attendanceFilter = {
            ClassId: req.body.ClassId,
            LocationId: req.body.LocationId,
            SectionId: req.body.SectionId,
            $and: [{ Date: { $gte: req.body.StartDate } }, { Date: { $lte: req.body.EndDate } }],
        };

        if (req.body.SubjectId) {
            req.body.SubjectIds = [req.body.SubjectId];
        }
        if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
            attendanceFilter.SubjectId = { $in: req.body.SubjectIds };
        }

        // get attendance board mapping
        let dbAttBoardMappingData = await db.AttendanceBoardMapping.findAll({
            where: {
                BoardId: { $in: req.body.BoardIds },
            },
            include: [
                {
                    model: db.Attendance,
                    attributes: [],
                    required: true,
                    where: attendanceFilter,
                },
            ],
        });
        attendanceFilter.Id = { $in: dbAttBoardMappingData.map((e) => e.AttendanceId) };

        // get users attendance
        let dbUserAttendance = await db.AttendanceUserStatusMapping.findAll({
            where: {
                IsDeleted: false,
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    required: true,
                    where: { UserRoleId: enums.UserRole.Student.value },
                },
                {
                    model: db.Attendance,
                    attributes: [],
                    required: true,
                    where: attendanceFilter,
                    include: [
                        {
                            model: db.Class,
                            attributes: [],
                        },
                        {
                            model: db.Location,
                            attributes: [],
                        },
                        {
                            model: db.Section,
                            attributes: [],
                        },
                        {
                            model: db.Subject,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('Attendance.Date'), 'Date'],
                    [Sequelize.col('Attendance.Class.Name'), 'ClassName'],
                    [Sequelize.col('Attendance.Location.Name'), 'LocationName'],
                    [Sequelize.col('Attendance.Section.Name'), 'SectionName'],
                    [Sequelize.col('Attendance.Subject.Name'), 'SubjectName'],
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
                SectionId: Number(req.body.SectionId),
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

        if (dbStudentAcademicYearMapping.length == 0 || dbUserAttendance.length == 0) {
            return null;
        }

        dbStudentAcademicYearMapping = dbStudentAcademicYearMapping.sort((a, b) =>
            a.dataValues.FirstName > b.dataValues.FirstName ? 1 : b.dataValues.FirstName > a.dataValues.FirstName ? -1 : 0
        );

        // map student attendance with student list
        let dateFieldList = [];
        await dbStudentAcademicYearMapping.forEach(async (student) => {
            // get user attendance list
            let studentAttendanceList = dbUserAttendance.filter((e) => student.dataValues.UserId == e.UserId);

            // set attendance data with color code
            if (studentAttendanceList.length > 0) {
                await studentAttendanceList.forEach(async (attendance, index) => {
                    if (attendance.dataValues.Status == enums.AttendanceStatus.Present.value) attendance.dataValues.ColorCode = '#006400';
                    else if (attendance.dataValues.Status == enums.AttendanceStatus.Absent.value)
                        attendance.dataValues.ColorCode = '#990000';
                    else if (attendance.dataValues.Status == enums.AttendanceStatus.OnLeave.value)
                        attendance.dataValues.ColorCode = '#fd5408';
                    else if (attendance.dataValues.Status == enums.AttendanceStatus.VideoOff.value)
                        attendance.dataValues.ColorCode = '#e4ab00';
                    else if (attendance.dataValues.Status == enums.AttendanceStatus.PresentButNotAttentive.value)
                        attendance.dataValues.ColorCode = '#8651ff';
                    else {
                        attendance.dataValues.Status = 'N/A';
                        attendance.dataValues.ColorCode = '#000000';
                    }

                    let date = await common.getFromFormat(attendance.dataValues.Date, 'dd-mm-yyyy, day');
                    date += attendance.dataValues.AttendanceId.toString();
                    dateFieldList.push(date);
                    student.dataValues[date] = {
                        StatusName: enums.AttendanceStatus.enums.find((e) => e.value == attendance.dataValues.Status)
                            ? enums.AttendanceStatus.enums
                                .find((e) => e.value == attendance.dataValues.Status)
                                .key.replace(/([A-Z])/g, ' $1')
                                .trim()
                            : '-',
                        StatusColorCode: attendance.dataValues.ColorCode,
                        SubjectName: attendance.dataValues.SubjectName,
                    };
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
            let presentCount = Object.keys(dbStudentAcademicYearMapping[i].dataValues).filter(
                (e) =>
                    dateFieldList.includes(e) &&
                    dbStudentAcademicYearMapping[i].dataValues[e].StatusName == enums.AttendanceStatus.Present.key
            ).length;
            let presentButNotAttentiveCount = Object.keys(dbStudentAcademicYearMapping[i].dataValues).filter(
                (e) =>
                    dateFieldList.includes(e) &&
                    dbStudentAcademicYearMapping[i].dataValues[e].StatusName.replace(/\s/g, '') ==
                    enums.AttendanceStatus.PresentButNotAttentive.key
            ).length;
            let presentVideoOffCount = Object.keys(dbStudentAcademicYearMapping[i].dataValues).filter(
                (e) =>
                    dateFieldList.includes(e) &&
                    dbStudentAcademicYearMapping[i].dataValues[e].StatusName.replace(/\s/g, '') == enums.AttendanceStatus.VideoOff.key
            ).length;
            let totalCount = Object.keys(dbStudentAcademicYearMapping[i].dataValues).filter(
                (e) => dateFieldList.includes(e) && dbStudentAcademicYearMapping[i].dataValues[e].StatusName != 'N/A'
            ).length;

            let presentScore = await common.getPercentageType2(presentCount, totalCount);
            dbStudentAcademicYearMapping[i].dataValues.Score = parseInt(presentScore);

            let presentButNotAttentiveCountScore = await common.getPercentageType2(presentButNotAttentiveCount, totalCount, 75);
            dbStudentAcademicYearMapping[i].dataValues.Score += parseInt(presentButNotAttentiveCountScore);

            let presentVideoOffScore = await common.getPercentageType2(presentVideoOffCount, totalCount, 50);
            dbStudentAcademicYearMapping[i].dataValues.Score += parseInt(presentVideoOffScore);

            if (dbStudentAcademicYearMapping[i].dataValues.Score > 70) {
                dbStudentAcademicYearMapping[i].dataValues.ScoreColorCode = '#274e13';
            } else if (dbStudentAcademicYearMapping[i].dataValues.Score >= 50) {
                dbStudentAcademicYearMapping[i].dataValues.ScoreColorCode = '#f46524';
            } else if (dbStudentAcademicYearMapping[i].dataValues.Score < 50) {
                dbStudentAcademicYearMapping[i].dataValues.ScoreColorCode = '#cc0000';
            }
        }

        let dataToReplace = {};
        dataToReplace.LocationName = dbUserAttendance[0].dataValues.LocationName ?? '-';
        dataToReplace.SectionName = dbUserAttendance[0].dataValues.SectionName ?? '-';
        dataToReplace.SubjectName = subjectNames == '' ? '-' : subjectNames;
        dataToReplace.ClassName = dbUserAttendance[0].dataValues.ClassName ?? '-';
        dataToReplace.BoardName = boardNames.join(', ');
        dataToReplace.FromDate = await common.getFromFormat(req.body.StartDate, 'dd-mm-yyyy');
        dataToReplace.ToDate = await common.getFromFormat(req.body.EndDate, 'dd-mm-yyyy');

        dataToReplace.StudentAttendanceHeader = `<tr>
            <td class="border-0" width="15%"><strong>Student Name</strong></td>
            <td class="border-0 text-center" width="10%"><strong>Score(%)</strong></td>
            `;
        let width = 75 / dateFieldList.length;

        for (let i = 0; i < dateFieldList.length; i++) {
            let subjectName =
                dbStudentAcademicYearMapping.map((e) => e.dataValues[dateFieldList[i]].SubjectName).filter((e) => e)[0] ?? '-';
            dataToReplace.StudentAttendanceHeader +=
                `<td class="text-center border-0" width="` +
                width +
                `%"><strong>` +
                dateFieldList[i].substring(0, 10) +
                `<br>` +
                dateFieldList[i].substring(12, 15) +
                `<br>` +
                subjectName +
                `</strong></td>`;
            dataToReplace.StudentAttendanceHeader += ' ';
        }

        dataToReplace.StudentAttendanceBody = '';
        await dbStudentAcademicYearMapping.forEach(async (item) => {
            let firstName = item.dataValues.FirstName ?? '';
            let lastName = item.dataValues.LastName ?? '';
            let name = firstName + ` ` + lastName;
            if (name.length > 17) {
                name = name.substring(0, 17) + '..';
            }
            dataToReplace.StudentAttendanceBody +=
                `<tr style="border-radius:3px;">
                <td class="border-0"  width="15%">` +
                name +
                `</td>
                <td class="text-center border-0"  width="10%" style="color:` +
                item.dataValues.ScoreColorCode +
                `;font-weight:600">` +
                item.dataValues.Score +
                `%</td>
                `;
            dateFieldList.forEach((data) => {
                dataToReplace.StudentAttendanceBody +=
                    `<td class="text-center border-0" width="` +
                    width +
                    `%" style="color:` +
                    item.dataValues[data]['StatusColorCode'] +
                    `"><strong>` +
                    item.dataValues[data]['StatusName'] +
                    `</strong></td>`;
                dataToReplace.StudentAttendanceBody += ' ';
            });
            dataToReplace.StudentAttendanceBody += ' ';
            dataToReplace.StudentAttendanceBody += `</tr>`;
        });
        dataToReplace.StudentAttendanceHeader += `</tr>`;
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;

        return { dateFieldList: dateFieldList, dbStudentAcademicYearMapping: dbStudentAcademicYearMapping, dataToReplace: dataToReplace };
    } catch (error) {
        return null;
    }
}

// Get Data for Attendance report
exports.GetAttendanceReportData = async function (body) {
    let AcademicSubjectFilter = {};
    var SectionWhereCondition = {};

    if (body?.SectionId) {
        SectionWhereCondition.SectionId = body.SectionId;
    }
    if (body?.SubjectIds?.length > 0) {
        AcademicSubjectFilter = {
            SubjectId: { $in: body.SubjectIds },
        };
    }

    let dbInstitute = await db.Institute.findOne({
        where: {
            Id: body.InstituteId,
        },
        raw: true,
    });

    // Finding all students with filter Location, Board, Class, Section, Subject
    let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
        attributes: {
            include: [
                [Sequelize.col('Student.FirstName'), 'FirstName'],
                [Sequelize.col('Student.LastName'), 'LastName'],
                [Sequelize.col('Student.FatherName'), 'FatherName'],
                [Sequelize.col('Student.FirstName'), 'FirstName'],
                [Sequelize.col('Student.UserId'), 'UserId'],
            ],
            exclude: ['TotalDays', 'PresentDays'],
        },
        where: {
            AcademicYearId: Number(body.AcademicYearId),
            LocationId: body.LocationId,
            ClassId: body.ClassId,
            IsActive: true,
            IsDeleted: false,
        },
        include: [
            {
                model: db.Student,
                required: true,
                where: {
                    IsDeleted: false,
                    IsStudentLeft: false,
                    // IsInActive: false,
                    BranchId: Number(body.BranchId),
                    BoardId: { $in: body.BoardIds },
                },
                attributes: [],
            },
            {
                model: db.StudentAcademicYearSectionMapping,
                attributes: [],
                where: {
                    // SectionId: body.SectionId,
                    ...SectionWhereCondition
                },
            },
            {
                model: db.StudentAcademicYearSubjectMapping,
                attributes: [],
                required: body.SubjectIds?.length > 0 ? true : false,
                where: AcademicSubjectFilter,
            },
        ],
        order: [[{ model: db.Student }, 'FirstName', 'ASC']],
    });

    dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

    let AttendanceUserCondition = {};
    if (body?.SubjectIds?.length > 0) {
        AttendanceUserCondition.SubjectId = { $in: body.SubjectIds };
    }
    if (body?.SectionId) {
        AttendanceUserCondition.SectionId = body.SectionId;
    }

    // Finding Attendance for all the above student and wih date filter
    let dbAttendanceUserStatusMapping = await db.AttendanceUserStatusMapping.findAll({
        where: {
            IsDeleted: false,
            BranchId: Number(body.BranchId),
            AcademicYearId: Number(body.AcademicYearId),
            UserId: { $in: dbStudentAcademicYearMapping.map((i) => i.UserId) },
        },
        attributes: {
            include: [
                [Sequelize.col('Attendance.DayCategory'), 'DayCategory'],
                [Sequelize.col('AttendanceStatus.Name'), 'AttendanceStatusName'],
                [Sequelize.col('Attendance.Date'), 'Date'],
                [Sequelize.col('Attendance.Location.Name'), 'LocationName'],
                [Sequelize.col('Attendance.Class.Name'), 'ClassName'],
                [Sequelize.col('Attendance.Section.Name'), 'SectionName'],
                [Sequelize.col('Attendance.Subject.Name'), 'SubjectName'],
            ],
        },
        include: [
            {
                model: db.Attendance,
                required: true,
                attributes: [],
                where: {
                    $and: [{ Date: { $gte: body.StartDate } }, { Date: { $lte: body.EndDate } }],
                    LocationId: body.LocationId,
                    ClassId: body.ClassId,
                    ...AttendanceUserCondition,
                },
                include: [
                    {
                        model: db.Location,
                        attributes: [],
                    },
                    {
                        model: db.Class,
                        attributes: [],
                    },
                    {
                        model: db.Section,
                        attributes: [],
                    },
                    {
                        model: db.Subject,
                        attributes: [],
                    },
                ],
            },
            {
                model: db.AttendanceStatus,
                attributes: [],
            },
        ],
        raw: true,
        nest: true,
    });

    // Finding all attendance status
    const dbAttendanceStatus = await db.AttendanceStatus.findAll({
        where: {
            IsDeleted: false,
            BranchId: Number(body.BranchId),
        },
        raw: true,
    });

    // get present and absent status from dbAttendanceStatus
    let PresentStatus = dbAttendanceStatus.find((i) => i.Name.toLowerCase() == 'present');
    let AbsentStatus = dbAttendanceStatus.find((i) => i.Name.toLowerCase() == 'absent');

    let dateFieldList = [];

    // adding all attendance to student
    await dbStudentAcademicYearMapping.forEach(async (student) => {
        let studentAttendance = dbAttendanceUserStatusMapping.filter((i) => i.UserId == student.UserId);

        if (studentAttendance.length == 0) {
            return false;
        }
        student.PresentCount = 0;
        student.AbsentCount = 0;
        await studentAttendance.forEach(async (attendance, index) => {
            if (attendance.AttendanceStatusId == PresentStatus?.Id) {
                student.PresentCount += 1;
                attendance.ColorCode = '#006400';
            } else if (attendance.AttendanceStatusId == AbsentStatus?.Id) {
                student.AbsentCount += 1;
                attendance.ColorCode = '#990000';
            } else {
                // student.PresentCount += 1;
                attendance.ColorCode = '#000000';
            }

            let field = await common.getFromFormat(attendance.Date, 'dd-mm-yyyy, day');
            field += attendance.AttendanceId.toString();
            dateFieldList.push(field);

            // A new object property will be added with name: "DD-MM-YYYY, Day+AttendanceId"
            student[field] = {
                AttendanceStatusName: attendance?.AttendanceStatusName ? attendance.AttendanceStatusName : '-',
                StatusColorCode: attendance.ColorCode,
                SubjectName: attendance.SubjectName,
            };
        });
    });

    // removing all duplicates
    dateFieldList = [...new Set(dateFieldList)];

    // sorting date fields with date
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

    // Adding N/A if any date fields is not available in student
    dbStudentAcademicYearMapping.forEach((student) => {
        dateFieldList.forEach((field) => {
            if (!student[field]) {
                student[field] = {
                    AttendanceStatusName: 'N/A',
                    StatusColorCode: '#92DFF3',
                    SubjectName: '',
                };
            }
        });
    });

    // check if all date fields is available in even one student if not then remove that date field
    let datesToRemove = [];
    dateFieldList.forEach((date) => {
        let isAnyValue = dbStudentAcademicYearMapping.find((student) => student[date].AttendanceStatusName != 'N/A');
        if (!isAnyValue) {
            dbStudentAcademicYearMapping.forEach((student) => delete student[date]);
            datesToRemove.push(date);
        }
    });
    dateFieldList = dateFieldList.filter((e) => !datesToRemove.includes(e));

    // Calculating Student Score based on Present Count
    dbStudentAcademicYearMapping.forEach(async (student) => {
        let totalCount = Object.keys(student).filter((i) => dateFieldList.includes(i) && student[i].AttendanceStatusName != 'N/A').length;

        let presentScore = await common.getPercentageType2(student.PresentCount, totalCount);
        student.Score = parseInt(presentScore);

        if (student.Score > 70) {
            student.ScoreColorCode = '#274e13';
        } else if (student.Score >= 50) {
            student.ScoreColorCode = '#f46524';
        } else if (student.Score < 50) {
            student.ScoreColorCode = '#cc0000';
        }
    });

    // Finding all Boards
    let dbBoards = await db.Board.findAll({
        attributes: ['Id', 'Name'],
        where: {
            Id: { $in: body.BoardIds },
            BranchId: Number(body.BranchId),
        },
        raw: true,
    });

    // Find all Subjects
    let subjectNames = '';
    if (body.SubjectIds?.length > 0) {
        let dbSubjects = await db.Subject.findAll({
            attributes: ['Id', 'Name'],
            where: {
                Id: { $in: body.SubjectIds },
                BranchId: Number(body.BranchId),
            },
            raw: true,
        });
        subjectNames = dbSubjects.map((i) => i.Name).join(',');
    }
    // Adding all data in a object
    let dataToReplace = {};
    dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
    dataToReplace.LocationName = dbAttendanceUserStatusMapping?.[0]?.LocationName ?? '-';
    dataToReplace.SectionName = dbAttendanceUserStatusMapping?.[0]?.SectionName ?? '-';
    dataToReplace.ClassName = dbAttendanceUserStatusMapping?.[0]?.ClassName ?? '-';
    dataToReplace.SubjectNames = subjectNames?.length == 0 ? '-' : subjectNames;
    dataToReplace.BoardName = dbBoards.map((i) => i.Name).join(', ');
    dataToReplace.FromDate = await common.getFromFormat(body.StartDate, 'dd-mm-yyyy');
    dataToReplace.ToDate = await common.getFromFormat(body.EndDate, 'dd-mm-yyyy');
    dataToReplace.ClientLogo = config.clientLogo;
    dataToReplace.ProductLogo = config.productLogo;

    return {
        dateFieldList: dateFieldList,
        dbStudentAcademicYearMapping: dbStudentAcademicYearMapping,
        dataToReplace: dataToReplace,
    };
};

// download attendance report excel
exports.DownloadExcelAttendanceWeeklyReport = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, attendanceReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        if (req.body?.SubjectId) {
            req.body.SubjectIds = [req.body.SubjectId];
        }

        let body = {
            InstituteId: Number(req.token.InstituteId),
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            LocationId: req.body.LocationId,
            BoardIds: req.body.BoardIds,
            ClassId: req.body.ClassId,
            SectionId: req.body.SectionId,
            SubjectIds: req.body.SubjectIds,
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
        };

        let { dateFieldList, dbStudentAcademicYearMapping, dataToReplace } = await exports.GetAttendanceReportData(body);

        if (dbStudentAcademicYearMapping?.length == 0 || dateFieldList?.length == 0) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        const excelBuffer = await exports.GenerateExcelAttendanceReport(dateFieldList, dbStudentAcademicYearMapping, dataToReplace);

        auditLog.addAuditLogs(
            AuditModules.AttendanceWeeklyReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        res.writeHead(200, {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Length': excelBuffer.length,
            'Content-Disposition': 'attachment; filename=AttendanceReport.xlsx',
        });
        res.end(excelBuffer);
    } catch (error) {
        common.throwException(error, res);
    }
};

// generate attendance report image
exports.GenerateImageAttendanceReport = async function (dateFieldList, dbStudentAcademicYearMapping, dataToReplace) {
    var browser, page;
    try {
        dataToReplace.StudentAttendanceHeader = `
                <tr>
                    <td class="border-0" width="15%"><strong>Student Name</strong></td>
                    <td class="border-0 text-center" width="10%"><strong>Score(%)</strong></td>
            `;
        let width = 75 / dateFieldList.length;

        dateFieldList.forEach((field) => {
            let subjectName =
                dbStudentAcademicYearMapping
                    .filter((student) => {
                        if (student[field].SubjectName) return student[field].SubjectName;
                        else return false;
                    })
                    .map((student) => student[field].SubjectName)
                    .map((e) => e)[0] ?? '-';
            dataToReplace.StudentAttendanceHeader += `
                    <td class="text-center border-0" width="${width}%">
                        <strong>
                            ${field.substring(0, 10)}<br>
                            ${field.substring(12, 15)}<br>
                            ${subjectName}
                        </strong>
                    </td>`;
        });
        dataToReplace.StudentAttendanceHeader += `</tr>`;

        dataToReplace.StudentAttendanceBody = '';
        await dbStudentAcademicYearMapping.forEach(async (student) => {
            let FirstName = student.FirstName ?? '';
            let LastName = student.LastName ?? '';
            let StudentName = FirstName + ' ' + LastName;
            if (StudentName.length > 20) {
                StudentName = StudentName.substring(0, 20) + '..';
            }
            dataToReplace.StudentAttendanceBody += `
                    <tr style="border-radius:3px;">
                        <td class="border-0"  width="15%">${StudentName}</td>
                        <td class="text-center border-0"  width="10%" style="color:${student.ScoreColorCode};font-weight:600">
                            ${student.Score}%
                        </td>`;

            dateFieldList.forEach((field) => {
                dataToReplace.StudentAttendanceBody += `<td class="text-center border-0" width="${width}%" style="color: ${student[field]['StatusColorCode']}">
                            <strong>${student[field]['AttendanceStatusName']}</strong>
                        </td>`;
            });
            dataToReplace.StudentAttendanceBody += `</tr>`;
        });

        var html = await common.readFileAsync(__dirname + '/attendance-report-weekly.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            defaultViewport: { width: 1920, height: 1080 },
        });

        var htmlToSend = template(dataToReplace);

        // we are using headless mode
        page = await browser.newPage();
        await page.setContent(htmlToSend);

        // We set the page content as the generated html by handlebars
        let content = await page.$('html');
        let imageBuffer = await content.screenshot({ omitBackground: true });

        await page.close();
        await browser.close();

        return imageBuffer;
    } catch (error) {
        await page.close();
        await browser.close();
        throw error;
    }
};

// generate attendance report excel
exports.GenerateExcelAttendanceReport = async function (dateFieldList, dbStudentAcademicYearMapping, dataToReplace) {
    // generate excel
    const workbook = new excelJS.Workbook(); // Create a new workbook
    const worksheet = workbook.addWorksheet('Attendance Report'); // New Worksheet

    /*Column headers*/
    let excelHeaders = [];
    dateFieldList.forEach((field, index) => {
        let subjectName =
            dbStudentAcademicYearMapping
                .filter((student) => {
                    if (student[field].SubjectName) return student[field].SubjectName;
                    else return false;
                })
                .map((student) => student[field].SubjectName)
                .map((e) => e)[0] ?? '-';
        let header = `${field.substring(0, 10)} \r\n ${field.substring(12, 15)} \r\n ${subjectName}`;
        let key = 'Date_' + index.toString();
        excelHeaders.push({
            header: header.toString(),
            key: key,
        });
    });

    let columns = [
        { header: 'Sr No', key: 'SrNo' },
        { header: 'Score', key: 'Score' },
        { header: 'Student Name', key: 'StudentName' },
        { header: 'Father Name', key: 'FatherName' },
        ...excelHeaders,
    ];

    // Adding Title
    worksheet.addRow([`Attendance  Report (${dataToReplace.FromDate} to ${dataToReplace.ToDate})`]);

    // merge by start row, start column, end row, end column
    worksheet.mergeCells(1, 1, 1, columns.length);
    let titleRow = worksheet.getRow(1);
    titleRow.font = { bold: true };
    titleRow.alignment = { vertical: 'middle', horizontal: 'center' };

    let detailColumns = [
        {
            header: 'Location',
            key: 'LocationName',
        },
        {
            header: 'Board',
            key: 'BoardName',
        },
        {
            header: 'Class',
            key: 'ClassName',
        },
        {
            header: 'Section',
            key: 'SectionName',
        },
        {
            header: 'Subject',
            key: 'SubjectNames',
        },
    ];

    // Adding details
    detailColumns.forEach((i) => {
        worksheet.addRow([i.header, dataToReplace[i.key] ? dataToReplace[i.key] : '-']);
    });

    // adding two since 1st row is for Title and array starts from 0
    // so we start from second row in excel
    for (let i = 2; i < detailColumns.length + 2; i++) {
        worksheet.getCell(`A${i}`).font = { bold: true };
    }

    // Table Head Row
    // Adding 3 to length: 1 for 1st Title row, 1 for blank row, 1 for starting of header
    let tableHeadRow = worksheet.getRow(detailColumns.length + 3);
    tableHeadRow.values = columns.map((i) => i.header);
    tableHeadRow.font = { bold: true };
    tableHeadRow.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };

    // Adding keys in excel
    worksheet.columns = columns.map((i) => {
        return { key: i.key };
    });

    // force the columns to be at least as long as their header row.
    // Have to take this approach because ExcelJS doesn't have an autofit property.
    worksheet.columns.forEach((column) => {
        column.width = column.key.length < 12 ? 14 : column.key.length + 5;
    });

    // Dump all the data into Excel
    dbStudentAcademicYearMapping.forEach((student, index) => {
        let FirstName = student.FirstName ?? '';
        let LastName = student.LastName ?? '';
        let StudentName = FirstName + ' ' + LastName;

        let dateFields = {};
        dateFieldList.forEach((field, i) => {
            dateFields['Date_' + i] = student[field]['AttendanceStatusName'];
        });

        let row = worksheet.addRow({
            SrNo: index + 1,
            StudentName: StudentName,
            FatherName: student?.FatherName ? student?.FatherName : '-',
            Score: `${student.Score}%`,
            ...dateFields,
        });
        row.alignment = { horizontal: 'center', vertical: 'middle' };
    });

    const excelBuffer = await workbook.xlsx.writeBuffer();

    return excelBuffer;
};

// download attendance report image
exports.DownloadImageAttendanceWeeklyReport = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, attendanceReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        if (req.body?.SubjectId) {
            req.body.SubjectIds = [req.body.SubjectId];
        }

        let body = {
            InstituteId: Number(req.token.InstituteId),
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            LocationId: req.body.LocationId,
            BoardIds: req.body.BoardIds,
            ClassId: req.body.ClassId,
            SectionId: req.body.SectionId,
            SubjectIds: req.body.SubjectIds,
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
        };

        let { dateFieldList, dbStudentAcademicYearMapping, dataToReplace } = await exports.GetAttendanceReportData(body);

        if (dbStudentAcademicYearMapping?.length == 0 || dateFieldList?.length == 0) {
            return res.status(403).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        const imageBuffer = await exports.GenerateImageAttendanceReport(dateFieldList, dbStudentAcademicYearMapping, dataToReplace);

        res.writeHead(200, {
            'Content-Type': 'image/png',
            'Content-Length': imageBuffer.length,
            'Content-Disposition': 'attachment; filename=AttendanceReport.png',
        });

        auditLog.addAuditLogs(
            AuditModules.AttendanceWeeklyReport,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        res.end(imageBuffer);
    } catch (error) {
        common.throwException(error, res);
    }
};
