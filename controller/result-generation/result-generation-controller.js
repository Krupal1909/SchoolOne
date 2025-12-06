var HttpStatusCode = require('http-status-codes');
const handlebars = require('handlebars');
const fs = require('fs');
const shell = require('shelljs');
const puppeteer = require('puppeteer');
const zip = require('adm-zip');
const StreamZip = require('node-stream-zip');
var path = require('path');
var mime = require('mime');
var Sequelize = require('sequelize');
const config = require('../../config.json');
const db = require('../../models');
var constants = require('../../constant');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

// Generate Result
exports.GenerateResult = async function (req, res) {
    try {
        let dbResultData = await db.sequelize.query(
            'Exec SP_GetDataForResultGeneration :ResultConfigurationId, :LocationId, :BoardId, :ClassId, :SectionIds, :SubjectIds, :BranchId, :AcademicYearId',
            {
                replacements: {
                    LocationId: req.body.LocationId,
                    BoardId: req.body.BoardId,
                    ResultConfigurationId: req.body.ResultConfigurationId,
                    ClassId: req.body.ClassId,
                    SectionIds: req.body.SectionIds && req.body.SectionIds.length != 0 ? req.body.SectionIds.toString() : '0',
                    SubjectIds: req.body.SubjectIds && req.body.SubjectIds.length != 0 ? req.body.SubjectIds.toString() : '0',
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
                type: Sequelize.QueryTypes.SELECT,
            }
        );
        if (dbResultData.length == 0)
            return res.json({
                data: constants.RESULT_NO_MARKS_FOUND,
                total: HttpStatusCode.CONFLICT,
            });
        let resultHistory = await db.ResultHistory.create({
            ResultConfigurationId: req.body.ResultConfigurationId,
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            ClassId: req.body.ClassId,
            SectionIds: req.body.SectionIds && req.body.SectionIds.length != 0 ? JSON.stringify(req.body.SectionIds) : null,
            AnnouncementDate: req.body.AnnouncementDate,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            CreatedBy: req.token.UserId,
            CreatedOn: new Date(),
        });
        let resultHistoryId = resultHistory.Id;

        var resultData = dbResultData.reduce((arr, el) => {
            if (el.TableNo === 2) {
                arr.push({ ...el, SubjectWiseMarks: [] });
            } else {
                arr[arr.findIndex((e) => e.StudentId == el.StudentId && e.TableNo == 2)].SubjectWiseMarks.push({ ...el });
            }
            return arr;
        }, []);
        generateResultZip(req, resultData, resultHistoryId);
        return res.json({
            data: constants.RESULT_GENERATE_SUCCESS,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function generateResultZip(req, resultData, resultHistoryId) {
    let page, browser;
    try {
        let dbResultConfiguration = await db.ResultConfiguration.findOne({
            where: {
                Id: req.body.ResultConfigurationId,
            },
        });
        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            attributes: ['InstituteName', 'InstituteAddress'],
        });

        var zipper = new zip();
        var html = await common.readFileAsync(__dirname + '/result-template.html', 'utf8');

        for (var i = 0; i < resultData.length; i++) {
            var template = handlebars.compile(JSON.parse(JSON.stringify(html)));
            let dataToReplace = {};
            dataToReplace.InstituteName = dbInstitute.InstituteName;
            dataToReplace.InstituteAddress = dbInstitute.InstituteAddress;
            dataToReplace.BranchName = req.token.BranchName;
            dataToReplace.AcademicYear =
                dbResultConfiguration.AcademicYear.toString() + '-' + (dbResultConfiguration.AcademicYear + 1).toString();
            dataToReplace.MonthAndYear = dbResultConfiguration.MonthAndYear;
            dataToReplace.StudentName = resultData[i].StudentName;
            dataToReplace.ClassName = resultData[i].ClassName;
            dataToReplace.SectionName = resultData[i].SectionName;
            dataToReplace.StudentId = resultData[i].StudentId;
            dataToReplace.SubjectWiseMarks = '';
            resultData[i].SubjectWiseMarks.forEach((markData) => {
                markData.Grade = markData.Grade || '-';
                dataToReplace.SubjectWiseMarks +=
                    `<tr>
            <td>` +
                    markData.SubjectName +
                    `</td>
            <td>` +
                    markData.ActualTotalMarks +
                    `</td>
            <td>` +
                    markData.ActualAchievedMarks +
                    `</td>
            <td>` +
                    markData.Grade +
                    `</td>
        </tr>`;
            });
            dataToReplace.ActualTotalMarks = resultData[i].ActualTotalMarks;
            dataToReplace.ActualAchievedMarks = resultData[i].ActualAchievedMarks;
            dataToReplace.Percentage = resultData[i].Percentage;
            dataToReplace.Grade = resultData[i].Grade;
            dataToReplace.ClientLogo = config.clientLogo;
            dataToReplace.ProductLogo = config.productLogo;
            var htmlToSend = template(dataToReplace);
            browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
                executablePath: '/snap/bin/chromium',
            });
            page = await browser.newPage();
            await page.setContent(htmlToSend, { waitUntil: 'load' });

            // Generate PDF buffer
            const buffer = await page.pdf({
                format: 'A4',
                printBackground: true,
            });

            await page.close();
            await browser.close();
            // let buffer = await new Promise((resolve) => {
            //     pdf.create(htmlToSend).toBuffer(function (err, buffer) {
            //         resolve(buffer);
            //     });
            // });
            zipper.addFile('StudentId-' + dataToReplace.StudentId.toString() + '.pdf', buffer);
        }
        let path = config.docRootDir + '/results';
        if (!fs.existsSync(path)) {
            shell.mkdir('-p', path);
        }
        let fileName =
            'ClassId-' + req.body.ClassId.toString() + '-' + dbResultConfiguration.MonthAndYear + new Date().getTime().toString() + '.zip';
        fs.writeFileSync(path + '/' + fileName, zipper.toBuffer());
        await db.ResultHistory.update(
            {
                Status: 'Done',
                FileName: fileName,
            },
            {
                where: {
                    Id: resultHistoryId,
                },
            }
        );
        return true;
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error);
    }
}

// Get All Result History Data
exports.GetAllResultHistory = async function (req, res) {
    try {
        let classFilter = [];
        let resultConfigFilter = [];
        let createdByData = [];
        let sectionFilter = [];
        // studentFilter = []

        // if student login
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
            classFilter.push({ Id: req.token.ClassId });
        }

        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ClassName') {
                    classFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (
                    req.body.state.filter.filters.length > 0 &&
                    req.body.state.filter.filters[i].filters[0].field == 'ResultConfigurationTitle'
                ) {
                    resultConfigFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Title');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'GeneratedBy') {
                    createdByData = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'ClassName') {
                sort = [{ model: db.Class, as: 'ClassIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ResultConfigurationTitle') {
                sort = [{ model: db.ResultConfiguration, as: 'ResultConfigurationIdData' }, 'Title', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'GeneratedBy') {
                sort = [{ model: db.User, as: 'CreatedByData' }, 'FirstName', req.body.state.sort[0].dir];
            }
        }

        // custom filters
        let customFilters = [];
        if (req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) {
            customFilters.push({ ClassId: { $in: req.body.customFilters.ClassIds } });
        }
        if (req.body.customFilters.ResultConfigurationIds && req.body.customFilters.ResultConfigurationIds.length > 0) {
            customFilters.push({ ResultConfigurationId: { $in: req.body.customFilters.ResultConfigurationIds } });
        }

        let responseData = await db.ResultHistory.findAndCountAll({
            where: {
                $and: [
                    { BranchId: parseInt(req.token.BranchId) },
                    filters,
                    customFilters,
                    // studentFilter
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('CreatedByData.FirstName'), 'GeneratedBy'],
                    [Sequelize.literal('ResultConfigIdData.Title'), 'ResultConfigurationTitle'],
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: ['Id'],
                    required: classFilter.length > 0 ? true : false,
                    where: classFilter,
                },
                {
                    model: db.ResultConfiguration,
                    as: 'ResultConfigIdData',
                    attributes: ['Id'],
                    required: resultConfigFilter.length > 0 ? true : false,
                    where: resultConfigFilter,
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                    required: createdByData.length > 0 ? true : false,
                    where: createdByData,
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        let classIds = responseData.rows.map((ele) => ele.dataValues.ClassId);
        let dbClassSectionMapping = await db.ClassSectionMapping.findAll({
            where: {
                ClassId: classIds,
            },
            attributes: {
                include: [[Sequelize.literal('SectionIdData.Name'), 'SectionName']],
            },
            include: [
                {
                    as: 'SectionIdData',
                    model: db.Section,
                    attributes: [],
                    where: sectionFilter,
                },
            ],
        });

        // get all primary exams
        let dbPrimaryExams = await db.ResultHistoryPrimaryExamMapping.findAll({
            where: {
                ResultHistoryId: { $in: responseData.rows.map((e) => e.Id) },
            },
            include: [
                {
                    model: db.Exam,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Exam.Name'), 'ExamName']],
            },
        });

        // get all secondary exams
        let dbSecondaryExams = await db.ResultHistorySecondaryExamMapping.findAll({
            where: {
                ResultHistoryId: { $in: responseData.rows.map((e) => e.Id) },
            },
            include: [
                {
                    model: db.Exam,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Exam.Name'), 'ExamName']],
            },
        });

        // set mapping data
        responseData.rows.forEach((data) => {
            let primaryExams = dbPrimaryExams.filter((e) => e.ResultHistoryId == data.Id);
            let secondaryExams = dbSecondaryExams.filter((e) => e.ResultHistoryId == data.Id);

            data.dataValues.PrimaryExamNames = primaryExams.map((e) => e.dataValues.ExamName).join(',');
            data.dataValues.PrimaryExamIds = primaryExams.map((e) => e.PrimaryExamId);
            data.dataValues.OldPrimaryExamIds = primaryExams.map((e) => e.PrimaryExamId);

            data.dataValues.SecondaryExamNames = secondaryExams.map((e) => e.dataValues.ExamName).join(',');
            data.dataValues.SecondaryExamIds = secondaryExams.map((e) => e.SecondaryExamId);
            data.dataValues.OldSecondaryExamIds = secondaryExams.map((e) => e.SecondaryExamId);

            let sectionIds = data.SectionIds ? JSON.parse(data.SectionIds) : [];
            data.dataValues.SectionList = dbClassSectionMapping
                .filter((ele) => sectionIds.length == 0 || sectionIds.includes(ele.SectionId))
                .map((e) => e.dataValues.SectionName);
        });

        auditLog.addAuditLogs(
            AuditModules.Result,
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

exports.CheckResultFile = async function (req, res) {
    try {
        let dbResultHistory = await db.ResultHistory.findOne({
            where: {
                Id: Number(req.params.resultHistoryId),
            },
        });

        if (dbResultHistory.Status != 'Done')
            return res.json({
                error: constants.RESULT_GENERATE_IN_PROGRESS,
                status: HttpStatusCode.CONFLICT,
            });

        var file = config.docRootDir + '/results/' + dbResultHistory.FileName;

        if (!fs.existsSync(file))
            return res.json({
                error: constants.RESULT_DOWNLOAD_NO_FILE_FOUND,
                status: HttpStatusCode.CONFLICT,
            });
        return res.json({
            error: constants.RESULT_FILE_EXIST,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.DownloadResult = async function (req, res) {
    try {
        let dbResultHistory = await db.ResultHistory.findOne({
            where: {
                Id: Number(req.params.resultHistoryId),
            },
        });

        if (dbResultHistory.Status != 'Done')
            return res.json({
                error: constants.RESULT_GENERATE_IN_PROGRESS,
                status: HttpStatusCode.CONFLICT,
            });

        var file = config.docRootDir + '/results/' + dbResultHistory.FileName;

        if (!fs.existsSync(file))
            return res.json({
                error: constants.RESULT_DOWNLOAD_NO_FILE_FOUND,
                status: HttpStatusCode.CONFLICT,
            });

        if (req.query.userRoleId == enums.UserRole.Student.value) {
            const zip = new StreamZip({
                file: file,
                storeEntries: true,
            });
            zip.on('ready', () => {
                // Read a file in memory
                let zipDotTxtContents = zip.entryDataSync('StudentId-' + req.query.userId.toString() + '.pdf');
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Content-Disposition', 'attachment; filename=StudentId-' + req.query.userId.toString() + '.pdf');
                res.setHeader('Content-Length', zipDotTxtContents.length);
                res.end(zipDotTxtContents);
            });
        } else {
            var filename = path.basename(file);
            var mimetype = mime.lookup(file);
            res.setHeader('Content-disposition', 'attachment; filename=' + filename);
            res.setHeader('Content-type', mimetype);
            var fileStream = fs.createReadStream(file);
            fileStream.pipe(res);
        }
    } catch (error) {
        common.throwException(error, res);
    }
};

// async function DownloadZip(res) {
//     // Generate Result
//     var fs = require('fs');
//     var zip = require('adm-zip');
//     var zipper = new zip();
//     var pdf = require('html-pdf');
//     var html = common.readFileAsync(__dirname + '/index.html', 'utf8');
//     config = {
//         "base": __dirname + '/assets',
//         "border": {
//             "top": "2in"           // default is 0, units: mm, cm, in, px
//         },
//         "header": {
//             "height": "10mm",
//             "contents": '<div style="text-align: left; padding-left:15px">HARWARD INTERNATIONAL SCHOOL</div>'
//         },
//         "footer": {
//             "height": "10mm",
//             "contents": {
//                 default: '<div style="color: #444;float:right;padding-right:15px;">{{page}}</span>/<span>{{pages}}</div>', // fallback value
//             }
//         },
//     }
//     let buffer = await new Promise((resolve) => {
//         pdf.create(html).toBuffer(function (err, buffer) {
//             resolve(buffer);
//         });
//     });
//     // pdf.create(html).toBuffer(function (err, buffer) {
//     //     console.log('This is a buffer:', Buffer.isBuffer(buffer));

//     // var zip = require('adm-zip');
//     // var zipper = new zip();
//     let options = { format: 'A4' };
//     // for (i = 0; i < file.length; i++) {
//     // buffer = await html_to_pdf.generatePdf(file, options)
//     zipper.addFile('test.pdf', buffer);
//     // }
//     var zipBuffer = zipper.toBuffer()
//     res.setHeader('Content-Type', 'application/zip')
//     res.setHeader('Content-Disposition', 'attachment; filename=test.zip')
//     res.setHeader('Content-Length', zipBuffer.length)
//     res.end(zipBuffer)
//     // });
// }

// Get Results for student

exports.GetResultsForStudent = async function (req, res) {
    try {
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
        }
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        let responseData = await db.ResultHistory.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { ClassId: parseInt(req.token.ClassId) }, filters],
            },
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
