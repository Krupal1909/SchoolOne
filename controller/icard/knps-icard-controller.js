var HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const handlebars = require('handlebars');
const fs = require('fs');
var path = require('path');
var mime = require('mime');
const puppeteer = require('puppeteer');

const db = require('../../models');
var constants = require('../../constant');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const config = require('../../config.json');
const validator = require('../../utilities/validate-data');
const moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const awsS3 = require('../../utilities/aws-s3');

const generateModel = {
    // ClassIds: 'required',
    // SectionIds: 'required',
    // UserIds: 'required',
    BackgroundURL: 'required',
};

// get all IdCard
exports.GetAllIdCard = async function (req, res) {
    try {
        let responseData = await db.IdCardHistory.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        // get classes
        let dbIdCardHistoryClassMapping = await db.IdCardHistoryClassMapping.findAll({
            where: {
                IdCardHistoryId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
            },
            include: [
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Class.Name'), 'ClassName']],
            },
        });

        // get sections
        let dbIdCardHistorySectionMapping = await db.IdCardHistorySectionMapping.findAll({
            where: {
                IdCardHistoryId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
        });

        // get locations
        let dbIdCardHistoryLocationMapping = await db.IdCardHistoryLocationMapping.findAll({
            where: {
                IdCardHistoryId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
            },
            include: [
                {
                    model: db.Location,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Location.Name'), 'LocationName']],
            },
        });

        // get user
        let dbIdCardHistoryUserMapping = await db.IdCardHistoryUserMapping.findAll({
            where: {
                IdCardHistoryId: {
                    $in: responseData.rows.map((e) => e.Id),
                },
            },
            include: [
                {
                    model: db.User,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('User.FirstName'), 'FirstName'],
                    [Sequelize.col('User.LastName'), 'LastName'],
                ],
            },
        });

        // set data
        responseData.rows.forEach((data) => {
            if (data.dataValues.Status) {
                data.dataValues.StatusName = enums.IdCardStatus.enums
                    .find((e) => e.value == data.dataValues.Status)
                    .key.replace(/([A-Z])/g, ' $1')
                    .trim();
            }
            data.dataValues.Users = dbIdCardHistoryUserMapping
                .filter((e) => e.IdCardHistoryId == data.Id)
                .map((e) => e.dataValues.FirstName + ' ' + e.dataValues.LastName)
                .filter((e) => e)
                .join(', ');
            data.dataValues.LocationNames = dbIdCardHistoryLocationMapping
                .filter((e) => e.IdCardHistoryId == data.Id)
                .map((e) => e.dataValues.LocationName)
                .filter((e) => e)
                .join(', ');
            data.dataValues.SectionNames = dbIdCardHistorySectionMapping
                .filter((e) => e.IdCardHistoryId == data.Id)
                .map((e) => e.dataValues.SectionName)
                .filter((e) => e)
                .join(', ');
            data.dataValues.ClassNames = dbIdCardHistoryClassMapping
                .filter((e) => e.IdCardHistoryId == data.Id)
                .map((e) => e.dataValues.ClassName)
                .filter((e) => e)
                .join(', ');
        });

        auditLog.addAuditLogs(
            AuditModules.ICard,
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

// Generate IdCard
exports.KnpsGenerateIdCard = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, generateModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // create id-card history
        let idCardHistory = await db.IdCardHistory.create(
            {
                Status: enums.IdCardStatus.Pending.value,
                // UserRoleId: enums.UserRole.Student.value,
                UserRoleId: req.body.UserRoleId,
                BackgroundURL: req.body.BackgroundURL,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                CreatedBy: req.token.UserId,
                CreatedOn: new Date(),
            },
            {
                transaction,
            }
        );
        let icardHistoryId = idCardHistory.Id;

        // create mapping entries
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            // class mapping entries
            if (req.body.ClassIds && req.body.ClassIds.length > 0) {
                let classDataToInsert = req.body.ClassIds.map((e) => new Object({ ClassId: e, IdCardHistoryId: icardHistoryId }));
                await db.IdCardHistoryClassMapping.bulkCreate(classDataToInsert, {
                    transaction,
                });
            }
            if (!req.body.UserIds || req.body.UserIds.length === 0) {
                let allStudents = await db.StudentAcademicYearMapping.findAll({
                    where: {
                        AcademicYearId: Number(req.token.AcademicYearId),
                        ClassId: { $in: req.body.ClassIds },
                        IsDeleted: false,
                    },
                    attributes: {
                        include: [[Sequelize.col('Student.UserId'), 'UserId']],
                    },
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                            where: {
                                IsDeleted: false,
                            },
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                req.body.UserIds = allStudents.map((i) => i.UserId);
            }

            // location mapping entries
            if (req.body.LocationIds && req.body.LocationIds.length > 0) {
                let locationDataToInsert = req.body.LocationIds.map((e) => new Object({ LocationId: e, IdCardHistoryId: icardHistoryId }));
                await db.IdCardHistoryLocationMapping.bulkCreate(locationDataToInsert, {
                    transaction,
                });
            }

            // section mapping entries
            if (req.body.SectionIds && req.body.SectionIds.length > 0) {
                let sectionDataToInsert = req.body.SectionIds.map((e) => new Object({ SectionId: e, IdCardHistoryId: icardHistoryId }));
                await db.IdCardHistorySectionMapping.bulkCreate(sectionDataToInsert, {
                    transaction,
                });
            }
        } else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            if (!req.body.UserIds || req.body.UserIds.length === 0) {
                let allFaculty = await db.Faculty.findAll({
                    where: {
                        IsDeleted: false,
                    },
                    raw: true,
                    nest: true,
                });
                req.body.UserIds = allFaculty.map((i) => i.UserId);
            }
        }

        // user mapping entries
        let userDataToInsert = req.body.UserIds.map((e) => new Object({ UserId: e, IdCardHistoryId: icardHistoryId }));
        await db.IdCardHistoryUserMapping.bulkCreate(userDataToInsert, {
            transaction,
        });

        // generate zip file
        // let pdfBuffer = await storeIdCardPDF(req, icardHistoryId, transaction);

        auditLog.addAuditLogs(
            AuditModules.ICard,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        await transaction.commit();

        generateAndStoreIdCardPDF(req, icardHistoryId);
        return res.json({
            data: constants.SUC_ICARD_GENERATE,
            status: HttpStatusCode.OK,
        });
        // res.writeHead(200, {
        //     'Content-Type': 'application/pdf',
        //     'Content-Length': pdfBuffer.length,
        //     'Content-disposition': 'attachment;',
        // });
        // res.end(pdfBuffer);
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function generateAndStoreIdCardPDF(req, IdCardHistoryId) {
    try {
        const pdfBuffer = await knpsCreateIdCardPDF(req);

        // let docPath = config.docRootDir + '/icards';
        // if (!fs.existsSync(docPath)) {
        //     shell.mkdir('-p', docPath);
        // }
        let fileName = new Date().getTime().toString() + '.pdf';
        // let fileUrl = config.virtualDirBaseUrl + 'icards/' + fileName;
        // fs.writeFileSync(docPath + '/' + fileName, pdfBuffer);
        let fileUrl = await awsS3.uploadFile('icards' + '/' + fileName, pdfBuffer);

        await db.IdCardHistory.update(
            {
                Status: enums.IdCardStatus.Generated.value,
                FileUrl: fileUrl,
                FileName: fileName,
            },
            {
                where: {
                    Id: IdCardHistoryId,
                },
                // transaction
            }
        );
        return pdfBuffer;
    } catch (error) {
        await db.IdCardHistory.update(
            {
                Status: enums.IdCardStatus.Failed.value,
            },
            {
                where: {
                    Id: IdCardHistoryId,
                },
                // transaction
            }
        );
        common.throwException(error);
        return error;
    }
}

async function knpsCreateIdCardPDF(req) {
    let page, browser;
    try {
        var html = await common.readFileAsync(__dirname + '/templates/knpis-id-card-template.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        let userData = await db.User.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                Id: { $in: req.body.UserIds },
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
                    [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
                    [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
                ],
            },
            raw: true,
            nest: true,
        });

        let dbUsersData = [];
        if (req.body.UserRoleId == enums.UserRole.Student.value) {
            let studentUsers = userData.filter((e) => e.UserRoleId == enums.UserRole.Student.value);
            dbUsersData = await db.Student.findAll({
                where: {
                    UserId: { $in: studentUsers.map((e) => e.Id) },
                    BranchId: Number(req.token.BranchId),
                },
            });
            let dbStudentYearMapping = await db.StudentAcademicYearMapping.findAll({
                where: {
                    StudentId: { $in: dbUsersData.map((e) => e.Id) },
                    AcademicYearId: Number(req.token.AcademicYearId),
                    IsDeleted: false,
                },
                include: [
                    {
                        model: db.Class,
                        as: 'ClassIdData',
                        attributes: [],
                    },
                ],
                attributes: {
                    include: [[Sequelize.literal('ClassIdData.Name'), 'ClassName']],
                },
                raw: true,
                nest: true,
            });

            dbUsersData.forEach((row) => {
                row.StudentAcademicYear = dbStudentYearMapping.find((i) => i.StudentId == row.Id);
            });

            var dbStudentSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: { $in: dbStudentYearMapping.map((e) => e.Id) },
                },
                include: [
                    {
                        model: db.Section,
                        as: 'SectionIdData',
                        attributes: [],
                    },
                ],
                attributes: {
                    include: [[Sequelize.literal('SectionIdData.Name'), 'SectionName']],
                },
                raw: true,
                nest: true,
            });
        } else if (req.body.UserRoleId == enums.UserRole.Faculty.value) {
            let facultyUsers = userData.filter((e) => e.UserRoleId == enums.UserRole.Faculty.value);
            dbUsersData = await db.Faculty.findAll({
                where: {
                    UserId: { $in: facultyUsers.map((i) => i.Id) },
                    BranchId: Number(req.token.BranchId),
                    IsDeleted: false,
                },
                raw: true,
            });

            let dbFacultySubjectMapping = await db.FacultySubjectMapping.findAll({
                where: {
                    FacultyId: { $in: dbUsersData.map((e) => e.Id) },
                },
                include: [
                    {
                        model: db.Subject,
                        attributes: [],
                    },
                ],
                attributes: {
                    include: [[Sequelize.col('Subject.Name'), 'SubjectName']],
                },
                raw: true,
                nest: true,
            });

            dbUsersData.forEach((row) => {
                row.SubjectNames = dbFacultySubjectMapping
                    .filter((i) => i.FacultyId == row.Id)
                    .map((i) => i.SubjectName)
                    .join(', ');
            });
        }

        let bgImgData = req.body.BackgroundURL;

        let idCardToGenerate = {};
        idCardToGenerate.IdCardData = '';

        // Map Gender from integer to string
        const genderMap = {
            1: 'Male',
            2: 'Female',
            3: 'Other',
        };

        for (var i = 0; i < userData.length; i++) {
            if (req.body.UserRoleId == enums.UserRole.Student.value) {
                let Student = dbUsersData.find((e) => e.UserId == userData[i].Id);
                if (!Student || !Student.StudentAcademicYear) return true;

                let StudentAcademicSection = Student.StudentAcademicYear
                    ? dbStudentSectionMapping
                          .filter((e) => e.StudentAcademicYearMappingId == Student.StudentAcademicYear.Id)
                          .map((i) => i.SectionName)
                          .join(', ')
                    : '';
                let dataToReplace = {};
                dataToReplace.UserProfileImage = userData[i].UserProfileImage ?? constants.NO_PROFILE_IMG_URL;
                let studentName = '';
                if (userData[i].FirstName) studentName = userData[i].FirstName;
                if (userData[i].LastName) studentName = studentName + ' ' + userData[i].LastName;

                dataToReplace.StudentName = studentName;
                dataToReplace.FatherName = Student.FatherName ?? '';
                dataToReplace.ClassName = Student.StudentAcademicYear.ClassName;
                dataToReplace.SectionName = StudentAcademicSection;
                // dataToReplace.UniversityRollNo = Student.UniversityRollNo;
                dataToReplace.ClassRollNo = Student.RollNo;
                // dataToReplace.Address = userData[i].AddressLine1 ?? '-';
                dataToReplace.Address = Student.PermanentAddress ?? '-';
                dataToReplace.ContactNumber = userData[i].ContactNumber ?? '-';
                dataToReplace.ClassRollNo = Student.RollNo;
                dataToReplace.BirthDate = userData[i].BirthDate ?? '-';
                dataToReplace.Gender = genderMap[userData[i].Gender] ?? '-';

                // Format the phone number to +91 12345 67890
                const formatContactNumber = (phoneNumber) => {
                    if (phoneNumber.startsWith('+91')) {
                        const mainNumber = phoneNumber.slice(3).trim().replace(/\s+/g, '');
                        return `+91 ${mainNumber.slice(0, 5)} ${mainNumber.slice(5)}`;
                    }
                    return phoneNumber;
                };

                //Formatting Date To DD/MM/YYYY from YYYY-MM-DD
                const formatDate = (dateString) => {
                    const date = new Date(dateString);

                    if (isNaN(date.getTime())) {
                        return '-';
                    }

                    const day = String(date.getDate()).padStart(2, '0');
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const year = date.getFullYear();
                    return `${day}/${month}/${year}`;
                };

                // Format the Contact Number and Birthdate
                const formattedContactNumber = formatContactNumber(dataToReplace.ContactNumber);
                const formattedBirthDate = formatDate(dataToReplace.BirthDate);

                let htmlBlock = `
                        <div class="p-0 single_card" id="single-card${i}" style="display: block; background-repeat: no-repeat; width: 580px; height: 934px; page-break-after: always;">
                            <div class="card card-background border-dark" style=" width: 580px; height: 934px; background-image: url(${bgImgData});">
                                <div class="text-center mx-auto" style="max-width: 90%">
                                    <img class="img user_profile_img" style=" width: 255px; height: 255px; margin-top: 300px; border-radius: 50%; border: 5px solid #293B79; object-fit: cover; background-color: #293B79;" src="${dataToReplace.UserProfileImage}"/>
                                    <p class="custom-text" style="font-size: 25px; font-weight: 600; margin-top: 10px">
                                        <b>${dataToReplace.StudentName}</b>
                                    </p>
                                    <p class="custom-text-detail" style=" color:#78B43C; font-size:25px; font-weight:700; text-decoration: underline; text-underline-offset: 15px; text-decoration-thickness: 5px;">
                                        <u>Grade - ${dataToReplace.ClassName}  (${dataToReplace.SectionName})</u>
                                    </p>
                                    <p class="custom-text-detail" style="font-size:25px; font-weight:600; margin-top:30px;">
                                        Phone : ${formattedContactNumber}
                                    </p>
                                    <p class="custom-text-detail" style="font-size:25px; font-weight:600;">
                                        D.O.B : ${formattedBirthDate}
                                    </p>
                                    <p class="custom-text-detail" style="font-size:25px; font-weight:600;">
                                        Gender : ${dataToReplace.Gender}
                                    </p>
                                    <p class="custom-text-detail" style="
                                        color: #F6CE46;
                                        margin-top: 75px;
                                        line-height: 26px;
                                        font-size:20px; 
                                        font-weight:600;
                                        display: -webkit-box;
                                        -webkit-line-clamp: 3;
                                        -webkit-box-orient: vertical;
                                        overflow: hidden;
                                        text-overflow: ellipsis;
                                    ">Address : ${dataToReplace.Address}</p>
                                </div>
                            </div>
                        </div>`;

                idCardToGenerate.IdCardData += htmlBlock;
            } else {
                let facultyObj = dbUsersData.find((e) => e.UserId == userData[i].Id);
                if (!facultyObj) return true;

                let dataToReplace = {};
                dataToReplace.UserProfileImage = userData[i].UserProfileImage ?? constants.NO_PROFILE_IMG_URL;
                let facultyName = '';
                if (userData[i].FirstName) facultyName = userData[i].FirstName;
                if (userData[i].LastName) facultyName = facultyName + ' ' + userData[i].LastName;

                dataToReplace.FacultyName = facultyName;
                dataToReplace.JobTitle = facultyObj.JobTitle ?? '-';
                dataToReplace.SubjectNames = facultyObj.SubjectNames ? `Department of ${facultyObj.SubjectNames}` : '-';
                dataToReplace.Address = facultyObj.Address ?? '-';
                dataToReplace.ContactNumber = userData[i].ContactNumber ?? '-';
                dataToReplace.RetirementDate = facultyObj.RetirementDate ? moment(facultyObj.RetirementDate).format('DD.MM.YYYY') : '-';

                let htmlBlock = `<div class="p-0 single_card" id="single-card${i}" style="display: inline-block; margin-right: 5px;">
                            <div class="card card-background2 border-dark" style="background-image: url(${bgImgData})">
                                <div class="text-center mx-auto" style="max-width: 90%">
                                    <img class="img user_profile_img" src="${dataToReplace.UserProfileImage}" />
                                    <p class="custom-text">
                                        <b>${dataToReplace.FacultyName}</b>
                                    </p>
                                    <p class="custom-text-detail"><b>${dataToReplace.JobTitle}</b></p>
                                    <p class="custom-text-detail"><b>${dataToReplace.SubjectNames}</b></p>
                                    <p class="custom-text-detail">
                                        Add. ${dataToReplace.Address}
                                    </p>
                                    <p class="custom-text-detail">Mob. ${dataToReplace.ContactNumber}</p>

                                    <p class="custom-text-detail mt-2"><b>Valid Up to ${dataToReplace.RetirementDate}</b></p>
                                </div>
                            </div>
                        </div>`;

                idCardToGenerate.IdCardData += htmlBlock;
            }
        }

        browser = await puppeteer.launch({
            // executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
        });

        var htmlToSend = template(idCardToGenerate);
        page = await browser.newPage();

        await page.setViewport({
            width: 580,
            height: 934,
        });

        await page.setContent(htmlToSend, { waitUntil: 'load' });

        // await page.waitForTimeout(30000);

        const pdfBuffer = await page.pdf({
            width: '580px',
            height: '934px',
            scale: 1.5,
            margin: { top: 0, right: 0, bottom: 0, left: 0 },
            printBackground: true,
            preferCSSPageSize: false,
        });

        await page.close();
        await browser.close();

        return pdfBuffer;
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error);
        throw error;
    }
}

// Download IdCard
exports.DownloadIdCard = async function (req, res) {
    try {
        let dbIdCardHistory = await db.IdCardHistory.findOne({
            where: {
                Id: Number(req.params.idCardHistoryId),
            },
        });

        if (dbIdCardHistory.Status != enums.IdCardStatus.Generated.value)
            return res.json({
                error: constants.CERITIFICATE_GENERATE_IN_PROGRESS,
                status: HttpStatusCode.CONFLICT,
            });

        var file = config.docRootDir + '/icards/' + dbIdCardHistory.FileName;

        if (!fs.existsSync(file))
            return res.json({
                error: constants.CERTIFICATE_DOWNLOAD_NO_FILE_FOUND,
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

// Download IdCard by User
exports.DownloadIdCardByUser = async function (req, res) {
    try {
        let dbUser = await db.User.findOne({
            where: {
                Id: Number(req.params.UserId),
            },
        });

        if (!dbUser) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: constants.ERR_USER_NOT_FOUND,
            });
        }
        let dbIdCardHistory = await db.IdCardHistoryUserMapping.findOne({
            where: {
                UserId: dbUser.Id,
            },
            include: [
                {
                    model: db.IdCardHistory,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('IdCardHistory.BackgroundURL'), 'BackgroundURL'],
                    [Sequelize.col('IdCardHistory.BackgroundURL'), 'BackgroundURL'],
                ],
            },
            order: [['IdCardHistoryId', 'DESC']],
            raw: true,
        });

        if (!dbIdCardHistory) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: constants.ICARD_DOWNLOAD_NO_FILE_FOUND,
            });
        }

        req.body.UserIds = [dbUser.Id];
        req.body.UserRoleId = dbUser.UserRoleId;
        req.body.BackgroundURL = dbIdCardHistory.BackgroundURL;

        //Find ICardDesign configuration according to institure (Vertical or Horizontal)
        let responseData = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            attributes: ['Id', 'Name', 'ICardDesign'],
        });

        let pdfBuffer;

        if (responseData.ICardDesign == 1) {
            pdfBuffer = await knpsCreateIdCardPDF(req);
        } else {
            pdfBuffer = await nlpCreateIdCardPDF(req);
        }

        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': `attachment; filename='${dbUser.UserRoleId.toString()}-${dbUser.FistName}.pdf`,
        });
        res.end(pdfBuffer);

        // res.setHeader('Content-Type', 'application/pdf')
        //     res.setHeader('Content-Disposition', 'attachment; filename=' + dbUser.UserRoleId.toString() + '-' + dbUser.FistName + dbUser.LastName + '.pdf')
        //     res.setHeader('Content-Length', zipDotTxtContents.length)
        //     res.end(zipDotTxtContents)

        // if (dbUser.UserType == enums.UserRole.Parent.key) {
        //     let dbStudent = await db.Student.findOne({
        //         where: {
        //             ParentUserId: Number(req.params.UserId)
        //         }
        //     })
        //     dbUser = await db.User.findOne({
        //         where: {
        //             Id: dbStudent.UserId
        //         }
        //     })
        // }

        // var file = config.docRootDir + "/icards/" + dbIdCardHistory.dataValues.FileName;

        // if (!fs.existsSync(file))
        //     return res.json({
        //         error: constants.ICARD_DOWNLOAD_NO_FILE_FOUND,
        //         status: HttpStatusCode.CONFLICT
        //     });

        // if (dbIdCardHistory.dataValues.Status != enums.IdCardStatus.Generated.value)
        //     return res.json({
        //         error: constants.ICARD_GENERATE_IN_PROGRESS,
        //         status: HttpStatusCode.CONFLICT
        //     });

        // const zip = new StreamZip({
        //     file: file,
        //     storeEntries: true
        // });

        // zip.on('ready', () => {
        //     // Read a file in memory
        //     let zipDotTxtContents = zip.entryDataSync(dbUser.UserRoleId.toString() + '-' + dbUser.FirstName + dbUser.LastName + '.pdf');
        //     res.setHeader('Content-Type', 'application/pdf')
        //     res.setHeader('Content-Disposition', 'attachment; filename=' + dbUser.UserRoleId.toString() + '-' + dbUser.FistName + dbUser.LastName + '.pdf')
        //     res.setHeader('Content-Length', zipDotTxtContents.length)
        //     res.end(zipDotTxtContents)
        // });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllBackgroundImages = async function (req, res) {
    try {
        const dbIdCardHistory = await db.IdCardHistory.findAll({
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

        let BackgroundURLArray = dbIdCardHistory.map((i) => i.BackgroundURL);

        return res.json({
            status: HttpStatusCode.OK,
            data: BackgroundURLArray,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// delete - Icard
exports.DeleteICard = async function (req, res) {
    try {
        let icard = await db.IdCardHistory.findOne({
            where: {
                Id: req.body.IdCardHistoryId,
                IsDeleted: false,
            },
        });
        if (!icard) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Not Found',
            });
        }
        icard.set({
            IsDeleted: true,
            UpdatedBy: req.token.UserId,
            UpdatedOn: await common.getDate(),
        });

        await icard.save();
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ICARD_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk delete Icard
exports.BulkDeleteIcard = async function (req, res) {
    try {
        await db.IdCardHistory.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.ICard,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ICARD_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//NLP Function for Generate NLPIcard Pdf

async function nlpCreateIdCardPDF(req) {
    let page, browser;
    try {
        var html = await common.readFileAsync(__dirname + '/templates/nlp-id-card-template.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        let userData = await db.User.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                Id: { $in: req.body.UserIds },
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
                    [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
                    [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
                ],
            },
            raw: true,
            nest: true,
        });

        let dbUsersData = [];
        if (req.body.UserRoleId == enums.UserRole.Student.value) {
            let studentUsers = userData.filter((e) => e.UserRoleId == enums.UserRole.Student.value);
            dbUsersData = await db.Student.findAll({
                where: {
                    UserId: { $in: studentUsers.map((e) => e.Id) },
                    BranchId: Number(req.token.BranchId),
                },
            });
            let dbStudentYearMapping = await db.StudentAcademicYearMapping.findAll({
                where: {
                    StudentId: { $in: dbUsersData.map((e) => e.Id) },
                    AcademicYearId: Number(req.token.AcademicYearId),
                    IsDeleted: false,
                },
                include: [
                    {
                        model: db.Class,
                        as: 'ClassIdData',
                        attributes: [],
                    },
                ],
                attributes: {
                    include: [[Sequelize.literal('ClassIdData.Name'), 'ClassName']],
                },
                raw: true,
                nest: true,
            });

            dbUsersData.forEach((row) => {
                row.StudentAcademicYear = dbStudentYearMapping.find((i) => i.StudentId == row.Id);
            });

            // let dbStudentSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            //     where: {
            //         StudentAcademicYearMappingId: { $in: dbStudentYearMapping.map((e) => e.Id) },
            //     },
            //     include: [
            //         {
            //             model: db.Section,
            //             as: 'SectionIdData',
            //             attributes: [],
            //         },
            //     ],
            //     attributes: {
            //         include: [[Sequelize.literal('SectionIdData.Name'), 'SectionName']],
            //     },
            //     raw: true,
            //     nest: true,
            // });
        } else if (req.body.UserRoleId == enums.UserRole.Faculty.value) {
            let facultyUsers = userData.filter((e) => e.UserRoleId == enums.UserRole.Faculty.value);
            dbUsersData = await db.Faculty.findAll({
                where: {
                    UserId: { $in: facultyUsers.map((i) => i.Id) },
                    BranchId: Number(req.token.BranchId),
                    IsDeleted: false,
                },
                raw: true,
            });

            let dbFacultySubjectMapping = await db.FacultySubjectMapping.findAll({
                where: {
                    FacultyId: { $in: dbUsersData.map((e) => e.Id) },
                },
                include: [
                    {
                        model: db.Subject,
                        attributes: [],
                    },
                ],
                attributes: {
                    include: [[Sequelize.col('Subject.Name'), 'SubjectName']],
                },
                raw: true,
                nest: true,
            });

            dbUsersData.forEach((row) => {
                row.SubjectNames = dbFacultySubjectMapping
                    .filter((i) => i.FacultyId == row.Id)
                    .map((i) => i.SubjectName)
                    .join(', ');
            });
        }

        let bgImgData = req.body.BackgroundURL;

        let idCardToGenerate = {};
        idCardToGenerate.IdCardData = '';

        // Map Gender from integer to string
        const genderMap = {
            1: 'Male',
            2: 'Female',
            3: 'Other',
        };

        for (var i = 0; i < userData.length; i++) {
            if (req.body.UserRoleId == enums.UserRole.Student.value) {
                let Student = dbUsersData.find((e) => e.UserId == userData[i].Id);
                if (!Student || !Student.StudentAcademicYear) return true;

                // let StudentAcademicSection = StudentAcademicYear
                //     ? dbStudentSectionMapping
                //           .filter((e) => e.StudentAcademicYearMappingId == StudentAcademicYear.Id)
                //           .map((i) => i.SectionName)
                //           .join(', ')
                //     : '';
                let dataToReplace = {};
                dataToReplace.UserProfileImage = userData[i].UserProfileImage ?? constants.NO_PROFILE_IMG_URL;
                let studentName = '';
                if (userData[i].FirstName) studentName = userData[i].FirstName;
                if (userData[i].LastName) studentName = studentName + ' ' + userData[i].LastName;

                dataToReplace.StudentName = studentName;
                dataToReplace.FatherName = Student.FatherName ?? '';
                dataToReplace.ClassName = Student.StudentAcademicYear.ClassName;
                // dataToReplace.SectionName = StudentAcademicSection;
                // dataToReplace.UniversityRollNo = Student.UniversityRollNo;
                dataToReplace.ClassRollNo = Student.RollNo;
                dataToReplace.Address = userData[i].AddressLine1 ?? '-';
                dataToReplace.ContactNumber = userData[i].ContactNumber ?? '-';
                dataToReplace.ClassRollNo = Student.RollNo;
                dataToReplace.BirthDate = userData[i].BirthDate ?? '-';
                dataToReplace.Gender = genderMap[userData[i].Gender] ?? '-';

                // Format the phone number to +91 12345 67890
                const formatContactNumber = (phoneNumber) => {
                    if (phoneNumber.startsWith('+91')) {
                        
                        const mainNumber = phoneNumber.slice(3).trim().replace(/\s+/g, ''); 
                        return `+91 ${mainNumber.slice(0, 5)} ${mainNumber.slice(5)}`;
                    }
                    return phoneNumber;
                };
                
                //Formatting Date To DD/MM/YYYY from YYYY-MM-DD
                const formatDate = (dateString) => {
                    const date = new Date(dateString); 

                    if (isNaN(date.getTime())) {
                        return '-';
                    }

                    const day = String(date.getDate()).padStart(2, '0');
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const year = date.getFullYear();
                    return `${day}/${month}/${year}`;
                };

                // Format the Contact Number and Birthdate
                const formattedContactNumber = formatContactNumber(dataToReplace.ContactNumber);
                const formattedBirthDate = formatDate(dataToReplace.BirthDate);

                let htmlBlock = `
                        <div class="p-0 single_card" id="single-card${i}" style="display: block; background-repeat: no-repeat; page-break-after: always;">
                            <div class="card card-background border-dark" style="background-image: url(${bgImgData});  width: 1052px; height: 709px; ">
                               <div class="text-center mx-auto" style="max-width: 90%; display: flex; align-items: top; position: absolute; left: 0; top: 180px;">
                                    <!-- Left Section: Image -->
                                    <div style="flex: 1; margin: 0; padding: 0; align-items:top;">
                                        <img class="img user_profile_img" style="width: 315px; height: 395px; object-fit: cover; background-color: #E8A539;" src="${dataToReplace.UserProfileImage}" />
                                    </div>
                                    <!-- Right Section: Content -->
                                    <div style="flex: 2; width: 400px; height:100%; text-align: left; margin-left: 50px;">
                                    <p class="custom-text" style=" font-family: 'Times New Roman', serif; font-size:40px; font-weight: 900; color: #2929C1; text-align: center;">
                                        ${dataToReplace.StudentName}
                                    </p>
                                    <p class="custom-text-detail" style=" font-family: 'Times New Roman', serif; font-size:30px; font-weight: 800; color: #B72F27; text-align: center;">
                                        NURSARY ${dataToReplace.ClassName}
                                    </p>
                                    <p class="custom-text" style="font-size:24px; font-weight: 800; margin-top:10px;">
                                        Father's Name :  ${dataToReplace.FatherName}
                                    </p>
                                    <p class="custom-text-detail" style="font-size:24px; font-weight:800;">
                                        Ph : ${formattedContactNumber}
                                    </p>
                                    <p class="custom-text-detail" style="font-size:24px; font-weight:800;">
                                        D.O.B : ${formattedBirthDate}
                                    </p>
                                    <p class="custom-text-detail" style="font-size:24px; font-weight:800;">
                                        Gender : ${dataToReplace.Gender}
                                    </p>
                                    <p class="custom-text-detail" 
                                        style="
                                        font-size:24px; 
                                        font-weight:800; 
                                        display: -webkit-box;
                                        -webkit-line-clamp: 4;
                                        -webkit-box-orient: vertical;
                                        overflow: hidden;
                                        text-overflow: ellipsis;">
                                        Add : ${dataToReplace.Address}
                                    </p>
                                    </div>
                                </div>
                            </div>
                        </div>`;

                // let htmlBlock = `
                //         <div class="p-0 single_card" id="single-card${i}" style="display: block; background-repeat: no-repeat; page-break-after: always;">
                //             <div class="card card-background border-dark" style="background-image: url(${bgImgData});">
                //                 <div class="text-center mx-auto" style="max-width: 90%">
                //                     <img class="img user_profile_img" style=" width:255px; height:255px; margin-top: 298px; border-radius:50%; border: 5px solid #293B79" src="${dataToReplace.UserProfileImage}" />
                //                     <p class="custom-text" style="font-size:25px; font-weight: 600; margin-top: 10px"><b>${dataToReplace.StudentName}</b></p>
                //                     <p class="custom-text-detail" style=" color:#78B43C; font-size:25px; font-weight:700; text-decoration: underline; text-underline-offset: 15px; text-decoration-thickness: 5px;"><u>Grade - ${dataToReplace.ClassName}</u></p>
                //                     <p class="custom-text-detail" style="font-size:25px; font-weight:600; margin-top:30px;">Phone : ${formattedContactNumber}</p>
                //                     <p class="custom-text-detail" style="font-size:25px; font-weight:600;">D.O.B : ${formattedBirthDate}</p>
                //                     <p class="custom-text-detail" style="font-size:25px; font-weight:600;">Gender : ${dataToReplace.Gender}</p>
                //                     <p class="custom-text-detail" style="width: 500px; height:70px; color: #F6CE46; font-size:20px; font-weight:600; margin-top: 75px;">Address : ${dataToReplace.Address}</p>
                //                 </div>
                //             </div>
                //         </div>`;

                idCardToGenerate.IdCardData += htmlBlock;
            } else {
                let facultyObj = dbUsersData.find((e) => e.UserId == userData[i].Id);
                if (!facultyObj) return true;

                let dataToReplace = {};
                dataToReplace.UserProfileImage = userData[i].UserProfileImage ?? constants.NO_PROFILE_IMG_URL;
                let facultyName = '';
                if (userData[i].FirstName) facultyName = userData[i].FirstName;
                if (userData[i].LastName) facultyName = facultyName + ' ' + userData[i].LastName;

                dataToReplace.FacultyName = facultyName;
                dataToReplace.JobTitle = facultyObj.JobTitle ?? '-';
                dataToReplace.SubjectNames = facultyObj.SubjectNames ? `Department of ${facultyObj.SubjectNames}` : '-';
                dataToReplace.Address = facultyObj.Address ?? '-';
                dataToReplace.ContactNumber = userData[i].ContactNumber ?? '-';
                dataToReplace.RetirementDate = facultyObj.RetirementDate ? moment(facultyObj.RetirementDate).format('DD.MM.YYYY') : '-';

                let htmlBlock = `<div class="p-0 single_card" id="single-card${i}" style="display: inline-block; margin-right: 5px;">
                            <div class="card card-background2 border-dark" style="background-image: url(${bgImgData})">
                                <div class="text-center mx-auto" style="max-width: 90%">
                                    <img class="img user_profile_img" src="${dataToReplace.UserProfileImage}" />
                                    <p class="custom-text">
                                        <b>${dataToReplace.FacultyName}</b>
                                    </p>
                                    <p class="custom-text-detail"><b>${dataToReplace.JobTitle}</b></p>
                                    <p class="custom-text-detail"><b>${dataToReplace.SubjectNames}</b></p>
                                    <p class="custom-text-detail">
                                        Add. ${dataToReplace.Address}
                                    </p>
                                    <p class="custom-text-detail">Mob. ${dataToReplace.ContactNumber}</p>

                                    <p class="custom-text-detail mt-2"><b>Valid Up to ${dataToReplace.RetirementDate}</b></p>
                                </div>
                            </div>
                        </div>`;

                idCardToGenerate.IdCardData += htmlBlock;
            }
        }

        browser = await puppeteer.launch({
            // executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            // executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        var htmlToSend = template(idCardToGenerate);
        page = await browser.newPage();

        await page.setViewport({
            width: 1052,
            height: 709,
        });

        await page.setContent(htmlToSend, { waitUntil: 'load' });

        // await page.waitForTimeout(30000);

        const pdfBuffer = await page.pdf({
            width: '1052px',
            height: '709px',
            // scale: 1.5,
            margin: { top: 0, right: 0, bottom: 0, left: 0 },
            printBackground: true,
            preferCSSPageSize: false,
        });

        await page.close();
        await browser.close();

        return pdfBuffer;
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error);
        throw error;
    }
}
