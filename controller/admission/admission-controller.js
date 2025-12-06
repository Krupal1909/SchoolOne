const db = require('../../models');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const HttpStatusCode = require('http-status-codes');
const constants = require('../../constant');
const excelJS = require('exceljs');
const StudentController = require('../student/student-controller');
const Sequelize = require('sequelize');
const config = require('../../config.json');
const AuditModules = require('../../constants/AuditModules.js');
const devExtremeFilters = require('../../utilities/dev-extreme-filters.js');

const admissionModel = {
    FirstName: 'required',
    FatherName: 'required',
    LocationId: 'required',
    BoardId: 'required',
    ClassId: 'required',
};
const admissionFormConfigModel = {
    FormNo: 'required',
};
// create, update and delete - Admission
exports.ManageAdmission = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, admissionModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // create object from request data
        let objToManage = new Object({
            NamePrefix: req.body.NamePrefix,
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,
            Email: req.body.Email,
            ContactNumber: req.body.ContactNumber ? req.body.ContactNumber : null,
            Gender: req.body.Gender,
            FatherName: req.body.FatherName,
            MotherName: req.body.MotherName,
            BirthDate: req.body.BirthDate,
            DateOfInquiry: req.body.DateOfInquiry,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            SchoolSrNo: req.body.SchoolSrNo,
            FormNo: req.body.FormNo,
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            ClassId: req.body.ClassId,
            SectionIds: req.body.SectionIds,
            SubjectIds: req.body.SubjectIds,
            DateOfAdmission: req.body.DateOfAdmission,
            ParentMobile: req.body.ParentMobile,
            FatherIncome: req.body.FatherIncome,
            FatherOccupation: req.body.FatherOccupation,
            AdharcardNumber: req.body.AdharcardNumber,
            BhamashahNumber: req.body.BhamashahNumber,
            Address: req.body.Address,
            IsRte: req.body.IsRte,
            House: req.body.House,
            CasteCategoryId: req.body.CasteCategoryId,
            GuardianMobile: req.body.GuardianMobile,
            GuardianName: req.body.GuardianName,
            GuardianAddress: req.body.GuardianAddress,
            GuardianEmail: req.body.GuardianEmail,
            UserProfileImage: req.body.UserProfileImage,
            PreviousClass: req.body.PreviousClass,
            PreviousSchool: req.body.PreviousSchool,
            PreviousSchoolFaculty: req.body.PreviousSchoolFaculty,
            PreviousSchoolMaxMark: req.body.PreviousSchoolMaxMark,
            PreviousSchoolObtainedMark: req.body.PreviousSchoolObtainedMark,
            PreviousSchoolPercentage: req.body.PreviousSchoolPercentage,
            IsDeleted: false,
            Attachments: JSON.stringify(req.body.Attachments),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            if (req.body.InquiryStatus) objToManage.InquiryStatus = req.body.InquiryStatus;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            const dbAdmission = await db.Admission.findOne({
                where: {
                    Id: req.body.Id,
                },
                raw: true,
                transaction,
            });

            if (dbAdmission?.InquiryStatus == enums.InquiryStatus.Converted.value) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                    data: 'Converted Inquiries cannot be updated.',
                });
            }
            await db.Admission.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });
            await updateMappingEntries(req.body, transaction);
            if (req.body.InquiryStatus == enums.InquiryStatus.Converted.value) {
                await createStudentFromAdmissionInquiry(req, transaction);
            }
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.ADMISSION_DELETED : constants.ADMISSION_UPDATED;
        }

        // it will create new record
        else {
            //create user tables
            objToManage.InquiryStatus = enums.InquiryStatus.Lead.value;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();
            const NewAdmission = await db.Admission.create(objToManage, {
                transaction,
            });
            req.body.AdmissionId = NewAdmission.Id;
            await updateMappingEntries(req.body, transaction);
            auditAction = enums.AuditAction.Created.key;
            resMes = constants.ADMISSION_CREATED;
        }
        auditLog.addAuditLogs(
            AuditModules.Admission,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.FirstName + ' ' + objToManage.LastName
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function updateMappingEntries(body, transaction = null) {
    // delete existing
    if (body.Id) {
        await db.AdmissionSectionMapping.destroy({
            where: {
                AdmissionId: body.Id,
            },
            transaction,
        });
        await db.AdmissionSubjectMapping.destroy({
            where: {
                AdmissionId: body.Id,
            },
            transaction,
        });
    }

    // create new
    if (body.SectionIds?.length > 0) {
        let SectionData = [];
        body.SectionIds.forEach((i) => {
            SectionData.push({
                AdmissionId: body.Id ?? body.AdmissionId,
                SectionId: i,
            });
        });

        await db.AdmissionSectionMapping.bulkCreate(SectionData, {
            transaction,
        });
    }
    if (body.SubjectIds?.length > 0) {
        let SubjectData = [];
        body.SubjectIds.forEach((i) => {
            SubjectData.push({
                AdmissionId: body.Id ?? body.AdmissionId,
                SubjectId: i,
            });
        });
        await db.AdmissionSubjectMapping.bulkCreate(SubjectData, {
            transaction,
        });
    }
    return true;
}

async function createStudentFromAdmissionInquiry(req, transaction = null) {
    let currentDate = await common.getDate();

    let UserRole = enums.UserRole.Student.value;

    const dbDefaultPermission = await db.PermissionSet.findOne({
        where: {
            Name: 'Default',
            BranchId: '0',
            RoleId: UserRole,
        },
        raw: true,
    });

    const { EnrolmentNo, RollNo } = await common.getNewEnrollmentAndRollNo(
        req.body.LocationId,
        req.body.BoardId,
        req.body.ClassId,
        req.body.FirstName,
        Number(req.token.BranchId),
        Number(req.token.AcademicYearId)
    );

    // create object from request data
    let objToManage = new Object({
        FirstName: req.body.FirstName,
        LastName: req.body.LastName,
        // RollNo: req.body.RollNo,
        SchoolSrNo: req.body.SchoolSrNo,
        // EnrolmentNo: req.body.EnrolmentNo,
        FatherName: req.body.FatherName,
        FatherOccupation: req.body.FatherOccupation,
        MotherName: req.body.MotherName,
        ParentMobile: req.body.ParentMobile,
        PreviousSchool: req.body.PreviousSchool,
        BoardId: req.body.BoardId,
        EnrolmentNo: EnrolmentNo,
        RollNo: RollNo,
        PreviousSchoolPercentage: req.body.PreviousSchoolPercentage,
        IsStudentLeft: false,
        DateOfAdmission: req.body.DateOfAdmission,
        CasteCategoryId: req.body.CasteCategoryId,
        IsRte: req.body.IsRte,
        BranchId: Number(req.token.BranchId),
        IsInActive: false,
        IsNewStudent: false,
        UserRoleId: UserRole,
        CreatedOn: currentDate,
        CreatedBy: req?.token ? req?.token?.UserId : null,
    });

    let UserProfileData = {
        UserRoleId: objToManage.UserRoleId,
        FirstName: objToManage.FirstName,
        LastName: objToManage.LastName,
        NamePrefix: req.body.NamePrefix,
        Gender: req.body.Gender,
        Email: req.body.Email,
        ContactNumber: req.body.ContactNumber,
        AdharcardNumber: req.body.AdharcardNumber,
        AddressLine1: req.body.Address,
        BirthDate: req.body.BirthDate,
        Age: req.body.BirthDate ? await common.getAgeFromBithdate(req.body.BirthDate) : null,
        UserProfileImage: req.body.UserProfileImage,
        BranchId: objToManage.BranchId,
        CreatedOn: currentDate,
        CreatedBy: req?.token ? req?.token?.UserId : null,
    };

    // create user profile
    let dbUserProfile = await db.UserProfile.create(UserProfileData, {
        transaction,
    });

    let tempPassword = Math.random().toString(36).slice(-8);

    let UserData = {
        UserProfileId: dbUserProfile.Id,
        UserRoleId: UserRole,
        FirstName: objToManage.FirstName,
        LastName: objToManage.LastName,
        Username: await common.generateUsername(req.body),
        Password: await common.encryptPassword(tempPassword),
        VerificationCode: null,
        BranchId: objToManage.BranchId,
        PermissionSetId: dbDefaultPermission.Id,
        Status: enums.UserStatus.PasswordResetRequired.value,
        CreatedOn: currentDate,
        CreatedBy: req?.token ? req?.token?.UserId : null,
    };

    // create user
    let dbUser = await db.User.create(UserData, {
        transaction,
    });

    objToManage.UserId = dbUser.Id;
    objToManage.UserProfileId = dbUserProfile.Id;

    // create student
    let dbStudent = await db.Student.create(objToManage, {
        transaction,
    });

    let AcademicYearData = {
        StudentId: dbStudent.Id,
        AcademicYearId: Number(req.token.AcademicYearId),
        ClassId: req.body.ClassId,
        LocationId: req.body.LocationId,
        IsActive: true,
        IsDeleted: false,
    };
    // create Student Academic Year Mapping
    let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.create(AcademicYearData, {
        transaction,
    });

    // create new student academic year mapping to Section mapping
    let StudentSectionData = req.body.SectionIds.map(
        (e) =>
            new Object({
                SectionId: e,
                StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
            })
    );
    await db.StudentAcademicYearSectionMapping.bulkCreate(StudentSectionData, {
        transaction,
    });
    // create new student academic year mapping to Subject mapping
    let StudentSubjectData = req.body.SubjectIds.map(
        (e) =>
            new Object({
                SubjectId: e,
                StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
            })
    );
    await db.StudentAcademicYearSubjectMapping.bulkCreate(StudentSubjectData, {
        transaction,
    });

    // add fees for students if available
    await StudentController.BulkAddStudentFees(
        {
            StudentAcademicYearMappingIds: [
                {
                    StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
                    IsNewStudent: false,
                    IsRte: req?.body?.IsRte == true ? true : false,
                },
            ],
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            ClassId: req.body.ClassId,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            UserId: Number(req.token.UserId),
        },
        transaction
    );
    return dbStudentAcademicYearMapping;
}

// Get New Form Number
exports.GetNewFormNumber = async function (req, res) {
    try {
        let newNumber = null;

        let lastRecord = await db.Admission.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['FormNo', 'DESC']],
            raw: true,
        });
        if (lastRecord?.FormNo) newNumber = Number(lastRecord.FormNo) + 1;
        else {
            let formConfig = await db.AdmissionFormConfig.findOne({
                where: {
                    IsDeleted: false,
                    BranchId: Number(req.token.BranchId),
                    // AcademicYearId: Number(req.token.AcademicYearId),
                },
                order: [['FormNo', 'DESC']],
                raw: true,
            });
            if (formConfig?.FormNo) newNumber = Number(formConfig.FormNo);
        }

        return res.json({
            status: HttpStatusCode.OK,
            data: { FormNo: newNumber },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Admission for table
exports.GetAllAdmission = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = await common.getKendoObject(req);
        let responseData = await db.Admission.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                $and: [filters],
            },
            attributes: {
                include: [
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Location.Name'), 'LocationName'],
                    [Sequelize.col('Board.Name'), 'BoardName'],
                ],
            },
            include: [
                {
                    model: db.Location,
                    attributes: [],
                },
                {
                    model: db.Board,
                    attributes: [],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        let AdmissionSection = await db.AdmissionSectionMapping.findAll({
            where: {
                AdmissionId: { $in: responseData.rows.map((i) => i.Id) },
            },
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            raw: true,
        });
        let AdmissionSubject = await db.AdmissionSubjectMapping.findAll({
            where: {
                AdmissionId: { $in: responseData.rows.map((i) => i.Id) },
            },
            attributes: {
                include: [[Sequelize.col('Subject.Name'), 'SubjectName']],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            raw: true,
        });

        responseData.rows.forEach((row) => {
            let rowSections = AdmissionSection.filter((i) => i.AdmissionId == row.Id);
            let rowSubjects = AdmissionSubject.filter((i) => i.AdmissionId == row.Id);

            row.dataValues.SectionIds = rowSections.map((i) => i.SectionId);
            row.dataValues.SectionNames = rowSections.map((i) => i.SectionName);

            row.dataValues.SubjectIds = rowSubjects.map((i) => i.SubjectId);
            row.dataValues.SubjectNames = rowSubjects.map((i) => i.SubjectName);
        });

        // save grid filters
        common.saveGridFilters(constants.GRID_ADMISSION, req.body, req.token.UserId);

        auditLog.addAuditLogs(
            AuditModules.Admission,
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

// get Admission by Id
exports.GetAdmissionById = async function (req, res) {
    try {
        let responseData = await getAdmissionById(req);

        auditLog.addAuditLogs(
            AuditModules.Admission,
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
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Admission Print Data by Id
exports.GetAdmissionPrintById = async function (req, res) {
    try {
        let responseData = await getAdmissionById(req);
        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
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
            raw: true,
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.token.AcademicYearId),
            },
            raw: true,
        });

        responseData.InstituteName = dbInstitute.Name;
        responseData.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
        responseData.InstituteEmail = dbInstitute.InstituteEmail ?? 'N/A';
        responseData.InstituteMobile = dbInstitute.InstituteContactNumber ?? 'N/A';
        responseData.InstituteAddress = dbInstitute.InstituteAddress ? dbInstitute.InstituteAddress : 'N/A';
        responseData.AcademicYearTitle = dbAcademicYear.Title ? dbAcademicYear.Title : 'N/A';
        responseData.PspCode = dbInstitute.PspCode ?? '-';
        responseData.UdiseCode = dbInstitute.UdiseCode ?? '-';

        auditLog.addAuditLogs(
            AuditModules.Admission,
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
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function getAdmissionById(req, res) {
    let responseData = await db.Admission.findOne({
        where: {
            Id: Number(req.params.Id),
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        },
        attributes: {
            include: [
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Board.Name'), 'BoardName'],
                [Sequelize.col('CasteCategory.Name'), 'CasteCategoryName'],
            ],
        },
        include: [
            {
                model: db.Location,
                attributes: [],
            },
            {
                model: db.Board,
                attributes: [],
            },
            {
                model: db.Class,
                attributes: [],
            },
            {
                model: db.CasteCategory,
                attributes: [],
            },
        ],
        raw: true,
        nest: true,
    });

    let AdmissionSection = await db.AdmissionSectionMapping.findAll({
        where: {
            AdmissionId: Number(req.params.Id),
        },
        attributes: {
            include: [[Sequelize.col('Section.Name'), 'SectionName']],
        },
        include: [
            {
                model: db.Section,
                attributes: [],
            },
        ],
        raw: true,
    });
    let AdmissionSubject = await db.AdmissionSubjectMapping.findAll({
        where: {
            AdmissionId: Number(req.params.Id),
        },
        attributes: {
            include: [[Sequelize.col('Subject.Name'), 'SubjectName']],
        },
        include: [
            {
                model: db.Subject,
                attributes: [],
            },
        ],
        raw: true,
    });

    responseData.Attachments = common.parseJSONString(responseData.Attachments);

    responseData.SectionIds = AdmissionSection.map((i) => i.SectionId);
    responseData.SectionIds = AdmissionSection.map((i) => i.SectionId);
    responseData.SectionNames = AdmissionSection.map((i) => i.SectionName);
    responseData.SubjectIds = AdmissionSubject.map((i) => i.SubjectId);
    responseData.SubjectNames = AdmissionSubject.map((i) => i.SubjectName);

    return responseData;
}

// get all Admission for print
exports.GetAllAdmissionForPrint = async function (req, res) {
    try {
        // eslint-disable-next-line no-unused-vars
        let { filters, sort, page, pageSize } = await common.getKendoObject(req);
        let responseData = await db.Admission.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                $and: [filters],
            },
            order: [sort],
        });

        auditLog.addAuditLogs(
            AuditModules.Admission,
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

// download excel
exports.DownloadExcelAdmissionInquiry = async function (req, res) {
    try {
        // get all locations
        let dbInquiry = await db.Admission.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId:Number(req.token.AcademicYearId)
            },
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Admission Inquiry'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            { header: 'Sr No', key: 'sr_no' },
            { header: 'DateOfInquiry', key: 'DateOfInquiry' },
            { header: 'InquiryStatus', key: 'InquiryStatus' },
            { header: 'NamePrefix', key: 'NamePrefix' },
            { header: 'FirstName', key: 'FirstName' },
            { header: 'LastName', key: 'LastName' },
            { header: 'Email', key: 'Email' },
            { header: 'ContactNumber', key: 'ContactNumber' },
            { header: 'Gender', key: 'Gender' },
            { header: 'FatherName', key: 'FatherName' },
            { header: 'MotherName', key: 'MotherName' },
            { header: 'BirthDate', key: 'BirthDate' },
        ];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.header.length < 12 ? 12 : column.header.length;
        });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(1).font = { bold: true };

        // Dump all the data into Excel
        let counter = 1;
        dbInquiry.forEach((data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                sr_no: counter,
                DateOfInquiry: data.DateOfInquiry,
                InquiryStatus: enums.InquiryStatus.get(data.InquiryStatus).toString(),
                NamePrefix: data.NamePrefix,
                FirstName: data.FirstName,
                LastName: data.LastName,
                Email: data.Email,
                ContactNumber: data.ContactNumber,
                Gender: enums.Gender.get(data?.Gender)?.toString(),
                FatherName: data.FatherName,
                MotherName: data.MotherName,
                BirthDate: data.BirthDate,
            });
            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');

        auditLog.addAuditLogs(
            AuditModules.Admission,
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

// bulk delete - inquiry
exports.BulkDeleteAdmissionInquiry = async function (req, res) {
    try {
        // delete inquiry
        await db.Admission.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Admission,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.STUDENT_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create, update and delete - Fees
exports.ManageAdmissionFormConfig = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, admissionFormConfigModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            FormNo: req.body.FormNo,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.AdmissionFormConfig.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.FEES_CONFIG_DELETED : constants.FEES_CONFIG_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.AdmissionFormConfig.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.FEES_CONFIG_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.AdmissionFormConfig,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllAdmissionFormConfig = async function (req, res) {
    try {
        let responseData = await db.AdmissionFormConfig.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.AdmissionFormConfig,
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

exports.GetAdmissionFormConfigById = async function (req, res) {
    try {
        let responseData = await db.AdmissionFormConfig.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.AdmissionFormConfig,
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
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//DevExtreme Serverside APIS
exports.GetAllAdmissionDevExtreme = async function (req, res) {
    try {
        
        const whereCondition = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };

        const columnOptions = {};
        const modelIncludes = [
            {
                model: db.Location,
                attributes: [],
            },
            {
                model: db.Board,
                attributes: [],
            },
            {
                model: db.Class,
                attributes: [],
            },
        ];

        // Custom attributes from associations
        const attributes = {
            include: [
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Board.Name'), 'BoardName'],
            ],
        };

        // Process DevExtreme filter/sort/page object
        const responseObj = await devExtremeFilters.devExtremeFilters(
            req.body,
            db.Admission.name,
            modelIncludes,
            columnOptions,
            attributes
        );

        const admissionCount = await db.Admission.count({
            where: {
                ...whereCondition,
                ...responseObj.dxCondition,
            },
            include: responseObj.includeWithoutAttributes,
        });

        let dbAdmission = await db.Admission.findAll({
            where: {
                ...whereCondition,
                ...responseObj.dxCondition,
            },
            include: responseObj.include,
            attributes: responseObj.attributes,
            order: responseObj.order,
            group: responseObj.group,
            offset: responseObj.offset,
            limit: responseObj.limit,
            subQuery: false,
        });

        // Fetch Sections
        const AdmissionSection = await db.AdmissionSectionMapping.findAll({
            where: {
                AdmissionId: { [Sequelize.Op.in]: dbAdmission.map((i) => i.Id) },
            },
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            raw: true,
        });

        // Fetch Subjects
        const AdmissionSubject = await db.AdmissionSubjectMapping.findAll({
            where: {
                AdmissionId: { [Sequelize.Op.in]: dbAdmission.map((i) => i.Id) },
            },
            attributes: {
                include: [[Sequelize.col('Subject.Name'), 'SubjectName']],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            raw: true,
        });

        dbAdmission.forEach((row) => {
            const rowSections = AdmissionSection.filter((i) => i.AdmissionId === row.Id);
            const rowSubjects = AdmissionSubject.filter((i) => i.AdmissionId === row.Id);

            row.dataValues.SectionIds = rowSections.map((i) => i.SectionId);
            row.dataValues.SectionNames = rowSections.map((i) => i.SectionName);

            row.dataValues.SubjectIds = rowSubjects.map((i) => i.SubjectId);
            row.dataValues.SubjectNames = rowSubjects.map((i) => i.SubjectName);
        });

        // Save filters for future reloads
        // common.saveGridFilters(constants.GRID_ADMISSION, req.body, req.token.UserId);

        if (req.body.group) {
            dbAdmission = await devExtremeFilters.formattingGroupedData(req.body.group, dbAdmission);
        }

        // Audit log
        auditLog.addAuditLogs(
            AuditModules.Admission,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.json({
            data: dbAdmission,
            total: admissionCount,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
