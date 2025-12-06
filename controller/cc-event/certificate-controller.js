var HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const Sequelize = require('sequelize');
var constants = require('../../constant');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const handlebars = require('handlebars');
const fs = require('fs');
const zip = require('adm-zip');
const StreamZip = require('node-stream-zip');
var path = require('path');
var mime = require('mime');
const config = require('../../config.json');
const enums = require('../../enum');
const puppeteer = require('puppeteer');
const AuditModules = require('../../constants/AuditModules.js');
const awsS3 = require('../../utilities/aws-s3');

// eslint-disable-next-line no-unused-vars
const certificateModel = {
    Title: 'required',
    TemplateId: 'required',
    UserIds: 'required',
    BackgroundURL: 'required',
};

//Get all Certificate
exports.GetAllCertificate = async function (req, res) {
    try {
        // eslint-disable-next-line no-unused-vars
        let responseData = {
            rows: [],
            count: 0,
        };
        let dbCertificates = await db.CertificateHistory.findAll();
        dbCertificates.forEach((data) => {
            data.dataValues.UserIdsJSON = JSON.parse(data.dataValues.UserIdsJSON);
            // if (data.dataValues.UserIdsJSON.includes(req.token.UserId))
            //     responseData.rows.push(data)
        });
        auditLog.addAuditLogs(
            AuditModules.CertificateHistory,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbCertificates,
            total: dbCertificates.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Generate Certificate
exports.GenerateCertificate = async function (req, res) {
    try {
        let CertificateHistory = await db.CertificateHistory.create({
            EventId: req.body.EventId,
            Status: 'Generating',
            TemplateId: 1,
            UserRoleIdsJSON: req.body.UserRoleIdsJSON ? JSON.stringify(req.body.UserRoleIdsJSON) : null,
            UserIdsJSON: JSON.stringify(req.body.UserIdsJSON),
            ClassIdsJSON: req.body.ClassIdsJSON ? JSON.stringify(req.body.ClassIdsJSON) : null,
            SectionIdsJSON: req.body.SectionIdsJSON ? JSON.stringify(req.body.SectionIdsJSON) : null,
            CertificateHeader: req.body.CertificateHeader,
            CertificateParagraph: req.body.CertificateParagraph,
            BranchId: Number(req.token.BranchId),
            BackgroundURL: req.body.BackgroundURL,
            CreatedBy: req.token.UserId,
            CreatedOn: new Date(),
        });
        let CertificateHistoryId = CertificateHistory.Id;

        generateCertificateZip(req, CertificateHistoryId, res, CertificateHistory);

        auditLog.addAuditLogs(
            AuditModules.Certificate,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.json({
            data: constants.SUC_CERTIFICATE_GENERATE,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function generateCertificateZip(req, CertificateHistoryId, res, CertificateHistory) {
    let page, browser;
    try {
        var zipper = new zip();
        var html = await common.readFileAsync(__dirname + '/templates/template-1.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        const BackgroundURL = req.body.BackgroundURL;

        let userData = await db.User.findAll({
            where: {
                Id: { $in: req.body.UserIdsJSON },
            },
        });
        let eventData = await db.Event.findOne({
            where: {
                Id: req.body.EventId,
            },
        });

        let dateString = '';
        if (eventData.StartDate == eventData.EndDate) dateString = await common.getFromFormat(eventData.StartDate, 'dd/mm/yyyy');
        else
            dateString =
                (await common.getFromFormat(eventData.StartDate, 'dd/mm/yyyy')) +
                ' - ' +
                (await common.getFromFormat(eventData.EndDate, 'dd/mm/yyyy'));

        for (var i = 0; i < userData.length; i++) {
            let dataToReplace = {};
            let lastNameNull = userData[i].LastName != null ? userData[i].LastName : '';
            dataToReplace.ClientLogo = config.clientLogo;
            dataToReplace.ProductLogo = config.productLogo;
            dataToReplace.StudentName = userData[i].FirstName + ' ' + lastNameNull;
            dataToReplace.EventName = eventData.Title;
            dataToReplace.DateString = dateString;
            dataToReplace.SignatureImgUrl = req.body.SignatureImgUrl;
            dataToReplace.CertificateHeader = CertificateHistory.CertificateHeader;

            let certificateGenerate = {};
            certificateGenerate.CertificateGenerateData = '';

            var template2 = handlebars.compile(CertificateHistory.CertificateParagraph);

            dataToReplace.CertificateParagraph = template2({
                StudentName: dataToReplace.StudentName,
                EventName: dataToReplace.EventName,
            });
            let htmlBlock = `
            <div class="certificate-container" style="background-image: url('${BackgroundURL}')">
                <div class="certificate">
                    <div class="certificate-body">
                    <h1 class="marquee">${dataToReplace.CertificateHeader}</h1>
                    <h5 class="assignment">${dataToReplace.CertificateParagraph}</h5>
                    </div>
                </div> 
            </div>`;

            certificateGenerate.CertificateGenerateData += htmlBlock;

            browser = await puppeteer.launch({
                executablePath: '/snap/bin/chromium',
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox'],
            });

            var htmlToSend = template(certificateGenerate);
            page = await browser.newPage();
            await page.setContent(htmlToSend, { waitUntil: 'load' });
            const pdfBuffer = await page.pdf({ printBackground: true, preferCSSPageSize: true });
            await page.close();
            await browser.close();
            // var htmlToSend = template(dataToReplace);
            // let buffer = await new Promise((resolve) => {
            //     pdf.create(htmlToSend, options).toBuffer(function (err, buffer) {
            //         resolve(buffer);
            //     });
            // });
            zipper.addFile(userData[i].UserRoleId.toString() + '-' + userData[i].FirstName + lastNameNull + '.pdf', pdfBuffer);
        }

        // let path = config.docRootDir + '/certificates';
        // if (!fs.existsSync(path)) {
        //     shell.mkdir('-p', path);
        // }
        let fileName = eventData.Title + ' - ' + new Date().getTime().toString() + '.zip';
        // let fileUrl = config.virtualDirBaseUrl + 'certificates/' + fileName;

        let fileUrl = await awsS3.uploadFile('certificates' + '/' + fileName, zipper.toBuffer());
        
        // fs.writeFileSync(path + '/' + fileName, zipper.toBuffer());
        await db.CertificateHistory.update(
            {
                Status: 'Done',
                FileUrl: fileUrl,
                FileName: fileName,
            },
            {
                where: {
                    Id: CertificateHistoryId,
                },
            }
        );
        return true;
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
}

// Download Certificate
exports.DownloadCertificate = async function (req, res) {
    try {
        let dbCertificateHistory = await db.CertificateHistory.findOne({
            where: {
                Id: Number(req.params.certificateHistoryId),
            },
        });

        if (dbCertificateHistory.Status != 'Done')
            return res.json({
                error: constants.CERITIFICATE_GENERATE_IN_PROGRESS,
                status: HttpStatusCode.CONFLICT,
            });

        var file = config.docRootDir + '/certificates/' + dbCertificateHistory.FileName;

        if (!fs.existsSync(file))
            return res.json({
                error: constants.CERTIFICATE_DOWNLOAD_NO_FILE_FOUND,
                status: HttpStatusCode.CONFLICT,
            });

        if (req.query.userRoleId == enums.UserRole.Student.value || req.query.userRoleId == enums.UserRole.Faculty.value) {
            const zip = new StreamZip({
                file: file,
                storeEntries: true,
            });
            zip.on('ready', () => {
                // Read a file in memory
                let zipDotTxtContents = zip.entryDataSync(
                    req.token.UserRoleId.toString() + '-' + req.token.FistName + req.token.LastName + '.pdf'
                );
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader(
                    'Content-Disposition',
                    'attachment; filename=' + req.token.UserRoleId.toString() + '-' + req.token.FistName + req.token.LastName + '.pdf'
                );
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

exports.GetAllCertificateBackgroundImages = async function (req, res) {
    try {
        const dbCertificateHistory = await db.CertificateHistory.findAll({
            where: {
                BackgroundURL: { $ne: null },
            },
            attributes: [[Sequelize.fn('MAX', Sequelize.col('Id')), 'Id'], 'BackgroundURL'],
            order: [[Sequelize.col('Id'), 'DESC']],
            group: ['BackgroundURL'],
            limit: 1,
        });

        let BackgroundURLArray = dbCertificateHistory.map((i) => i.BackgroundURL);

        return res.json({
            status: HttpStatusCode.OK,
            data: BackgroundURLArray,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
