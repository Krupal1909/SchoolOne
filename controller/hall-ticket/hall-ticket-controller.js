var HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const handlebars = require('handlebars');
const fs = require('fs');
const zip = require('adm-zip');
const StreamZip = require('node-stream-zip');
var path = require('path');
var mime = require('mime');
const puppeteer = require('puppeteer');
const db = require('../../models');
var constants = require('../../constant');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const config = require('../../config.json');
const AuditModules = require('../../constants/AuditModules.js');
const awsS3 = require('../../utilities/aws-s3');

//Get all HallTicket
exports.GetAllHallTicket = async function (req, res) {
    try {
        const whereCondition = {};

        if (req?.token?.UserRoleId == enums.UserRole.Student.value) {
            whereCondition.StudentAcademicYearMappingId = req.token.StudentAcademicYearMappingId;
        }

        let responseData = await db.HallTicketHistory.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('SectionIdData.Name'), 'SectionName'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: [],
                },
                {
                    model: db.Section,
                    as: 'SectionIdData',
                    attributes: [],
                },
                {
                    model: db.HallTicketHistoryStudentAcademicYearMapping,
                    attributes: [],
                    where: whereCondition,
                },
            ],
            order: [['Id', 'DESC']],
        });

        // get exams
        let dbHallTicketHistoryExamMapping = await db.HallTicketHistoryExamMapping.findAll({
            where: {
                HallTicketHistoryId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
            },
            include: [
                {
                    model: db.Exam,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Exam.Name'), 'ExamName']],
            },
        });

        // get student academic year mapping
        let dbHallTicketHistoryStudentAcademicYearMapping = await db.HallTicketHistoryStudentAcademicYearMapping.findAll({
            where: {
                HallTicketHistoryId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
                ...whereCondition,
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'LastName'],
                ],
            },
        });

        // set data
        responseData.rows.forEach((data) => {
            if (data.dataValues.Status) {
                data.dataValues.StatusName = enums.HallTicketStatus.enums
                    .find((e) => e.value == data.dataValues.Status)
                    .key.replace(/([A-Z])/g, ' $1')
                    .trim();
            }
            data.dataValues.ExamNames = dbHallTicketHistoryExamMapping
                .filter((e) => e.HallTicketHistoryId == data.Id)
                .map((e) => e.dataValues.ExamName)
                .filter((e) => e)
                .join(', ');
            data.dataValues.StudentNames = dbHallTicketHistoryStudentAcademicYearMapping
                .filter((e) => e.HallTicketHistoryId == data.Id)
                .map((e) => e.dataValues.FirstName + ' ' + e.dataValues.LastName)
                .filter((e) => e)
                .join(', ');
        });

        auditLog.addAuditLogs(
            AuditModules.HallTicket,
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

// Generate HallTicket
exports.GenerateHallTicket = async function (req, res) {
    try {
        // create id-card history
        let hallTicketHistory = await db.HallTicketHistory.create({
            Status: enums.HallTicketStatus.Pending.value,
            MonthYear: req.body.MonthYear,
            Examination: req.body.Examination,
            ExamCentre: req.body.ExamCentre,
            ExamCentreNo: req.body.ExamCentreNo,
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            ClassId: req.body.ClassId,
            SectionId: req.body.SectionId,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            CreatedBy: req.token.UserId,
            CreatedOn: new Date(),
        });
        let hallTicketHistoryId = hallTicketHistory.Id;

        // create mapping entries
        // exam mapping entries
        if (req.body.ExamIds && req.body.ExamIds.length > 0) {
            let userDataToInsert = req.body.ExamIds.map((e) => new Object({ ExamId: e, HallTicketHistoryId: hallTicketHistoryId }));
            await db.HallTicketHistoryExamMapping.bulkCreate(userDataToInsert);
        }
        // stduentAcademicYear mapping entries
        if (req.body.StudentAcademicYearMappingIds && req.body.StudentAcademicYearMappingIds.length > 0) {
            let stduentAcademicYearDataToInsert = req.body.StudentAcademicYearMappingIds.map(
                (e) => new Object({ StudentAcademicYearMappingId: e, HallTicketHistoryId: hallTicketHistoryId })
            );
            await db.HallTicketHistoryStudentAcademicYearMapping.bulkCreate(stduentAcademicYearDataToInsert);
        }

        // generate zip file
        generateHallTicketZip(req, hallTicketHistoryId, res);

        auditLog.addAuditLogs(
            AuditModules.HallTicket,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            data: constants.SUC_HALL_TICKET_GENERATE,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function generateHallTicketZip(req, hallTicketHistoryId, res) {
    let page, browser;
    try {
        // get template
        var html = await common.readFileAsync(__dirname + '/templates/template.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        // get institute details
        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.headers.instituteid),
            },
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('UserProfile.AddressLine1'), 'AddressLine1']],
            },
        });

        // get class name
        let dbClass = await db.Class.findOne({
            where: { Id: req.body.ClassId },
        });

        // get Section name
        let dbSection = await db.Section.findOne({
            where: { Id: req.body.SectionId },
        });

        // get academic year name
        let dbAcademicYear = await db.AcademicYear.findOne({
            where: { Id: Number(req.token.AcademicYearId) },
        });

        // get exam subjects
        let dbExamSubject = await db.ExamSubjectMapping.findAll({
            where: { ExamId: { $in: req.body.ExamIds } },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
                {
                    model: db.Exam,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Subject.Name'), 'SubjectName'],
                    [Sequelize.col('Subject.Code'), 'SubjectCode'],
                    [Sequelize.col('Exam.Date'), 'ExamDate'],
                    [Sequelize.col('Exam.StartTimeInString'), 'ExamStartTime'],
                    [Sequelize.col('Exam.EndTimeInString'), 'ExamEndTime'],
                ],
            },
            order: [[{ model: db.Exam }, 'Date', 'ASC']],
        });

        // get students
        let studentData = await db.StudentAcademicYearMapping.findAll({
            where: {
                Id: { $in: req.body.StudentAcademicYearMappingIds },
            },
            include: [
                {
                    model: db.Student,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.UserProfile.MiddleName'), 'MiddleName'],
                    [Sequelize.col('Student.UserProfile.BirthDate'), 'BirthDate'],
                    [Sequelize.col('Student.UserProfile.Age'), 'Age'],
                    [Sequelize.col('Student.UserProfile.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.col('Student.FirstName'), 'FirstName'],
                    [Sequelize.col('Student.LastName'), 'LastName'],
                    [Sequelize.col('Student.FatherName'), 'FatherName'],
                    [Sequelize.col('Student.MotherName'), 'MotherName'],
                    [Sequelize.col('Student.RollNo'), 'RollNo'],
                    [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                    [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                ],
            },
        });

        // get student subjects
        let dbStudentSubjects = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: studentData.map((e) => e.Id) },
            },
        });

        var zipper = new zip();
        for (var i = 0; i < studentData.length; i++) {
            let dataToReplace = {};
            dataToReplace.AcademicYearTitle = dbAcademicYear.Title ?? '';
            dataToReplace.InstituteName = dbInstitute.Name ?? '';
            dataToReplace.InstituteEmail = dbInstitute.InstituteEmail ?? '';
            dataToReplace.InstituteMobile = dbInstitute.InstituteContactNumber ?? '';
            dataToReplace.InstituteAddress = dbInstitute.dataValues.AddressLine1 ? dbInstitute.dataValues.AddressLine1 : '';
            dataToReplace.UserProfileImage = studentData[i].dataValues.UserProfileImage ?? constants.NO_PROFILE_IMG_URL;
            dataToReplace.StudentName = studentData[i].dataValues.FirstName ?? '';
            if (studentData[i].dataValues.MiddleName) dataToReplace.StudentName += ' ' + (studentData[i].dataValues.MiddleName ?? '');
            if (studentData[i].dataValues.LastName) dataToReplace.StudentName += ' ' + (studentData[i].dataValues.LastName ?? '');
            dataToReplace.FatherName = studentData[i].dataValues.FatherName ?? '-';
            dataToReplace.MotherName = studentData[i].dataValues.MotherName ?? '-';
            dataToReplace.RollNo = studentData[i].dataValues.RollNo ?? '-';
            dataToReplace.SchoolSrNo = studentData[i].dataValues.SchoolSrNo ?? '-';
            dataToReplace.EnrolmentNo = studentData[i].dataValues.EnrolmentNo ?? '-';
            dataToReplace.ClassName = dbClass.Name ?? '-';
            dataToReplace.SectionName = dbSection.Name ?? '-';
            dataToReplace.MonthYear = req.body.MonthYear ?? '-';
            dataToReplace.Examination = req.body.Examination ?? '-';
            if (req.body.Note1) dataToReplace.Note = `<span>* ${req.body.Note1}</span>`;
            if (req.body.Note2) dataToReplace.Note += `<br/><span>* ${req.body.Note2}</span>`;
            if (req.body.Note3) dataToReplace.Note += `<br/><span>* ${req.body.Note3}</span>`;
            if (req.body.Note4) dataToReplace.Note += `<br/><span>* ${req.body.Note4}</span>`;
            dataToReplace.ExamCentre = req.body.ExamCentre ?? '-';
            dataToReplace.ExamCentreNo = req.body.ExamCentreNo ?? '-';
            dataToReplace.BirthDate = studentData[i].dataValues.BirthDate
                ? await common.getFromFormat(studentData[i].dataValues.BirthDate, 'dd/mm/yyyy')
                : '-';
            dataToReplace.ProductLogo = config.productLogo;
            dataToReplace.ClientLogo = dbInstitute.Logo ?? config.clientLogo;

            // get student's subject
            let studentSubject = dbStudentSubjects.filter((e) => e.StudentAcademicYearMappingId == studentData[i].Id);
            dataToReplace.SubjectDetails = '';
            // await dbExamSubject.forEach(async data => {

            for (let j = 0; j < dbExamSubject.length; j++) {
                if (studentSubject.map((e) => e.SubjectId).includes(dbExamSubject[j].SubjectId)) {
                    let examDate = await common.getFromFormat(dbExamSubject[j].dataValues.ExamDate, 'mmm, dd,yyyy');
                    let startTime = await common.convertTimFormatFrom24To12(dbExamSubject[j].dataValues.ExamStartTime);
                    let endTime = await common.convertTimFormatFrom24To12(dbExamSubject[j].dataValues.ExamEndTime);
                    dataToReplace.SubjectDetails +=
                        `<tr>
                    <td class="text-center">` +
                        (dbExamSubject[j].dataValues.SubjectCode ?? '-') +
                        `</td>
                    <td class="text-center">` +
                        dbExamSubject[j].dataValues.SubjectName +
                        `</td>
                    <td class="text-center">` +
                        examDate +
                        `</td>    
                    <td class="text-center">` +
                        startTime +
                        ' - ' +
                        endTime +
                        `</td>
                    <td class="text-center"></td>
                </tr>`;
                    // })
                }
            }

            // replace values in html
            var htmlToSend = template(dataToReplace);

            browser = await puppeteer.launch({
                executablePath: '/snap/bin/chromium',
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
            });
            page = await browser.newPage();
            await page.setContent(htmlToSend, { waitUntil: 'load' });

            // let options = {
            //     format: 'A4',
            //     orientation: 'portrait',
            //     height: '15.5in',
            //     width: '14.3in',
            // };
            // let file = { content: htmlToSend };
            // buffer = await html_to_pdf.generatePdf(file, options)
            const buffer = await page.pdf({
                format: 'A4',
                printBackground: true,
            });
            await page.close();
            await browser.close();

            zipper.addFile(
                studentData[i].dataValues.FirstName +
                    '_' +
                    studentData[i].dataValues.LastName +
                    '_' +
                    studentData[i].dataValues.Id +
                    '.pdf',
                buffer
            );
        }

        // let path = config.docRootDir + '/hall_ticket';
        // if (!fs.existsSync(path)) {
        //     shell.mkdir('-p', path);
        // }

        let fileName = new Date().getTime().toString() + '.zip';
        // let fileUrl = config.virtualDirBaseUrl + 'hall_ticket/' + fileName;
        // fs.writeFileSync(path + '/' + fileName, zipper.toBuffer());

        let fileUrl = await awsS3.uploadFile('hall_ticket' + '/' + fileName, zipper.toBuffer());

        await db.HallTicketHistory.update(
            {
                Status: enums.HallTicketStatus.Generated.value,
                FileUrl: fileUrl,
                FileName: fileName,
            },
            {
                where: {
                    Id: hallTicketHistoryId,
                },
            }
        );
        return true;
    } catch (error) {
        await page.close();
        await browser.close();
        await db.HallTicketHistory.update(
            {
                Status: enums.HallTicketStatus.Failed.value,
            },
            {
                where: {
                    Id: hallTicketHistoryId,
                },
            }
        );
        common.throwException(error, res);
    }
}

// Download HallTicket
exports.DownloadHallTicket = async function (req, res) {
    try {
        let dbHallTicketHistory = await db.HallTicketHistory.findOne({
            where: {
                Id: Number(req.params.hallTicketHistoryId),
            },
        });

        if (dbHallTicketHistory.Status != enums.HallTicketStatus.Generated.value)
            return res.json({
                error: constants.CERITIFICATE_GENERATE_IN_PROGRESS,
                status: HttpStatusCode.CONFLICT,
            });

        var file = config.docRootDir + '/hall_ticket/' + dbHallTicketHistory.FileName;

        if (!fs.existsSync(file))
            return res.json({
                error: constants.ERR_NO_FILE_FOUND,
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

// Download HallTicket by User
exports.DownloadHallTicketByUser = async function (req, res) {
    try {
        let dbHallTicketHistoryStudentAcademicYearMapping = await db.HallTicketHistoryStudentAcademicYearMapping.findOne({
            where: {
                HallTicketHistoryId: Number(req.params.hallTicketHistoryId),
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            },
            include: [
                {
                    model: db.HallTicketHistory,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                    },
                },
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('HallTicketHistory.FileUrl'), 'FileUrl'],
                    [Sequelize.col('HallTicketHistory.FileName'), 'FileName'],
                    [Sequelize.col('HallTicketHistory.Status'), 'Status'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                ],
            },
        });

        if (!dbHallTicketHistoryStudentAcademicYearMapping)
            return res.json({
                error: constants.HALL_TICKET_DOWNLOAD_NO_FILE_FOUND,
                status: HttpStatusCode.CONFLICT,
            });

        if (dbHallTicketHistoryStudentAcademicYearMapping.dataValues.Status != enums.HallTicketStatus.Generated.value)
            return res.json({
                error: constants.HALL_TICKET_GENERATE_IN_PROGRESS,
                status: HttpStatusCode.CONFLICT,
            });

        var file = config.docRootDir + '/hall_ticket/' + dbHallTicketHistoryStudentAcademicYearMapping.dataValues.FileName;

        if (!fs.existsSync(file))
            return res.json({
                error: constants.HALL_TICKET_DOWNLOAD_NO_FILE_FOUND,
                status: HttpStatusCode.CONFLICT,
            });

        const zip = new StreamZip({
            file: file,
            storeEntries: true,
        });

        zip.on('ready', () => {
            // Read a file in memory
            let zipDotTxtContents = zip.entryDataSync(
                dbHallTicketHistoryStudentAcademicYearMapping.dataValues.FirstName +
                    '_' +
                    dbHallTicketHistoryStudentAcademicYearMapping.dataValues.LastName +
                    '_' +
                    dbHallTicketHistoryStudentAcademicYearMapping.dataValues.EnrolmentNo +
                    '.pdf'
            );
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader(
                'Content-Disposition',
                'attachment; filename=' +
                    dbHallTicketHistoryStudentAcademicYearMapping.dataValues.FirstName +
                    '_' +
                    dbHallTicketHistoryStudentAcademicYearMapping.dataValues.LastName +
                    '_' +
                    dbHallTicketHistoryStudentAcademicYearMapping.dataValues.EnrolmentNo +
                    '.pdf'
            );
            res.setHeader('Content-Length', zipDotTxtContents.length);
            res.end(zipDotTxtContents);
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
