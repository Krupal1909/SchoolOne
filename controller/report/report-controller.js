const db = require('../../models');
const enums = require('../../enum');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const validator = require('../../utilities/validate-data');
const { Op } = require('sequelize');

// get all Report
exports.GetAllReport = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        let responseData = await db.ReportHistory.findAndCountAll({
            where: {
                $and: [{ BranchId: Number(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        // set status
        responseData.rows.forEach((data) => {
            if (data.dataValues.Status) {
                data.dataValues.StatusName = enums.ReportStatus.enums
                    .find((e) => e.value == data.dataValues.Status)
                    .key.replace(/([A-Z])/g, ' $1')
                    .trim();
            }
        });

        auditLog.addAuditLogs(
            AuditModules.Report,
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

//get all RTE students Report
const RTEStudentReport = {
    AcademicYearId: 'required',
    LocationId: 'required',
    BoardId: 'required',
    ClassId: 'required',
};

exports.getAllRteStudent = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, RTEStudentReport);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // Set up filters
        var classFilter = {};
        var locationFilter = {};
        var boardFilter = {};

        if (req.body?.ClassId?.length > 0) {
            classFilter.ClassId = req.body?.ClassId;
        }
        if (req.body?.LocationId?.length > 0) {
            locationFilter.LocationId = req.body?.LocationId;
        }
        if (req.body?.BoardId?.length > 0) {
            boardFilter.BoardId = req.body?.BoardId;
        }

        // Get RTE students data with all requested fields
        const rteStudents = await db.StudentAcademicYearMapping.findAll({
            attributes: [
                'Id',
                [Sequelize.col('Student.Id'), 'StudentId'],
                [Sequelize.col('Student.UserProfile.FirstName'), 'FirstName'],
                [Sequelize.col('Student.UserProfile.MiddleName'), 'MiddleName'],
                [Sequelize.col('Student.UserProfile.LastName'), 'LastName'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.RollNo'), 'RollNo'],
                [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.col('Student.UserProfile.BirthDate'), 'BirthDate'],
                [Sequelize.col('Student.UserProfile.Gender'), 'Gender'],
                [Sequelize.col('Student.DateOfAdmission'), 'DateOfAdmission'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Student.IsRTE'), 'IsRTE'],
            ],
            include: [
                {
                    model: db.Student,
                    where: {
                        IsDeleted: false,
                        IsRTE: true,
                        ...boardFilter,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                            where: {
                                IsDeleted: false,
                            },
                        },
                        {
                            model: db.Board,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: [],
                    where: classFilter,
                },
                {
                    model: db.Location,
                    attributes: [],
                    where: locationFilter,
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
            ],
            where: {
                AcademicYearId: req.body?.AcademicYearId ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
                IsDeleted: false,
                IsActive: true,
            },
            order: [
                ['ClassName', 'ASC'],
                ['SectionName', 'ASC'],
                ['RollNo', 'ASC'],
            ],
            raw: true,
        });

        // Format the response data with all requested fields
        const result = rteStudents.map((student) => ({
            Id: student.Id,
            StudentName: `${student.FirstName || ''} ${student.MiddleName || ''} ${student.LastName || ''}`.trim(),
            ContactNumber: student.ContactNumber,
            RollNumber: student.RollNo,
            BirthDate: student.BirthDate,
            Class: student.ClassName,
            Section: student.SectionName,
            AdmissionDate: student.DateOfAdmission,
            Gender: student.Gender,
            EnrolmentNumber: student.EnrolmentNo,
            Board: student.BoardName,
            Location: student.LocationName,
            IsRTE: student.IsRTE,
        }));

        // Filter to ensure only RTE students are included
        const filteredResult = result.filter((student) => student.IsRTE === true);

        // Add audit log
        auditLog.addAuditLogs(
            AuditModules.RTEStudentsReport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.status(HttpStatusCode.OK).json({
            data: filteredResult,
            count: result.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get all New Admission Report
const NewAdmissionReport = {
    AcademicYearId: 'required',
    StartDate: 'required',
    EndDate: 'required',
    LocationId: 'required',
    BoardId: 'required',
    ClassId: 'required',
};

exports.getAllNewAdmission = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, NewAdmissionReport);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // Set up filters
        var classFilter = {};
        var locationFilter = {};
        var boardFilter = {};
        var sectionFilter = {};
        var isActiveFilter = {};
        var dateFilter = {
            '$Student.CreatedOn$': {
                $gte: new Date(req.body.StartDate),
                $lte: new Date(req.body.EndDate),
            },
        };

        if (req.body?.ClassId?.length > 0) {
            classFilter.ClassId = req.body?.ClassId;
        }
        if (req.body?.LocationId?.length > 0) {
            locationFilter.LocationId = req.body?.LocationId;
        }
        if (req.body?.BoardId?.length > 0) {
            boardFilter.BoardId = req.body?.BoardId;
        }
        if (req.body?.SectionId?.length > 0) {
            sectionFilter.SectionId = req.body?.SectionId;
        }
        if (req.body?.IsActive !== undefined) {
            isActiveFilter.IsActive = req.body.IsActive;
        }

        // Get new admissions data
        const newAdmissions = await db.StudentAcademicYearMapping.findAll({
            attributes: [
                'Id',
                [Sequelize.col('Student.Id'), 'StudentId'],
                [Sequelize.col('Student.UserProfile.FirstName'), 'FirstName'],
                [Sequelize.col('Student.UserProfile.MiddleName'), 'MiddleName'],
                [Sequelize.col('Student.UserProfile.LastName'), 'LastName'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UserProfile.Email'), 'Email'],
                [Sequelize.col('Student.RollNo'), 'RollNo'],
                [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.col('Student.UserProfile.Gender'), 'Gender'],
                [Sequelize.col('Student.DateOfAdmission'), 'AdmissionDate'],
                [Sequelize.col('Student.CreatedOn'), 'CreatedOn'],
                [Sequelize.col('StudentAcademicYearMapping.IsActive'), 'IsActive'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Location.Name'), 'LocationName'],
            ],
            include: [
                {
                    model: db.Student,
                    where: {
                        IsDeleted: false,
                        ...boardFilter,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            where: {
                                IsDeleted: false,
                            },
                            attributes: [],
                        },
                        {
                            model: db.Board,
                            attributes: [],
                        },
                        {
                            model: db.StudentAcademicYearMapping,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: [],
                    where: classFilter,
                },
                {
                    model: db.Location,
                    attributes: [],
                    where: locationFilter,
                },
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    attributes: [],
                    where: sectionFilter,
                    include: [
                        {
                            model: db.Section,
                            attributes: [],
                        },
                    ],
                },
            ],
            where: {
                AcademicYearId: req.body?.AcademicYearId ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
                IsDeleted: false,
                ...isActiveFilter,
                ...dateFilter,
            },
            order: [
                ['AdmissionDate', 'DESC'],
                ['ClassName', 'ASC'],
                ['SectionName', 'ASC'],
            ],
            raw: true,
        });

        // Format the response data
        const result = newAdmissions.map((student) => ({
            Id: student.Id,
            StudentName: `${student.FirstName || ''} ${student.MiddleName || ''} ${student.LastName || ''}`.trim(),
            ContactNumber: student.ContactNumber,
            RollNumber: student.RollNo,
            EnrolmentNumber: student.EnrolmentNo,
            EmailAddress: student.Email,
            AdmissionDate: student.AdmissionDate,
            Class: student.ClassName,
            Gender: student.Gender,
            Section: student.SectionName,
            Board: student.BoardName,
            Location: student.LocationName,
            IsActive: student.IsActive,
            CreatedOn: student.CreatedOn,
        }));

        // Add audit log
        auditLog.addAuditLogs(
            AuditModules.NewAdmissionsReport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.status(HttpStatusCode.OK).json({
            data: result,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get all Sibling Report
exports.getAllSiblingReport = async function (req, res) {
    try {
        const parentGroups = await db.Student.findAll({
            attributes: ['ParentId', [Sequelize.fn('COUNT', Sequelize.col('Id')), 'studentCount']],
            where: {
                ParentId: {
                    [Sequelize.Op.and]: [{ [Sequelize.Op.ne]: null }, { [Sequelize.Op.gt]: 1 }],
                },
                IsDeleted: false,
            },
            group: ['ParentId'],
            having: Sequelize.literal('COUNT(*) > 1'),
            raw: true,
        });

        const parentIds = parentGroups.map((group) => group.ParentId);
        if (parentIds.length === 0) {
            return res.status(HttpStatusCode.OK).json({ data: [] });
        }

        const allStudents = await db.Student.findAll({
            where: {
                ParentId: { [Sequelize.Op.in]: parentIds },
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'ParentId',
                'FatherName',
                'MotherName',
                [Sequelize.col('UserProfile.FirstName'), 'FirstName'],
                [Sequelize.col('UserProfile.LastName'), 'LastName'],
                [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('UserProfile.UserProfileImage'), 'StudentPhoto'],
            ],
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                    where: { IsDeleted: false },
                },
                {
                    model: db.Board,
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMappings',
                    attributes: [],
                    where: {
                        AcademicYearId: req.body.AcademicYearId ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
                        IsDeleted: false,
                    },
                    include: [
                        {
                            model: db.Class,
                            as: 'Class',
                            attributes: [],
                        },

                        {
                            model: db.Location,
                            as: 'Location',
                            attributes: [],
                        },
                        {
                            model: db.StudentAcademicYearSectionMapping,
                            as: 'StudentAcademicYearSectionMappings',
                            attributes: [],
                            include: [
                                {
                                    model: db.Section,
                                    as: 'Section',
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                },
            ],
            raw: true,
        });

        const studentIds = allStudents.map((s) => s.Id);

        const academicDetails = await db.StudentAcademicYearMapping.findAll({
            attributes: [
                'StudentId',
                'IsActive',
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Location.Name'), 'LocationName'],
            ],
            include: [
                {
                    model: db.Class,
                    as: 'Class',
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    attributes: [],
                    include: [
                        {
                            model: db.Section,
                            as: 'Section',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Location,
                    as: 'Location',
                    attributes: [],
                },
                {
                    model: db.Student,
                    as: 'Student',
                    attributes: [],
                    include: [
                        {
                            model: db.Board,
                            as: 'Board',
                            attributes: [],
                        },
                    ],
                },
            ],
            where: {
                StudentId: { [Sequelize.Op.in]: studentIds },
                AcademicYearId: req.body.AcademicYearId,
                IsDeleted: false,
            },
            raw: true,
        });

        const academicMap = {};
        academicDetails.forEach((record) => {
            academicMap[record.StudentId] = {
                ClassName: record.ClassName,
                SectionName: record.SectionName,
                BoardName: record.BoardName,
                LocationName: record.LocationName,
                IsActive: record.IsActive,
            };
        });

        const studentsByParent = {};
        allStudents.forEach((student) => {
            if (!studentsByParent[student.ParentId]) {
                studentsByParent[student.ParentId] = [];
            }
            studentsByParent[student.ParentId].push(student);
        });

        const result = [];
        for (const parentId in studentsByParent) {
            const siblings = studentsByParent[parentId];
            if (siblings.length < 2) continue;

            for (const student of siblings) {
                const studentAcademic = academicMap[student.Id] || {};

                const otherSiblings = siblings.filter((s) => s.Id !== student.Id);

                result.push({
                    ParentId: parentId,
                    StudentId: student.Id,
                    StudentName: `${student.FirstName} ${student.LastName}`,
                    ClassName: studentAcademic.ClassName,
                    SectionName: studentAcademic.SectionName,
                    BoardName: studentAcademic.BoardName,
                    LocationName: studentAcademic.LocationName,
                    ContactNumber: student.ContactNumber,
                    StudentPhoto: student.StudentPhoto,
                    FatherName: student.FatherName,
                    MotherName: student.MotherName,
                    IsActive: studentAcademic.IsActive,

                    siblingDetails: otherSiblings.map((sibling) => {
                        const siblingAcademic = academicMap[sibling.Id] || {};
                        return {
                            StudentId: sibling.Id,
                            StudentName: `${sibling.FirstName} ${sibling.LastName}`,
                            ClassName: siblingAcademic.ClassName,
                            SectionName: siblingAcademic.SectionName,
                            BoardName: siblingAcademic.BoardName,
                            LocationName: siblingAcademic.LocationName,
                            ContactNumber: sibling.ContactNumber,
                            StudentPhoto: sibling.StudentPhoto,
                            FatherName: sibling.FatherName,
                            MotherName: sibling.MotherName,
                            IsActive: siblingAcademic.IsActive,
                        };
                    }),
                });
            }
        }

        auditLog.addAuditLogs(
            AuditModules.SiblingReport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.status(HttpStatusCode.OK).json({ data: result, status: HttpStatusCode.OK, total: result.length });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get All InActive Students Report
const InactiveStudentReport = {
    AcademicYearId: 'required',
};

exports.getAllInactiveStudents = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, InactiveStudentReport);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // Get inactive/left students
        const inactiveStudents = await db.StudentAcademicYearMapping.findAll({
            attributes: [
                'Id',
                [Sequelize.col('Student.Id'), 'StudentId'],
                [
                    Sequelize.fn(
                        'CONCAT',
                        Sequelize.col('Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
                [Sequelize.col('Student.RollNo'), 'RollNo'],
                [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UserProfile.BirthDate'), 'DateOfBirth'],
                [Sequelize.col('Location.Name'), 'Location'],
                [Sequelize.col('Student.Board.Name'), 'Board'],
                [Sequelize.col('Class.Name'), 'Class'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'Section'],
            ],
            include: [
                {
                    model: db.Student,
                    where: {
                        IsDeleted: false,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            where: {
                                IsDeleted: false,
                            },
                            attributes: [],
                        },
                        {
                            model: db.Board,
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
            ],
            where: {
                AcademicYearId: req.body?.AcademicYearId ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
                IsDeleted: false,
                IsActive: false,
            },
            raw: true,
        });

        // Format the response data
        const result = inactiveStudents.map((student) => ({
            Id: student.Id,
            StudentName: student.StudentName,
            RollNo: student.RollNo,
            EnrolmentNo: student.EnrolmentNo,
            ContactNumber: student.ContactNumber,
            DateOfBirth: student.DateOfBirth,
            Location: student.Location,
            Board: student.Board,
            Class: student.Class,
            Section: student.Section,
        }));

        // Add audit log
        auditLog.addAuditLogs(
            AuditModules.InactiveStudentsReport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.status(HttpStatusCode.OK).json({
            data: result,
            total: result.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get All Monthly BirthDays Report
const MonthlyBirthdayReport = {
    StartDate: 'required',
    EndDate: 'required',
};

exports.getAllMonthlyBirthdays = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, MonthlyBirthdayReport);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        let classFilter = {};
        let boardFilter = {};
        let locationFilter = {};
        let sectionFilter = {};

        if (req.body?.ClassId) {
            classFilter.Id = req.body.ClassId;
        }
        if (req.body?.BoardId) {
            boardFilter.Id = req.body.BoardId;
        }
        if (req.body?.LocationId) {
            locationFilter.Id = req.body.LocationId;
        }
        if (req.body?.SectionId) {
            sectionFilter.Id = req.body.SectionId;
        }

        // Get students with birthdays in date range
        const birthdayStudents = await db.StudentAcademicYearMapping.findAll({
            attributes: [
                'Id',
                [
                    Sequelize.fn(
                        'CONCAT',
                        Sequelize.col('Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UserProfile.BirthDate'), 'DateOfBirth'],
            ],
            include: [
                {
                    model: db.Student,
                    where: {
                        IsDeleted: false,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            where: {
                                IsDeleted: false,
                                BirthDate: {
                                    [Sequelize.Op.and]: [
                                        { [Sequelize.Op.ne]: null },
                                        { [Sequelize.Op.gte]: req.body.StartDate },
                                        { [Sequelize.Op.lte]: req.body.EndDate },
                                    ],
                                },
                            },
                            attributes: [],
                        },

                        {
                            model: db.Board,
                            attributes: [],
                            where: boardFilter,
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: [],
                    where: classFilter,
                },
                {
                    model: db.Location,
                    attributes: [],
                    where: locationFilter,
                },
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    attributes: [],
                    include: [
                        {
                            model: db.Section,
                            attributes: [],
                            where: sectionFilter,
                        },
                    ],
                },
            ],
            where: {
                AcademicYearId: req.body?.AcademicYearId ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
                IsDeleted: false,
                IsActive: true,
            },
            raw: true,
        });

        // Format the response data
        const result = birthdayStudents.map((student) => ({
            Id: student.Id,
            StudentName: student.StudentName,
            ClassName: student.ClassName,
            SectionName: student.SectionName,
            BoardName: student.BoardName,
            LocationName: student.LocationName,
            ContactNumber: student.ContactNumber,
            DateOfBirth: student.DateOfBirth,
        }));

        // Add audit log
        auditLog.addAuditLogs(
            AuditModules.MonthlyBirthdayReport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.status(HttpStatusCode.OK).json({
            data: result,
            total: result.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get All Library Report Data
exports.GetAllLibraryReportData = async function (req, res) {
    try {
        let bookFilter = {};
        let bookIssueFilter = {
            BranchId: req.token.BranchId,
            IsDeleted: false,
        };

        //Library Report Filters
        if (req.body.UserRoleId) {
            bookIssueFilter.UseRoleId = req.body.UserRoleId;
        }

        if (req.body.AuthorId) {
            bookFilter.AuthorId = req.body.AuthorId;
        }

        if (req.body.CategoryId) {
            bookFilter.CategoryId = req.body.CategoryId;
        }

        if (req.body.BookId) {
            bookIssueFilter.BookId = req.body.BookId;
        }

        if (req.body.PublicationId) {
            bookFilter.PublicationId = req.body.PublicationId;
        }

        if (req.body.Status != null) {
            bookIssueFilter.IsReturned = req.body.Status;
        }

        // Issue Date Filter
        if (req.body.IssueFromDate || req.body.IssueToDate) {
            bookIssueFilter.IssueDate = {};
            if (req.body.IssueFromDate) {
                bookIssueFilter.IssueDate[Op.gte] = req.body.IssueFromDate;
            }
            if (req.body.IssueToDate) {
                bookIssueFilter.IssueDate[Op.lte] = req.body.IssueToDate;
            }
        }

        // Return Date filter
        if (req.body.ReturnFromDate || req.body.ReturnToDate) {
            bookIssueFilter.ReturnDate = {};
            if (req.body.ReturnFromDate) {
                bookIssueFilter.ReturnDate[Op.gte] = req.body.ReturnFromDate;
            }
            if (req.body.ReturnToDate) {
                bookIssueFilter.ReturnDate[Op.lte] = req.body.ReturnToDate;
            }
        }

        // Due Date filter
        if (req.body.DueFromDate || req.body.DueToDate) {
            bookIssueFilter.DateToReturn = {};
            if (req.body.DueFromDate) {
                bookIssueFilter.DateToReturn[Op.gte] = req.body.DueFromDate;
            }
            if (req.body.DueToDate) {
                bookIssueFilter.DateToReturn[Op.lte] = req.body.DueToDate;
            }
        }

        let responseData = await db.BookIssue.findAll({
            where: bookIssueFilter,
            attributes: {
                include: [
                    [Sequelize.col('Book.Name'), 'BookName'],
                    [Sequelize.col('Book.CategoryId'), 'CategoryId'],
                    [Sequelize.col('Book.BookCategory.Name'), 'CategoryName'],
                    [Sequelize.col('Book.AuthorId'), 'AuthorId'],
                    [Sequelize.col('Book.BookAuthor.Name'), 'AutherName'],
                    [Sequelize.col('Book.PublicationId'), 'PublicationId'],
                    [Sequelize.col('Book.BookPublication.Name'), 'PublicationName'],
                    [Sequelize.col('Book.Price'), 'Price'],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('UserIdData.UserProfileIdData.FirstName'),
                            ' ',
                            Sequelize.col('UserIdData.UserProfileIdData.MiddleName'),
                            ' ',
                            Sequelize.col('UserIdData.UserProfileIdData.LastName')
                        ),
                        'UserName',
                    ],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    include: {
                        model: db.UserProfile,
                        as: 'UserProfileIdData',
                        attributes: [],
                    },
                },
                {
                    model: db.Book,
                    where: bookFilter,
                    attributes: [],
                    include: [
                        {
                            model: db.BookAuthor,
                            attributes: [],
                        },
                        {
                            model: db.BookCategory,
                            attributes: [],
                        },
                        {
                            model: db.BookPublication,
                            attributes: [],
                        },
                    ],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Report,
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
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Promoted Student Data
exports.GetAllPromotedStudentReport = async function (req, res) {
    try {

        let studentAcaYearFilter = {};
        let sectionFilter = {};
        let boardFilter = {};

        if (req?.body?.AcademicYearId) {
            studentAcaYearFilter.AcademicYearId = req.body.AcademicYearId ;
        }
        if (req?.body?.ClassIds) {
            studentAcaYearFilter.ClassId = { [Op.in]: req.body.ClassIds };
        }
        if (req?.body?.BoardIds) {
            boardFilter.BoardId = { [Op.in]: req.body.BoardIds };
        }
        if (req?.body?.LocationIds) {
            studentAcaYearFilter.LocationId = { [Op.in]: req.body.LocationIds };
        }
        if (req?.body?.SectionIds) {
            sectionFilter.SectionId = { [Op.in]: req.body.SectionIds };
        }

        const currentStudentData = await db.StudentAcademicYearMapping.findAll({
            where: {
                AcademicYearId: req?.body?.AcademicYearId ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
                IsDeleted: false,
                IsActive: true,
                PromotedAcademicYearId: { [Op.ne]: null },
                ...studentAcaYearFilter,
            },
            attributes: [
                'Id',
                'StudentId',
                'PromotedAcademicYearId',
                'AcademicYearId',
                'ClassId',
                'LocationId',
                [
                    Sequelize.fn(
                        'CONCAT',
                        Sequelize.col('Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.MiddleName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('AcademicYear.Title'), 'AcademicYearName'],
                [Sequelize.col('StudentAcademicYearSectionMappings.SectionId'), 'SectionId'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.col('Student.RollNo'), 'RollNo'],
                [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('Student.UIDNumber'), 'UIDNumber'],
                [Sequelize.col('Student.BoardId'), 'BoardId'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UserProfile.BirthDate'), 'DateOfBirth'],
            ],
            include: [
                {
                    model: db.Student,
                    where: {
                        IsDeleted: false,
                        ...boardFilter,
                    },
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
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    where: sectionFilter,
                    attributes: [],
                    include: [
                        {
                            model: db.Section,
                            attributes: [],
                        },
                    ],
                },
            ],
            raw: true,
        });

        let promoteStudentIds = currentStudentData.map((s) => s.StudentId);

        const promotedStudentData = await db.StudentAcademicYearMapping.findAll({
            where: {
                AcademicYearId: {
                    [Op.in]: currentStudentData.map((s) => s.PromotedAcademicYearId),
                },
                StudentId: {
                    [Op.in]: promoteStudentIds,
                },
                IsDeleted: false,
                IsActive: true,
            },
            attributes: [
                'Id',
                'StudentId',
                'PromotedAcademicYearId',
                'AcademicYearId',
                'ClassId',
                'LocationId',
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('AcademicYear.Title'), 'AcademicYearName'],
                [Sequelize.col('StudentAcademicYearSectionMappings.SectionId'), 'SectionId'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.col('Student.BoardId'), 'BoardId'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Location.Name'), 'LocationName'],
            ],
            include: [
                {
                    model: db.Student,
                    where: { IsDeleted: false },
                    attributes: [],
                    include: [
                        { model: db.Board, attributes: []},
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
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: [],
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
            ],
            raw: true,
        });

        let responseData = currentStudentData.map((current) => {
            const promoted = promotedStudentData.find((p) => p.StudentId === current.StudentId);

            return {
                Id: current.Id,
                StudentId: current.StudentId,
                StudentName: current.StudentName,
                ContactNumber: current.ContactNumber,
                DateOfBirth: current.DateOfBirth,
                AcademicYearId: current.AcademicYearId,
                PromotedAcademicYearId: current.PromotedAcademicYearId,
                ClassId: current.ClassId,
                ClassName: current.ClassName,
                SectionId: current.SectionId,
                SectionName: current.SectionName,
                BoardId: current.BoardId,
                BoardName: current.BoardName,
                LocationId: current.LocationId,
                LocationName: current.LocationName,
                AcademicYearName: current.AcademicYearName,
                RollNo: current.RollNo,
                EnrolmentNo: current.EnrolmentNo,
                UIDNumber: current.UIDNumber,
                PromotedAcademicYearDetails: promoted
                    ? {
                          Id: promoted.Id,
                          AcademicYearId: promoted.AcademicYearId,
                          ClassId: promoted.ClassId,
                          ClassName: promoted.ClassName,
                          SectionId: promoted.SectionId,
                          SectionName: promoted.SectionName,
                          BoardId: promoted.BoardId,
                          BoardName: promoted.BoardName,
                          LocationId: promoted.ClassId,
                          LocationName: promoted.LocationName,
                          AcademicYearName: promoted.AcademicYearName,
                      }
                    : null,
            };
        });

        // Add audit log
        auditLog.addAuditLogs(
            AuditModules.PromotedStudentreport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Class Wise StudentCount
const ClassWiseStudentCountModel = {
    LocationIds: 'required',
    BoardIds: 'required',
    ClassIds: 'required',
    SectionIds: 'required',
};

exports.GetClassWiseStudentCount = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, ClassWiseStudentCountModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let sectionFilter = {},
            boardFilter = {};

        // grid filters
        let academicYearCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            IsDeleted: false,
            IsActive: true,
        };

        // location filter
        if (req.body?.LocationId) req.body.LocationIds = [req.body.LocationId];
        if (req.body?.LocationIds && req.body?.LocationIds.length > 0) {
            academicYearCond.LocationId = {
                $in: [...req.body.LocationIds],
            };
        }

        // board filter
        if (req.body?.BoardId) req.body.BoardIds = [req.body.BoardId];
        if (req.body?.BoardIds && req.body?.BoardIds.length > 0) {
            boardFilter.BoardId = {
                $in: req.body.BoardIds,
            };
        }

        // Class filter
        if (req.body?.ClassId) req.body.ClassIds = [req.body.ClassId];
        if (req.body.ClassIds && req.body.ClassIds.length > 0) {
            academicYearCond.ClassId = {
                $in: [...req.body.ClassIds],
            };
        }

        // section filter
        if (req.body?.SectionId) req.body.SectionIds = [req.body.SectionId];
        if (req.body?.SectionIds && req.body?.SectionIds.length > 0) {
            sectionFilter.Id = {
                $in: [...req.body.SectionIds],
            };
        }

        // Get Class wise student count
        const responseData = await db.StudentAcademicYearMapping.findAndCountAll({
            where: academicYearCond,
            attributes: [
                ['ClassId', 'ClassId'],
                [Sequelize.col('Class.Name'), 'ClassName'],
                ['LocationId', 'LocationId'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Student.Board.Id'), 'BoardId'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Id'), 'SectionId'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.fn('COUNT', Sequelize.col('StudentAcademicYearMapping.StudentId')), 'TotalStudent'],
                [
                    Sequelize.fn('SUM', Sequelize.literal(`CASE WHEN [Student->UserProfileIdData].[Gender] = 2 THEN 1 ELSE 0 END`)),
                    'TotalGirl',
                ],
                [
                    Sequelize.fn('SUM', Sequelize.literal(`CASE WHEN [Student->UserProfileIdData].[Gender] = 1 THEN 1 ELSE 0 END`)),
                    'TotalBoy',
                ],
            ],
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
                    model: db.Student,
                    as: 'Student',
                    attributes: [],
                    where: {
                        IsDeleted: false,
                        IsStudentLeft: false,
                        BranchId: Number(req.token.BranchId),
                        IsInActive: false,
                        IsAlumina: false,
                        ...boardFilter,
                    },
                    include: [
                        {
                            model: db.Board,
                            attributes: [],
                        },
                        {
                            model: db.UserProfile,
                            as: 'UserProfileIdData',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.StudentAcademicYearSectionMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Section,
                            as: 'Section',
                            attributes: [],
                            where: sectionFilter,
                        },
                    ],
                    required: true,
                    as: 'StudentAcademicYearSectionMappings',
                },
            ],
            group: [
                'StudentAcademicYearMapping.ClassId',
                'StudentAcademicYearMapping.LocationId',
                'Student.Board.Id',
                'Student.Board.Name',
                'Class.Name',
                'Location.Name',
                'StudentAcademicYearSectionMappings.Section.Id',
                'StudentAcademicYearSectionMappings.Section.Name',
            ],
            raw: true,
        });

        // add in response unique Id
        responseData.rows = JSON.parse(JSON.stringify(responseData.rows));
        responseData.rows.forEach((data, index) => {
            data.Id = index + 1;
        });

        // audit log
        auditLog.addAuditLogs(
            AuditModules.Report,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // response
        return res.json({
            data: responseData.rows,
            total: responseData.rows.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get student details class wise
const ClassWiseStudentDetailsModel = {
    LocationId: 'required',
    BoardId: 'required',
    ClassId: 'required',
    SectionId: 'required',
};

exports.GetClassWiseStudentDetails = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, ClassWiseStudentDetailsModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let boardFilter = {},
            genderFilter = {};

        // grid filters
        let academicYearCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            IsDeleted: false,
            IsActive: true,
            LocationId: req.body.LocationId,
            ClassId: req.body.ClassId,
        };

        // board filter
        if (req.body?.BoardId) {
            boardFilter.Id = req.body.BoardId;
        }

        // gender filter
        if (req.body?.GenderType) {
            genderFilter.Gender = req.body.GenderType;
        }

        // get student section mapping
        let dbStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                SectionId: req.body.SectionId,
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: academicYearCond,
                },
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'SectionName']],
            },
        });

        let dbStuAcaYearSectionMappingIds = [];
        if (req.body.SectionId) {
            dbStuAcaYearSectionMapping = dbStuAcaYearSectionMapping.filter((e) => req.body.SectionId == e.SectionId);
            dbStuAcaYearSectionMappingIds = dbStuAcaYearSectionMapping.map((e) => e.StudentAcademicYearMappingId);
            academicYearCond.Id = { $in: dbStuAcaYearSectionMappingIds };
        }

        // get year mapping data
        let yearStudentData = await db.StudentAcademicYearMapping.findAll({
            where: academicYearCond,
            attributes: {
                include: [
                    [Sequelize.literal('Class.Name'), 'ClassName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    attributes: [],
                },
                {
                    model: db.Location,
                    attributes: [],
                },
            ],
        });
        let yearStudentIds = yearStudentData.map((x) => x.StudentId);

        // get students
        let responseData = await db.Student.findAndCountAll({
            where: {
                $and: [
                    {
                        IsDeleted: false,
                        IsStudentLeft: false,
                        IsAlumina: false,
                        IsInActive: false,
                    },
                    { BranchId: Number(req.token.BranchId) },
                    {
                        Id: {
                            $in: yearStudentIds,
                        },
                    },
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.NamePrefix'), 'NamePrefix'],
                    [Sequelize.literal('UserProfileIdData.MiddleName'), 'MiddleName'],
                    [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
                    [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
                    [Sequelize.literal('UserProfileIdData.Age'), 'Age'],
                    [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.col('Board.Name'), 'BoardName'],
                    [Sequelize.col('AcademicBranch.Name'), 'AcademicBranchName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                    where: genderFilter,
                },
                {
                    model: db.Board,
                    attributes: [],
                    where: boardFilter,
                },
                {
                    model: db.AcademicBranch,
                    as: 'AcademicBranch',
                    attributes: [],
                },
                {
                    model: db.Relation,
                    as: 'Relation',
                    attributes: [],
                },
            ],
        });

        responseData.rows = JSON.parse(JSON.stringify(responseData.rows));
        responseData.rows.forEach((data) => {
            let stuAcaYearMapping = yearStudentData.filter(({ StudentId }) => StudentId === data.Id).pop();
            let sectionData = dbStuAcaYearSectionMapping.filter((e) => e.StudentAcademicYearMappingId == stuAcaYearMapping.Id);

            data.StudentAcademicYearMappingId = stuAcaYearMapping.dataValues.Id;
            data.IsDeleted = stuAcaYearMapping.IsDeleted;
            data.IsActive = stuAcaYearMapping.IsActive;
            data.TotalDays = stuAcaYearMapping.dataValues.TotalDays;
            data.PresentDays = stuAcaYearMapping.dataValues.PresentDays;
            data.ClassId = stuAcaYearMapping.dataValues.ClassId;
            data.ClassName = stuAcaYearMapping.dataValues.ClassName;
            data.LocationId = stuAcaYearMapping.dataValues.LocationId;
            data.LocationName = stuAcaYearMapping.dataValues.LocationName;
            data.SectionIds = [...new Set(sectionData.filter((e) => e.SectionId).map((e) => e.SectionId))];
            data.OldSectionIds = [...new Set(sectionData.filter((e) => e.SectionId).map((e) => e.SectionId))];
            data.SectionNames = [...new Set(sectionData.filter((e) => e.dataValues.SectionName).map((e) => e.dataValues.SectionName))].join(
                ', '
            );
        });

        //send class details
        let boardDetail = await db.Board.findOne({
            where: {
                Id: req.body.BoardId,
            },
            attributes: ['Id', 'Name'],
        });

        let classDetail = {
            ClassName: yearStudentData[0].dataValues.ClassName,
            LocationName: yearStudentData[0].dataValues.LocationName,
            BoardName: boardDetail.Name,
            SectionName: dbStuAcaYearSectionMapping[0].dataValues.SectionName,
        };

        // audit log
        auditLog.addAuditLogs(
            AuditModules.Report,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // response
        return res.json({
            data: responseData.rows,
            total: responseData.count,
            classDetail: classDetail,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get All Book Issue And Return Report Data
exports.GetAllBookIssueAndReturnReportData = async function (req, res) {
    try {
        // Book filter
        let bookFilter = {
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        };

        // Book-Issue filter
        let bookIssueFilter = {
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        };

        let IsBookIssueFilter = false;

        //Library Report Filters
        if (req.body.AuthorId) {
            bookFilter.AuthorId = req.body.AuthorId;
        }

        if (req.body.CategoryId) {
            bookFilter.CategoryId = req.body.CategoryId;
        }

        if (req.body.BookId) {
            IsBookIssueFilter = true;
            bookIssueFilter.BookId = req.body.BookId;
        }

        if (req.body.PublicationId) {
            bookFilter.PublicationId = req.body.PublicationId;
        }

        let responseData = await db.Book.findAll({
            where: bookFilter,
            attributes: [
                'Id',
                'Name',
                'Price',
                'IsbnNo',
                'TotalCopies',
                [Sequelize.col('BookCategory.Name'), 'CategoryName'],
                [Sequelize.col('BookAuthor.Name'), 'AuthorName'],
                [Sequelize.col('BookPublication.Name'), 'PublicationName'],
                [Sequelize.fn('SUM', Sequelize.literal(`CASE WHEN BookIssues.IsReturned = 1 THEN 1 ELSE 0 END`)), 'TotalReturnCount'],
                [Sequelize.fn('SUM', Sequelize.literal(`CASE WHEN BookIssues.IsReturned = 0 THEN 1 ELSE 0 END`)), 'TotalIssueCount'],
                [Sequelize.literal(`Book.TotalCopies - SUM(CASE WHEN BookIssues.IsReturned = 0 THEN 1 ELSE 0 END)`), 'AvailableCopies'],
            ],
            include: [
                {
                    model: db.BookAuthor,
                    attributes: [],
                },
                {
                    model: db.BookCategory,
                    attributes: [],
                },
                {
                    model: db.BookPublication,
                    attributes: [],
                },
                {
                    model: db.BookIssue,
                    as: 'BookIssues',
                    where: bookIssueFilter,
                    required: IsBookIssueFilter ? true : false,
                    attributes: [],
                },
            ],
            group: [
                'Book.Id',
                'Book.Name',
                'Book.Price',
                'Book.IsbnNo',
                'Book.TotalCopies',
                'BookCategory.Name',
                'BookAuthor.Name',
                'BookPublication.Name',
            ],
        });

        // audit log
        auditLog.addAuditLogs(
            AuditModules.Report,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // response
        return res.json({
            data: responseData,
            total: responseData.length,
        });

    } catch (error) {
        common.throwException(error, res);
    }
};

// Get All OverDue BookIssue ReportData
const OverDueBookIssueModel = {
    BookId: 'required',
    DueFromDate: 'required',
    DueToDate: 'required',
};

exports.GetOverdueBookReportData = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, OverDueBookIssueModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // Book filter
        let bookFilter = {
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
            Id: req.body.BookId,
        };

        // Book-Issue filter
        let bookIssueFilter = {
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
            IsReturned: false,
        };

        // Return Date filter
        if (req.body.DueFromDate || req.body.DueToDate) {
            bookIssueFilter.DateToReturn = {};
            if (req.body.DueFromDate) {
                bookIssueFilter.DateToReturn[Op.gte] = req.body.DueFromDate;
            }
            if (req.body.DueToDate) {
                bookIssueFilter.DateToReturn[Op.lte] = req.body.DueToDate;
            }
        }

        let responseData = await db.BookIssue.findAll({
            where: bookIssueFilter,
            attributes: {
                include: [
                    [Sequelize.col('Book.Name'), 'BookName'],
                    [Sequelize.col('Book.CategoryId'), 'CategoryId'],
                    [Sequelize.col('Book.BookCategory.Name'), 'CategoryName'],
                    [Sequelize.col('Book.AuthorId'), 'AuthorId'],
                    [Sequelize.col('Book.BookAuthor.Name'), 'AuthorName'],
                    [Sequelize.col('Book.PublicationId'), 'PublicationId'],
                    [Sequelize.col('Book.BookPublication.Name'), 'PublicationName'],
                    [Sequelize.col('Book.Price'), 'Price'],
                    [Sequelize.col('UserIdData.UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.col('UserIdData.UserProfileIdData.UserRoleId'), 'UserRoleId'],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('UserIdData.UserProfileIdData.FirstName'),
                            ' ',
                            Sequelize.col('UserIdData.UserProfileIdData.MiddleName'),
                            ' ',
                            Sequelize.col('UserIdData.UserProfileIdData.LastName')
                        ),
                        'UserName',
                    ],
                    [
                        Sequelize.literal(`CASE WHEN CAST(GETDATE() AS DATE) > CAST("BookIssue"."DateToReturn" AS DATE) 
                        THEN DATEDIFF(DAY, CAST("BookIssue"."DateToReturn" AS DATE), CAST(GETDATE() AS DATE)) ELSE 0 END`),
                        'DaysOverdue',
                    ],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    include: {
                        model: db.UserProfile,
                        as: 'UserProfileIdData',
                        attributes: [],
                    },
                },
                {
                    model: db.Book,
                    where: bookFilter,
                    attributes: [],
                    include: [
                        {
                            model: db.BookAuthor,
                            attributes: [],
                        },
                        {
                            model: db.BookCategory,
                            attributes: [],
                        },
                        {
                            model: db.BookPublication,
                            attributes: [],
                        },
                    ],
                },
            ],
        });

        // audit log
        auditLog.addAuditLogs(
            AuditModules.Report,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // response
        return res.json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get All gate-pass Report Data
const GatePassReportModel = {
    StartDate: 'required',
    EndDate: 'required',
};

exports.GetAllGatePassReportData = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, GatePassReportModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // grid filters
        let gatePassCond = {
            IsDeleted: false,
            GatePassDate: {
                [Op.between]: [req.body.StartDate, req.body.EndDate],
            },
        };

        // responseData
        let responseData = await db.GatePass.findAndCountAll({
            where: gatePassCond,
            attributes: {
                include: [
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                    [Sequelize.literal('Board.Name'), 'BoardName'],
                    [Sequelize.literal('Class.Name'), 'ClassName'],
                    [Sequelize.literal('Section.Name'), 'SectionName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.Parent.Mobile'), 'ParentMobile'],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('StudentAcademicYearMapping.Student.FirstName'),
                            ' ',
                            Sequelize.col('StudentAcademicYearMapping.Student.LastName')
                        ),
                        'StudentName',
                    ],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('StudentAcademicYearMapping.Student.Parent.FirstName'),
                            ' ',
                            Sequelize.col('StudentAcademicYearMapping.Student.Parent.LastName')
                        ),
                        'ParentName',
                    ],
                ],
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: {
                        AcademicYearId: Number(req.token.AcademicYearId),
                        IsDeleted: false,
                        IsActive: true,
                    },
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.Student,
                            as: 'Student',
                            attributes: [],
                            required: true,
                            include: [
                                {
                                    model: db.Parent,
                                    as: 'Parent',
                                    attributes: [],
                                    required: true,
                                },
                            ],
                        },
                    ],
                },
                {
                    model: db.Location,
                    attributes: [],
                    required: true,
                },
                {
                    model: db.Board,
                    attributes: [],
                    required: true,
                },
                {
                    model: db.Class,
                    attributes: [],
                    required: true,
                },
                {
                    model: db.Section,
                    attributes: [],
                    required: true,
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        // audit log
        auditLog.addAuditLogs(
            AuditModules.Report,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // response
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });

    } catch (error) {
        common.throwException(error, res);
    }
};


const ICardReportModel = {
    StartDate: 'required',
    EndDate: 'required',
};
 
exports.GetAllICardGeneratedReportData = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, ICardReportModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
 
        //idCard Filter
        let idCardCond = {
            IsDeleted: false,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            Status: enums.IdCardStatus.Generated.value,
        };
 
        // startDate and endDate filter
        if (req.body.StartDate && req.body.EndDate) {
            const startDate = new Date(req.body.StartDate); 
            startDate.setUTCHours(0, 0, 0, 0);
 
            const endDate = new Date(req.body.EndDate);
            endDate.setUTCHours(23, 59, 59, 999);
 
            idCardCond.CreatedOn = {
                [Op.between]: [startDate, endDate],
            };
        }
 
        // response data
        let responseData = await db.IdCardHistoryUserMapping.findAndCountAll({
            attributes: {
                include: [
                    [Sequelize.col('IdCardHistory.CreatedByData.UserProfileIdData.UserRoleId'), 'GeneratedUserRoleId'],
                    [Sequelize.literal('IdCardHistory.Status'), 'Status'],
                    [Sequelize.literal('IdCardHistory.FileUrl'), 'FileUrl'],
                    [Sequelize.literal('IdCardHistory.TemplateId'), 'TemplateId'],
                    [Sequelize.literal('IdCardHistory.BackgroundURL'), 'BackgroundURL'],
                    [Sequelize.literal('IdCardHistory.CreatedOn'), 'CreatedOn'],
                    [Sequelize.col('UserIdData.UserProfileIdData.UserRoleID'), 'UserRoleID'],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('UserIdData.UserProfileIdData.FirstName'),
                            ' ',
                            Sequelize.col('UserIdData.UserProfileIdData.MiddleName'),
                            ' ',
                            Sequelize.col('UserIdData.UserProfileIdData.LastName')
                        ),
                        'UserName',
                    ],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('IdCardHistory.CreatedByData.UserProfileIdData.FirstName'),
                            ' ',
                            Sequelize.col('IdCardHistory.CreatedByData.UserProfileIdData.MiddleName'),
                            ' ',
                            Sequelize.col('IdCardHistory.CreatedByData.UserProfileIdData.LastName')
                        ),
                        'GeneratedBy',
                    ],
                ],
            },
            include: [
                {
                    model: db.IdCardHistory,
                    where: idCardCond,
                    as: 'IdCardHistory',
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.User,
                            as: 'CreatedByData',
                            attributes: [],
                            required: true,
                            include: [
                                {
                                    model: db.UserProfile,
                                    attributes: [],
                                    as: 'UserProfileIdData',
                                    required: true,
                                },
                            ],
                        },
                    ],
                },
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                            as: 'UserProfileIdData',
                            required: true,
                        },
                    ],
                },
            ],
        });
 
        // audit log
        auditLog.addAuditLogs(
            AuditModules.Report,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
 
        // response
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
 
const certificateReportModel = {
    StartDate: 'required',
    EndDate: 'required',
    CertificateType: 'required',
};
 
exports.GetAllCertificateGeneratedReportData = async function (req, res) {
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, certificateReportModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
 
        // document Filter
        let documentCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            Status: enums.IdCardStatus.Generated.value,
            CertificateType: req.body.CertificateType,
        };
 
        // startDate and endDate filter
        if (req.body.StartDate && req.body.EndDate) {
            const startDate = new Date(req.body.StartDate);
            startDate.setUTCHours(0, 0, 0, 0);
 
            const endDate = new Date(req.body.EndDate);
            endDate.setUTCHours(23, 59, 59, 999);
 
            documentCond.CreatedOn = {
                [Op.between]: [startDate, endDate],
            };
        }
 
        // response data
        let responseData = await db.CertificateAllHistory.findAndCountAll({
            where: documentCond,
            attributes: [
                'Id',
                'StudentId',
                'StudentAcademicYearMappingId',
                'FileName',
                'FileUrl',
                'CertificateType',
                'CreatedOn',
                [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
                [Sequelize.col('StudentAcademicYearMapping.StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('User.UserProfileIdData.UserRoleId'), 'UserRoleId'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('User.UserProfileIdData.FirstName'),
                        ' ',
                        Sequelize.col('User.UserProfileIdData.MiddleName'),
                        ' ',
                        Sequelize.col('User.UserProfileIdData.LastName')
                    ),
                    'GeneratedBy',
                ],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('Student.UserProfileIdData.FirstName'),
                        ' ',
                        Sequelize.col('Student.UserProfileIdData.MiddleName'),
                        ' ',
                        Sequelize.col('Student.UserProfileIdData.LastName')
                    ),
                    'StudentFullName',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'User',
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                            as: 'UserProfileIdData',
                            required: true,
                        },
                    ],
                },
                {
                    model: db.Student,
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.Board,
                            attributes: [],
                            required: true,
                        },
                        {
                            model: db.UserProfile,
                            as: 'UserProfileIdData',
                            attributes: [],
                            required: true,
                        },
                    ],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.Class,
                            attributes: [],
                            required: true,
                        },
                        {
                            model: db.Location,
                            attributes: [],
                            required: true,
                        },
                        {
                            model: db.StudentAcademicYearSectionMapping,
                            as: 'StudentAcademicYearSectionMappings',
                            attributes: [],
                            required: true,
                            include: [
                                {
                                    model: db.Section,
                                    attributes: [],
                                    required: true,
                                },
                            ],
                        },
                    ],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });
 
        // audit log
        auditLog.addAuditLogs(
            AuditModules.Report,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
 
        // response
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};