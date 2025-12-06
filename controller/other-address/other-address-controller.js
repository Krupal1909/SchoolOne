const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const { Op } = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const otherAddressTypeModel = {
    Title: 'required',
};

// Manage OtherAddress
exports.ManageOtherAddress = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, otherAddressTypeModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Title: req.body.Title,
            Address: req.body.Address,
            Contact: req.body.Contact,
            Longitude: req.body.Longitude,
            Latitude: req.body.Latitude,
            BranchId: Number(req.token.BranchId),
            UserId: Number(req.token.UserId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.OtherAddress.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.OTHER_ADDRESS_DELETED : con.OTHER_ADDRESS_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.OTHER_ADDRESS_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.OtherAddress.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.OtherAddress,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all BankAccount
exports.GetAllOtherAddress = async function (req, res) {
    try {
        var whereCondition = {};
        if (req?.body?.UserId) {
            whereCondition.UserId = req.body.UserId;
        } else {
            whereCondition.UserId = Number(req?.token?.UserId);
        }

        let responseData = await db.OtherAddress.findAndCountAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                ...whereCondition,
            },
            order: [['CreatedOn', 'DESC']],
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.OtherAddress,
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

exports.GetAllOtherAddressForGeoTag = async function (req, res) {
    try {
        let responseData = [];
        let userCond = {};
        // if (req.token.UserRoleId === enums.UserRole.Student.value) {
        //     const dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
        //         where: {
        //             Id: req.token.StudentAcademicYearMappingId,
        //             IsDeleted: false,
        //             AcademicYearId: Number(req.token.AcademicYearId),
        //         },
        //         include: [
        //             {
        //                 model: db.Student,
        //                 as: 'Student',
        //                 attributes: ['Id', 'UserId', 'BoardId'],
        //                 where: { BranchId: Number(req.token.BranchId) },
        //             },
        //         ],
        //         raw: true,
        //         nest: true,
        //     });

        //     if (dbStudentAcademicYearMapping) {
        //         const StudentSections = await db.StudentAcademicYearSectionMapping.findAll({
        //             where: {
        //                 StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
        //             },
        //         });

        //         var sectionCond = {};
        //         if (StudentSections.length > 0) {
        //             sectionCond = {
        //                 SectionId: { $in: StudentSections.map((i) => i.SectionId) },
        //             };
        //         }
        //         const dbStudents = await db.StudentAcademicYearMapping.findAll({
        //             where: {
        //                 LocationId: dbStudentAcademicYearMapping.LocationId,
        //                 ClassId: dbStudentAcademicYearMapping.ClassId,
        //                 '$Student.BoardId$': dbStudentAcademicYearMapping.Student.BoardId,
        //                 IsDeleted: false,
        //                 AcademicYearId: Number(req.token.AcademicYearId),
        //             },
        //             include: [
        //                 {
        //                     model: db.Student,
        //                     as: 'Student',
        //                     attributes: ['Id', 'UserId', 'BoardId'],
        //                     where: { BranchId: Number(req.token.BranchId) },
        //                 },
        //                 {
        //                     model: db.StudentAcademicYearSectionMapping,
        //                     as: 'StudentAcademicYearSectionMappings',
        //                     required: StudentSections.length > 0 ? true : false,
        //                     where: {
        //                         ...sectionCond,
        //                     },
        //                 },
        //             ],
        //         });

        //         if (dbStudents.length > 0)
        //             userCond = {
        //                 Id: { $in: dbStudents.map((i) => i.Student.UserId) },
        //             };
        //     }
        // }
        var whereCondition = {};
        var whereConditionAcademicBranch = {};
        var userProfileCondition = {};

        if (req.query.AcademicBranchId) {
            whereConditionAcademicBranch.AcademicBranchId = req.query.AcademicBranchId;
        }

        if (req.query?.AcademicYearId && req.query?.AcademicYearId > 0) {
            whereCondition.AcademicYearId = req.query.AcademicYearId;
        } else {
            whereCondition.AcademicYearId = Number(req.token.AcademicYearId);
        }

        if (req?.query?.BloodGroupType) {
            userProfileCondition.BloodGroup = req.query.BloodGroupType;
        }
        if (req.token.UserRoleId === enums.UserRole.Student.value) {
            const dbStudents = await db.StudentAcademicYearMapping.findAll({
                where: {
                    IsDeleted: false,
                    // AcademicYearId: Number(req.token.AcademicYearId),
                    ...whereCondition,
                },
                include: [
                    {
                        model: db.Student,
                        as: 'Student',
                        attributes: ['Id', 'UserId', 'BoardId'],
                        where: {
                            IsAlumina: true,
                            BranchId: Number(req.token.BranchId),
                            ...whereConditionAcademicBranch,
                        },
                    },
                ],
                raw: true,
                nest: true,
            });
            if (dbStudents.length > 0)
                userCond = {
                    Id: { $in: dbStudents.map((i) => i.Student.UserId) },
                };

            responseData = await db.User.findAll({
                where: {
                    [Op.and]: [
                        { Id: { [Op.ne]: req.token.ParentId ? req.token.StudentUserId : req.token.UserId } },
                        userCond, // Add the user condition here
                    ],
                },
                attributes: {
                    exclude: [
                        'Password',
                        'ModuleTourJson',
                        'VerificationCode',
                        'IsAgreeToTerms',
                        'Status',
                        'BranchId',
                        'CrmBranchId',
                        'IsDeleted',
                        'CreatedBy',
                        'CreatedOn',
                        'UpdatedBy',
                        'UpdatedOn',
                        'FirebaseToken',
                        'PermissionSetId',
                        'About',
                        'UserProfileId',
                        'UserRoleId',
                    ],
                },
                include: [
                    {
                        model: db.UserProfile,
                        where: {
                            ...userProfileCondition,
                        },
                        attributes: [
                            'NamePrefix',
                            'FirstName',
                            'LastName',
                            'AddressLine1',
                            'AddressLine2',
                            'City',
                            'State',
                            'Country',
                            'PinCode',
                            'UserProfileImage',
                            'Designation',
                            'UserRoleId',
                            'Email',
                            'ContactNumber',
                            'BirthDate',
                            'Age',
                            'Gender',
                            'BloodGroup',
                            'CompanyName',
                        ],
                    },
                    {
                        model: db.UserProfessionalDetails,
                        as: 'UserProfessionalDetail',
                        attributes: {
                            exclude: ['IsDeleted', 'CreatedBy', 'CreatedOn', 'UpdatedBy', 'UpdatedOn'],
                        },
                    },
                ],
            });
            // responseData = await db.User.findAndCountAll({
            //     where: {
            //         BranchId: req.token.BranchId,
            //         UserRoleId: req.token.UserRoleId,
            //         IsDeleted: false,
            //         ...userCond,
            //     },
            //     attributes: {
            //         include: [
            //             [Sequelize.col('UserProfile.NamePrefix'), 'NamePrefix'],
            //             [Sequelize.col('UserProfile.FirstName'), 'FirstName'],
            //             [Sequelize.col('UserProfile.LastName'), 'LastName'],
            //             [Sequelize.col('UserProfile.AddressLine1'), 'AddressLine1'],
            //             [Sequelize.col('UserProfile.AddressLine2'), 'AddressLine2'],
            //             [Sequelize.col('UserProfile.City'), 'City'],
            //             [Sequelize.col('UserProfile.State'), 'State'],
            //             [Sequelize.col('UserProfile.Country'), 'Country'],
            //             [Sequelize.col('UserProfile.PinCode'), 'PinCode'],
            //             [Sequelize.col('UserProfile.UserProfileImage'), 'UserProfileImage'],
            //             [Sequelize.col('UserProfile.Designation'), 'Designation'],
            //             [Sequelize.col('UserProfile.UserRoleId'), 'UserRoleId'],
            //             [Sequelize.col('UserProfile.Email'), 'Email'],
            //             [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
            //             [Sequelize.col('UserProfile.BirthDate'), 'BirthDate'],
            //             [Sequelize.col('UserProfile.Age'), 'Age'],
            //             [Sequelize.col('UserProfile.Gender'), 'Gender'],
            //             [Sequelize.col('UserProfile.BloodGroup'), 'BloodGroup'],
            //             [Sequelize.col('UserProfile.CompanyName'), 'CompanyName'],
            //         ],
            //         exclude: [
            //             'Password',
            //             'ModuleTourJson',
            //             'VerificationCode',
            //             'IsAgreeToTerms',
            //             'Status',
            //             'BranchId',
            //             'CrmBranchId',
            //             'IsDeleted',
            //             'CreatedBy',
            //             'CreatedOn',
            //             'UpdatedBy',
            //             'UpdatedOn',
            //             'FirebaseToken',
            //             'PermissionSetId',
            //             'About',
            //             'UserProfileId',
            //             'UserRoleId',
            //         ],
            //     },
            //     include: [
            //         {
            //             model: db.UserProfile,
            //             attributes: [],
            //         },
            //         {
            //             model: db.OtherAddress,
            //             as: "UserOtherAddresses",
            //             required: true,
            //             where: {
            //                 IsDeleted: false,
            //             },
            //             attributes: ['Id', 'Address', 'Latitude', 'Longitude'],
            //         },
            //     ],
            //     raw: true,
            //     nest: true,
            //     logging: true
            // });
        }

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: con.SUC_USER_PROFILE_DATA_FOR_GEO_TAG_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get OtherAddress By Id
exports.GetOtherAddressById = async function (req, res) {
    try {
        const responseData = await db.OtherAddress.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.OtherAddress,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
