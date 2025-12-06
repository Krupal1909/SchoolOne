var HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const Sequelize = require('sequelize');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const handlebars = require('handlebars');
const fs = require('fs');
const enums = require('../../enum');
const puppeteer = require('puppeteer');
const AuditModules = require('../../constants/AuditModules.js');
const awsS3 = require('../../utilities/aws-s3');
const validator = require('../../utilities/validate-data');
const BonafideCertificate = {
    BonafideReference: 'required',
    HeaderDate: 'required',
    GenerateDate: 'required',
    Remarks: 'required',
};
const FirstAttemptCertificate = {
    GenerateDate: 'required',
    Remarks: 'required',
};

const SchoolLeavingCertificate = {
    HeaderDate: 'required',
    Remarks: 'required',
    RegistrationNo: 'required',
    SSCIndex: 'required',
    HSCIndex: 'required',
    SerialNo: 'required',
    Progress: 'required',
    Conduct: 'required',
    LeavingDate: 'required',
    LeavingReason: 'required',
    AttendanceDays: 'required',
    StdSinceWhen: 'required',
};

const TransferCertificate = {
    StudentAcademicYearMappingId: 'required',
    StudentId: 'required',
    RegistrationNo: 'required',
    SerialNo: 'required',
    Progress: 'required',
    Conduct: 'required',
    LeavingDate: 'required',
    LeavingReason: 'required',
    AttendanceDays: 'required',
    AdmissionNo: 'required',
    BookNo: 'required',
    AdmittedClass: 'required',
    Nationality: 'required',
    CastCategory: 'required',
    LastStudiedClass: 'required',
    SubjectOffered: 'required',
    ResultStatus: 'required',
    LastExamDetails: 'required',
    QualifyForNextClass: 'required',
    FeeConcession: 'required',
    DueFees: 'required',
    StudentParticipation: 'required',
    StudentAchievement: 'required',
    NoOfMeetingSchool: 'required',
    ApaarId: 'required',
    GenerateDate: 'required',
    Qualification: 'required',
    HeaderDetails: 'required',
};

exports.GenerateBonafideCertificate = async function (req, res) {
    let page, browser;
    try {
        let { isValidate, validationError } = await validator(req.body, BonafideCertificate);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        var dbCertificateAllHistory = await db.CertificateAllHistory.create({
            Status: enums.IdCardStatus.Pending.value,
            StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
            StudentId: req.body.StudentId,
            CertificateType: enums.CertificateType.Bonafide.value,
            CreatedOn: new Date(),
            CreatedBy: req.token.UserId,
            BonafideReference: req.body.BonafideReference,
            HeaderDate: req.body.HeaderDate,
            GenerateDate: req.body.GenerateDate,
            Remarks: req.body.Remarks,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: req.token.AcademicYearId
        });
        var html = await fs.readFileSync(__dirname + '/templates/bonafide_certificate.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));
        var response = await GetAllStudentDataForCertificate(req);
        let dataToReplace = {};
        dataToReplace.InstituteName = response.InstituteDetails.Name;
        dataToReplace.InstituteLogo = response.InstituteDetails.Logo;
        dataToReplace.AffiliationNo = response.InstituteDetails.AffiliationNo;
        dataToReplace.InstituteAddress = response.InstituteDetails.Address;
        dataToReplace.StudentName = response.StudentDetails.FirstName + ' ' + response.StudentDetails.LastName;
        dataToReplace.FatherName = response.StudentDetails.FatherName;
        dataToReplace.LastName = response.StudentDetails.LastName;
        dataToReplace.Gender = response.StudentDetails.Gender == enums.Gender.Male.value ? 'S/o' : 'D/o';
        dataToReplace.StudentAddress = response.StudentDetails.PermanentAddress;
        dataToReplace.UserProfileImage = response.StudentDetails.UserProfileImage;
        dataToReplace.BirthDate = response.StudentDetails.BirthDate;
        dataToReplace.PlaceOfBirth = response.StudentDetails.PlaceOfBirth;
        dataToReplace.Caste = response.StudentDetails.Caste;
        dataToReplace.ClassName = response.StudentDetails.ClassName;
        dataToReplace.SectionName = response.StudentDetails.SectionName;
        dataToReplace.AcademicYearDate = response.StudentDetails.AcademicYearDate;
        dataToReplace.BirthDateInWords = response.StudentDetails.BirthDateInWords;
        dataToReplace.GRNumber = response.StudentDetails.GRNumber;
        dataToReplace.HeaderDate = req?.body?.HeaderDate;
        dataToReplace.GenerateDate = req?.body?.GenerateDate;
        dataToReplace.BonafideReference = req?.body?.BonafideReference;
        dataToReplace.Remarks = req?.body?.Remarks;

        var htmlToSend = template(dataToReplace);

        browser = await puppeteer.launch({
            // executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
        });

        page = await browser.newPage();
        await page.setContent(htmlToSend, { waitUntil: 'load' });
        const buffer = await page.pdf({
            format: 'A4',
            printBackground: true,
        });
        await page.close();
        await browser.close();
        // option for Display Pdf in New tab
        let option = {
            ContentType: 'application/pdf',
            ResponseContentDisposition: 'inline',
        }
        let fileName = 'Bonafide_Certificate' + '(' + dataToReplace.StudentName + ')' + '.pdf';
        let fileUrl = await awsS3.uploadFile('certificates' + '/' + fileName, buffer, option);
        await db.CertificateAllHistory.update(
            {
                Status: enums.IdCardStatus.Generated.value,
                FileUrl: fileUrl,
                FileName: fileName,
            },
            {
                where: {
                    Id: dbCertificateAllHistory.Id,
                },
            }
        );

        const responseData = {
            Message: 'Bonafide Certificate Generated',
            fileName: fileName,
            fileUrl: fileUrl
        }

        auditLog.addAuditLogs(
            AuditModules.CertificateGenerate,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        await page.close();
        await browser.close();
        await db.CertificateAllHistory.update(
            {
                Status: enums.IdCardStatus.Failed.value,
            },
            {
                where: {
                    Id: dbCertificateAllHistory.Id,
                },
            }
        );
        common.throwException(error, res);
    }
};

exports.GenerateFirstAttemptCertificate = async function (req, res) {
    let page, browser;
    try {
        let { isValidate, validationError } = await validator(req.body, FirstAttemptCertificate);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        var dbCertificateAllHistory = await db.CertificateAllHistory.create({
            Status: enums.IdCardStatus.Pending.value,
            StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
            StudentId: req.body.StudentId,
            CertificateType: enums.CertificateType.FirstAttemptCertificate.value,
            CreatedOn: new Date(),
            CreatedBy: req.token.UserId,
            GenerateDate: req.body.GenerateDate,
            Remarks: req.body.Remarks,
            Qualification: req.body.Qualification,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: req.token.AcademicYearId
        });
        var html = await fs.readFileSync(__dirname + '/templates/first_attempt_certificate.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));
        var response = await GetAllStudentDataForCertificate(req);
        let dataToReplace = {};
        dataToReplace.InstituteName = response.InstituteDetails.Name;
        dataToReplace.InstituteLogo = response.InstituteDetails.Logo;
        dataToReplace.AffiliationNo = response.InstituteDetails.AffiliationNo;
        dataToReplace.InstituteEmail = response.InstituteDetails.Email;
        dataToReplace.InstituteMobile = response.InstituteDetails.Mobile;
        dataToReplace.InstituteAddress = response.InstituteDetails.Address;
        dataToReplace.StudentName = response.StudentDetails.FirstName + ' ' + response.StudentDetails.LastName;
        dataToReplace.FatherName = response.StudentDetails.FatherName;
        dataToReplace.LastName = response.StudentDetails.LastName;
        dataToReplace.Gender = response.StudentDetails.Gender == enums.Gender.Male.value ? 'Master' : 'Miss';
        dataToReplace.GenderTitle = response.StudentDetails.Gender == enums.Gender.Male.value ? 'He' : 'She';
        dataToReplace.StudentAddress = response.StudentDetails.PermanentAddress;
        dataToReplace.UserProfileImage = response.StudentDetails.UserProfileImage;
        dataToReplace.BirthDate = response.StudentDetails.BirthDate;
        dataToReplace.PlaceOfBirth = response.StudentDetails.PlaceOfBirth;
        dataToReplace.Caste = response.StudentDetails.Caste;
        dataToReplace.ClassName = response.StudentDetails.ClassName;
        dataToReplace.SectionName = response.StudentDetails.SectionName;
        dataToReplace.AcademicYearDate = response.StudentDetails.AcademicYearDate;
        dataToReplace.BirthDateInWords = response.StudentDetails.BirthDateInWords;
        dataToReplace.GRNumber = response.StudentDetails.GRNumber;
        dataToReplace.HeaderDate = req?.body?.HeaderDate;
        dataToReplace.GenerateDate = req?.body?.GenerateDate;
        dataToReplace.Remarks = req?.body?.Remarks;
        dataToReplace.Qualification = req?.body?.Qualification == enums.QualificationType.SSC.value ? 'SSC' : 'HSC';

        var htmlToSend = template(dataToReplace);

        browser = await puppeteer.launch({
            // executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
        });

        page = await browser.newPage();
        await page.setContent(htmlToSend, { waitUntil: 'load' });
        const buffer = await page.pdf({
            format: 'A4',
            printBackground: true,
        });
        await page.close();
        await browser.close();
        // option for Display Pdf in New tab
        let option = {
            ContentType: 'application/pdf',
            ResponseContentDisposition: 'inline',
        }
        let fileName = 'FirstAttempt_Certificate' + '(' + dataToReplace.StudentName + ')' + '.pdf';
        let fileUrl = await awsS3.uploadFile('certificates' + '/' + fileName, buffer, option);
        await db.CertificateAllHistory.update(
            {
                Status: enums.IdCardStatus.Generated.value,
                FileUrl: fileUrl,
                FileName: fileName,
            },
            {
                where: {
                    Id: dbCertificateAllHistory.Id,
                },
            }
        );

        const responseData = {
            Message: 'FirstAttempt Certificate Generated',
            fileName: fileName,
            fileUrl: fileUrl
        }

        auditLog.addAuditLogs(
            AuditModules.CertificateGenerate,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        await page.close();
        await browser.close();
        await db.CertificateAllHistory.update(
            {
                Status: enums.IdCardStatus.Failed.value,
            },
            {
                where: {
                    Id: dbCertificateAllHistory.Id,
                },
            }
        );
        common.throwException(error, res);
    }
};

async function GetAllStudentDataForCertificate(req) {
    let InstituteData = await db.Institute.findOne({
        where: {
            Id: req.token.InstituteId,
            IsDeleted: false,
        },
        attributes: ['Id', 'Name', 'Logo', 'Address', 'Country', 'Icon', 'AffiliationNo', 'Email', 'Mobile', 'UdiseCode', 'Website'],
    });

    let StudentCond = {
        IsDeleted: false,
        IsStudentLeft: false,
    };

    let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
        where: {
            Id: req.body.StudentAcademicYearMappingId,
        },
        attributes: [
            'Id',
            'AcademicYearId',
            'StudentId',
            'ClassId',
            'LocationId',
            [Sequelize.col('Student.UserProfile.FirstName'), 'FirstName'],
            [Sequelize.col('Student.UserProfile.LastName'), 'LastName'],
            [Sequelize.col('Student.UserProfile.MiddleName'), 'MiddleName'],
            [Sequelize.col('Student.UserProfile.UserProfileImage'), 'UserProfileImage'],
            [Sequelize.col('Student.UserProfile.BirthDate'), 'BirthDate'],
            [Sequelize.col('Student.FatherName'), 'FatherName'],
            [Sequelize.col('Student.MotherName'), 'MotherName'],
            [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
            [Sequelize.col('Student.DateOfAdmission'), 'DateOfAdmission'],
            [Sequelize.col('Student.RollNo'), 'RollNo'],
            [Sequelize.col('Student.GRNumber'), 'GRNumber'],
            [Sequelize.col('Student.PlaceOfBirth'), 'PlaceOfBirth'],
            [Sequelize.col('Student.UIDNumber'), 'UIDNumber'],
            [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
            [Sequelize.col('Student.UserProfile.AddressLine1'), 'AddressLine1'],
            [Sequelize.col('Student.PermanentAddress'), 'PermanentAddress'],
            [Sequelize.col('Student.PENNumber'), 'PENNumber'],
            [Sequelize.col('Student.UserProfile.Gender'), 'Gender'],
            [Sequelize.col('Location.Name'), 'LocationName'],
            [Sequelize.col('Student.Board.Name'), 'BoardName'],
            [Sequelize.col('Class.Name'), 'ClassName'],
            [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
            [Sequelize.col('AcademicYear.Title'), 'AcademicYearTitle'],
            [Sequelize.col('AcademicYear.StartDate'), 'AcademicYearStartDate'],
            [Sequelize.col('AcademicYear.EndDate'), 'AcademicYearEndDate'],
            [Sequelize.col('Student.CasteCategory.Name'), 'Caste'],
            [Sequelize.col('Student.Religion.Name'), 'Religion'],
            [Sequelize.col('Student.School.Name'), 'PreviousSchoolName'],
        ],
        include: [
            {
                model: db.Student,
                where: StudentCond,
                attributes: [],
                include: [
                    {
                        model: db.UserProfile,
                        attributes: [],
                    },
                    {
                        model: db.Board,
                        attributes: [],
                    },
                    {
                        model: db.CasteCategory,
                        attributes: [],
                    },
                    {
                        model: db.Religion,
                        attributes: [],
                    },
                    {
                        model: db.School,
                        attributes: [],
                    },
                ],
            },
            {
                model: db.StudentAcademicYearSectionMapping,
                as: 'StudentAcademicYearSectionMappings',
                attributes: [],
                include: [
                    {
                        model: db.Section,
                        attributes: [],
                    },
                ],
            },
            {
                model: db.AcademicYear,
                as: 'AcademicYear',
                attributes: [],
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
        raw: true,
    });

    if (dbStudentAcademicYearMapping?.AcademicYearStartDate && dbStudentAcademicYearMapping?.AcademicYearEndDate) {
        const startYear = new Date(dbStudentAcademicYearMapping.AcademicYearStartDate).getFullYear();
        const endYear = new Date(dbStudentAcademicYearMapping.AcademicYearEndDate).getFullYear();
        dbStudentAcademicYearMapping.AcademicYearDate = `${startYear}-${endYear}`;
    }

    if (dbStudentAcademicYearMapping?.BirthDate) {
        dbStudentAcademicYearMapping.BirthDateInWords = await DateInWords(dbStudentAcademicYearMapping.BirthDate);
        dbStudentAcademicYearMapping.BirthDate = await common.getFromFormat(dbStudentAcademicYearMapping.BirthDate, 'dd/mm/yyyy');
    }

    if (dbStudentAcademicYearMapping?.DateOfAdmission) {
        dbStudentAcademicYearMapping.DateOfAdmission = await common.getFromFormat(dbStudentAcademicYearMapping.DateOfAdmission, 'dd/mm/yyyy')
    }

    let responseData = {
        InstituteDetails: InstituteData,
        StudentDetails: dbStudentAcademicYearMapping,
    };

    return responseData;
}

//Generate School Leaving Certificate
exports.GenerateSchoolLeavingCertificate = async function (req, res) {
    let page, browser;
    try {
        let { isValidate, validationError } = await validator(req.body, SchoolLeavingCertificate);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        var dbCertificateAllHistory = await db.CertificateAllHistory.create({
            Status: enums.IdCardStatus.Pending.value,
            StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
            StudentId: req.body.StudentId,
            CertificateType: enums.CertificateType.SchoolLeaving.value,
            CreatedOn: new Date(),
            CreatedBy: req.token.UserId,
            HeaderDate: req.body.HeaderDate,
            Remarks: req.body.Remarks,
            RegistrationNo: req.body.RegistrationNo,
            SSCIndex: req.body.SSCIndex,
            HSCIndex: req.body.HSCIndex,
            SerialNo: req.body.SerialNo,
            Progress: req.body.Progress,
            Conduct: req.body.Conduct,
            LeavingDate: req.body.LeavingDate,
            LeavingReason: req.body.LeavingReason,
            AttendanceDays: req.body.AttendanceDays,
            StdSinceWhen: req.body.StdSinceWhen,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: req.token.AcademicYearId
        });
        var html = await fs.readFileSync(__dirname + '/templates/school_leaving_certificate.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));
        var response = await GetAllStudentDataForCertificate(req);
        let dataToReplace = {};
        dataToReplace.InstituteName = response.InstituteDetails.Name;
        dataToReplace.InstituteLogo = response.InstituteDetails.Logo;
        dataToReplace.AffiliationNo = response.InstituteDetails.AffiliationNo;
        dataToReplace.InstituteAddress = response.InstituteDetails.Address;
        dataToReplace.StudentName = response.StudentDetails.FirstName + ' ' + response.StudentDetails.LastName;
        dataToReplace.FatherName = response.StudentDetails.FatherName;
        dataToReplace.MotherName = response.StudentDetails.MotherName;
        dataToReplace.LastName = response.StudentDetails.LastName;
        dataToReplace.PreviousSchoolName = response.StudentDetails.PreviousSchoolName;
        dataToReplace.DateOfAdmission = response.StudentDetails.DateOfAdmission;
        dataToReplace.BirthDate = response.StudentDetails.BirthDate;
        dataToReplace.PlaceOfBirth = response.StudentDetails.PlaceOfBirth;
        dataToReplace.ReligionwithCast = (response.StudentDetails.Caste || '') + ', ' + (response.StudentDetails.Religion || '');
        dataToReplace.ClassName = response.StudentDetails.ClassName;
        dataToReplace.SectionName = response.StudentDetails.SectionName;
        dataToReplace.BirthDateInWords = response.StudentDetails.BirthDateInWords;
        dataToReplace.GRNumber = response.StudentDetails.GRNumber;
        dataToReplace.UIDNumber = response.StudentDetails.UIDNumber;
        dataToReplace.SerialNumber = req?.body?.SerialNumber;
        dataToReplace.StdSinceWhen = req?.body?.StdSinceWhen;
        dataToReplace.HeaderDate = req?.body?.HeaderDate;
        dataToReplace.Remarks = req?.body?.Remarks;
        dataToReplace.Remarks = req?.body?.Remarks;
        dataToReplace.HeaderDate = req?.body?.HeaderDate;
        dataToReplace.RegistrationNo = req?.body?.RegistrationNo;
        dataToReplace.SerialNo = req?.body?.SerialNo;
        dataToReplace.Progress = req?.body?.Progress;
        dataToReplace.Conduct = req?.body?.Conduct;
        dataToReplace.LeavingDate = await common.getFromFormat(req?.body?.LeavingDate, 'dd/mm/yyyy');
        dataToReplace.LeavingReason = req?.body?.LeavingReason;
        dataToReplace.AttendanceDays = req?.body?.AttendanceDays;
        dataToReplace.StdSinceWhen = req?.body?.StdSinceWhen;

        let udiseCode = response?.InstituteDetails?.UdiseCode;
        let sscIndex = req?.body?.SSCIndex;
        let hscIndex = req?.body?.HSCIndex;

        let indexParts = [];

        if (sscIndex) {
            indexParts.push(`S.S.C. Index No.: ${sscIndex},`);
        }
        if (hscIndex) {
            indexParts.push(`H.S.C. Index No.: ${hscIndex}`);
        }

        let indexInfo = indexParts.join(' ');

        if (udiseCode) {
            dataToReplace.Index = `School UDISE :- ${udiseCode}, ${indexInfo}`.trim();
        } else if (indexInfo) {
            dataToReplace.Index = indexInfo;
        } else {
            dataToReplace.Index = '';
        }

        var htmlToSend = template(dataToReplace);

        browser = await puppeteer.launch({
            // executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
        });

        page = await browser.newPage();
        await page.setContent(htmlToSend, { waitUntil: 'load' });
        const buffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
        });
        await page.close();
        await browser.close();
        // option for Display Pdf in New tab
        let option = {
            ContentType: 'application/pdf',
            ResponseContentDisposition: 'inline',
        }
        let fileName = 'School_Leaving_Certificate' + '(' + dataToReplace.StudentName + ')' + '.pdf';
        let fileUrl = await awsS3.uploadFile('certificates' + '/' + fileName, buffer, option);
        await db.CertificateAllHistory.update(
            {
                Status: enums.IdCardStatus.Generated.value,
                FileUrl: fileUrl,
                FileName: fileName,
            },
            {
                where: {
                    Id: dbCertificateAllHistory.Id,
                },
            }
        );

        const responseData = {
            Message: 'Leaving Certificate Generated',
            fileName: fileName,
            fileUrl: fileUrl
        }

        auditLog.addAuditLogs(
            AuditModules.CertificateGenerate,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        await page.close();
        await browser.close();
        await db.CertificateAllHistory.update(
            {
                Status: enums.IdCardStatus.Failed.value,
            },
            {
                where: {
                    Id: dbCertificateAllHistory.Id,
                },
            }
        );
        common.throwException(error, res);
    }
};

exports.GenerateTransferCertificate = async function (req, res) {
    let page, browser;
    try {
        let { isValidate, validationError } = await validator(req.body, TransferCertificate);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        var dbCertificateAllHistory = await db.CertificateAllHistory.create({
            Status: enums.IdCardStatus.Pending.value,
            StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
            StudentId: req.body.StudentId,
            CertificateType: enums.CertificateType.Transfer.value,
            CreatedOn: new Date(),
            CreatedBy: req.token.UserId,
            RegistrationNo: req.body.RegistrationNo,
            SerialNo: req.body.SerialNo,
            Progress: req.body.Progress,
            Conduct: req.body.Conduct,
            LeavingDate: req.body.LeavingDate,
            LeavingReason: req.body.LeavingReason,
            AttendanceDays: req.body.AttendanceDays,
            AdmissionNo: req.body.AdmissionNo,
            BookNo: req.body.BookNo,
            AdmittedClass: req.body.AdmittedClass,
            Nationality: req.body.Nationality,
            CastCategory: req.body.CastCategory,
            LastStudiedClass: req.body.LastStudiedClass,
            SubjectOffered: req.body.SubjectOffered,
            ResultStatus: req.body.ResultStatus,
            LastExamDetails: req.body.LastExamDetails,
            QualifyForNextClass: req.body.QualifyForNextClass,
            FeeConcession: req.body.FeeConcession,
            DueFees: req.body.DueFees,
            StudentParticipation: req.body.StudentParticipation,
            StudentAchievement: req.body.StudentAchievement,
            NoOfMeetingSchool: req.body.NoOfMeetingSchool,
            ApaarId: req.body.ApaarId,
            GenerateDate: req.body.GenerateDate,
            Qualification: req.body.Qualification,
            HeaderDetails: req.body.HeaderDetails,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: req.token.AcademicYearId
        });
        var html = await fs.readFileSync(__dirname + '/templates/transfer_certificate.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));
        var response = await GetAllStudentDataForCertificate(req);
        let dataToReplace = {};
        dataToReplace.InstituteName = response.InstituteDetails.Name;
        dataToReplace.InstituteLogo = response.InstituteDetails.Logo;
        dataToReplace.AffiliationNo = response.InstituteDetails.AffiliationNo;
        dataToReplace.InstituteAddress = response.InstituteDetails.Address;
        dataToReplace.StudentName = response.StudentDetails.FirstName + ' ' + response.StudentDetails.LastName;
        dataToReplace.FatherName = response.StudentDetails.FatherName;
        dataToReplace.MotherName = response.StudentDetails.MotherName;
        dataToReplace.LastName = response.StudentDetails.LastName;
        dataToReplace.InstituteEmail = response.InstituteDetails.Email;
        dataToReplace.InstituteMobile = response.InstituteDetails.Mobile;
        dataToReplace.InstituteWebsite = response.InstituteDetails.Website;
        dataToReplace.PreviousSchoolName = response.StudentDetails.PreviousSchoolName;
        dataToReplace.DateOfAdmission = response.StudentDetails.DateOfAdmission;
        dataToReplace.BirthDate = response.StudentDetails.BirthDate;
        dataToReplace.PlaceOfBirth = response.StudentDetails.PlaceOfBirth;
        dataToReplace.Religion = response.StudentDetails.Religion;
        dataToReplace.Caste = response.StudentDetails.Caste;
        dataToReplace.ClassName = response.StudentDetails.ClassName;
        dataToReplace.SectionName = response.StudentDetails.SectionName;
        dataToReplace.BirthDateInWords = response.StudentDetails.BirthDateInWords;
        dataToReplace.GRNumber = response.StudentDetails.GRNumber;
        dataToReplace.UIDNumber = response.StudentDetails.UIDNumber;
        dataToReplace.PENNumber = response.StudentDetails.PENNumber;
        dataToReplace.SerialNumber = req?.body?.SerialNumber;
        dataToReplace.AcademicYearDate = response.StudentDetails.AcademicYearDate;
        dataToReplace.Gender = response.StudentDetails.Gender == enums.Gender.Male.value ? 'Male' : 'Female';
        dataToReplace.Remarks = req?.body?.Remarks;
        dataToReplace.HeaderDate = req?.body?.HeaderDate;
        dataToReplace.RegistrationNo = req?.body?.RegistrationNo;
        dataToReplace.SerialNo = req?.body?.SerialNo;
        dataToReplace.Progress = req?.body?.Progress;
        dataToReplace.Conduct = req?.body?.Conduct;
        dataToReplace.LeavingDate = await common.getFromFormat(req?.body?.LeavingDate, 'dd/mm/yyyy');
        dataToReplace.LeavingReason = req?.body?.LeavingReason;
        dataToReplace.AttendanceDays = req?.body?.AttendanceDays;
        dataToReplace.UdiseCode = response?.InstituteDetails?.UdiseCode;
        dataToReplace.AdmissionNo = req?.body?.AdmissionNo;
        dataToReplace.BookNo = req?.body?.BookNo;
        dataToReplace.AdmittedClass = req?.body?.AdmittedClass;
        dataToReplace.Nationality = req?.body?.Nationality;
        dataToReplace.CastCategory = req?.body?.CastCategory;
        dataToReplace.LastStudiedClass = req?.body?.LastStudiedClass;
        dataToReplace.SubjectOffered = req?.body?.SubjectOffered;
        dataToReplace.ResultStatus = req?.body?.ResultStatus == true ? 'Yes' : 'No';
        dataToReplace.LastExamDetails = req?.body?.LastExamDetails;
        dataToReplace.QualifyForNextClass = req?.body?.QualifyForNextClass == true ? 'Yes' : 'No';
        dataToReplace.FeeConcession = req?.body?.FeeConcession;
        dataToReplace.DueFees = req?.body?.DueFees == true ? 'Yes' : 'No';
        dataToReplace.StudentParticipation = req?.body?.StudentParticipation;
        dataToReplace.StudentAchievement = req?.body?.StudentAchievement;
        dataToReplace.NoOfMeetingSchool = req?.body?.NoOfMeetingSchool;
        dataToReplace.ApaarId = req?.body?.ApaarId;
        dataToReplace.GenerateDate = req?.body?.GenerateDate;
        dataToReplace.HeaderDetails = req?.body?.HeaderDetails;
        dataToReplace.Qualification =
            req?.body?.Qualification == enums.QualificationType.Primary.value
                ? 'Primary'
                : req?.body?.Qualification == enums.QualificationType.Secondary.value
                  ? 'Secondary'
                  : req?.body?.Qualification == enums.QualificationType.HigherSecondary.value
                    ? 'Higher Secondary'
                    : '';


        var htmlToSend = template(dataToReplace);

        browser = await puppeteer.launch({
            // executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
        });

        page = await browser.newPage();
        await page.setContent(htmlToSend, { waitUntil: 'load' });
        const buffer = await page.pdf({
            // format: 'ledger',
            printBackground: true,
            // preferCSSPageSize: true,
            // landscape: true,
            width: '13.28in',
            height: '12.53in',
            margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
        });
        await page.close();
        await browser.close();
        // option for Display Pdf in New tab
        let option = {
            ContentType: 'application/pdf',
            ResponseContentDisposition: 'inline',
        }
        let fileName = 'Transfer_Certificate' + '(' + dataToReplace.StudentName + ')' + '.pdf';
        let fileUrl = await awsS3.uploadFile('certificates' + '/' + fileName, buffer, option);
        await db.CertificateAllHistory.update(
            {
                Status: enums.IdCardStatus.Generated.value,
                FileUrl: fileUrl,
                FileName: fileName,
            },
            {
                where: {
                    Id: dbCertificateAllHistory.Id,
                },
            }
        );

        const responseData = {
            Message: 'Transfer Certificate Generated',
            fileName: fileName,
            fileUrl: fileUrl
        }

        auditLog.addAuditLogs(
            AuditModules.CertificateGenerate,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        await page.close();
        await browser.close();
        await db.CertificateAllHistory.update(
            {
                Status: enums.IdCardStatus.Failed.value,
            },
            {
                where: {
                    Id: dbCertificateAllHistory.Id,
                },
            }
        );
        common.throwException(error, res);
    }
};

//Convert Date in Words
async function DateInWords(date) {
    const reqDate = new Date(date);

    const dayNames = [
        '',
        'First',
        'Second',
        'Third',
        'Fourth',
        'Fifth',
        'Sixth',
        'Seventh',
        'Eighth',
        'Ninth',
        'Tenth',
        'Eleventh',
        'Twelfth',
        'Thirteenth',
        'Fourteenth',
        'Fifteenth',
        'Sixteenth',
        'Seventeenth',
        'Eighteenth',
        'Nineteenth',
        'Twentieth',
        'Twenty First',
        'Twenty Second',
        'Twenty Third',
        'Twenty Fourth',
        'Twenty Fifth',
        'Twenty Sixth',
        'Twenty Seventh',
        'Twenty Eighth',
        'Twenty Ninth',
        'Thirtieth',
        'Thirty First',
    ];

    const monthNames = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
    ];

    function numberToWords(num) {
        const a = [
            '',
            'One',
            'Two',
            'Three',
            'Four',
            'Five',
            'Six',
            'Seven',
            'Eight',
            'Nine',
            'Ten',
            'Eleven',
            'Twelve',
            'Thirteen',
            'Fourteen',
            'Fifteen',
            'Sixteen',
            'Seventeen',
            'Eighteen',
            'Nineteen',
        ];
        const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

        if (num < 20) return a[num];
        if (num < 100) return b[Math.floor(num / 10)] + (num % 10 ? ' ' + a[num % 10] : '');
        if (num < 1000) return a[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' ' + numberToWords(num % 100) : '');
        if (num < 10000) return a[Math.floor(num / 1000)] + ' Thousand' + (num % 1000 ? ' ' + numberToWords(num % 1000) : '');
        return num.toString(); // fallback
    }

    const day = reqDate.getDate();
    const month = reqDate.getMonth();
    const year = reqDate.getFullYear();

    return `${dayNames[day]} ${monthNames[month]} ${numberToWords(year)}`;
}

//Get All Generated Certificates
exports.GetAllCertificateGenerateHistory = async function (req, res) {
    try {
        let responseData = await db.CertificateAllHistory.findAll({
            where: {
                BranchId: req.token.BranchId,
                AcademicYearId: Number(req.token.AcademicYearId)
            },
            attributes: {
                include: [
                    [Sequelize.col('CreatedByData.UserRoleId'), 'UserRoleId']
                ]
            },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: []
                }
            ],
            order: [['CreatedOn', 'DESC']]
        });

        auditLog.addAuditLogs(
            AuditModules.CertificateGenerateHistory,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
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

//Donwload Generated Certficate From Student Page
exports.GetCertificateByStudent = async function (req, res) {
    try {

        let studentExist = await db.StudentAcademicYearMapping.findOne({
            where:{
                Id: req.body.StudentAcademicYearMappingId,
                StudentId: req.body.StudentId,
                AcademicYearId: req.token.AcademicYearId,
                IsDeleted: false
            },
        });

        if(!studentExist) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'User Not Found',
            });
        }

        let responseData = await db.CertificateAllHistory.findOne({
            where: {
                StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
                StudentId: req.body.StudentId,
                CertificateType: req.body.CertificateType,
                BranchId: req.token.BranchId,
                Status: enums.IdCardStatus.Generated.value,
                AcademicYearId: Number(req.token.AcademicYearId)
            },
            attributes: ['Id', 'StudentId', 'StudentAcademicYearMappingId', 'FileName', 'FileUrl', 'CertificateType'],
            order: [['CreatedOn', 'DESC']]
        });

        if (!responseData) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'No Data Found',
            });
        }

        auditLog.addAuditLogs(
            AuditModules.CertificateGenerateHistory,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
