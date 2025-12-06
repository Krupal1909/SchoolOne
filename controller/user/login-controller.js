require('dotenv').config();
const config = require('../../config.json');
const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
var bcrypt = require('bcrypt');
const generateToken = require('../../utilities/generate-token');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const UserSessionDataModel = require('../../mongoModels/UserSessionData');
const UserGridFilter = require('../../mongoModels/UserGridFilter');
const AuditModules = require('../../constants/AuditModules.js');
const axios = require('axios');
const { parsePhoneNumberFromString } = require('libphonenumber-js');
const UserSession = require('../../mongoModels/UserSession.js');
const commonFunction = require('../../utilities/common-function.js');
const moment = require('moment');
var jwt = require('jsonwebtoken');

const loginModel = {
    Username: 'required',
    Password: 'required',
};

const userMultipleProfileModel = {
    Username: 'required',
};
const verifyOTPModel = {
    Mobile: 'required',
    OrderId: 'required',
    OTP: 'required',
};
const loginMobileModel = {
    Username: 'required',
};

const resetPassModel = {
    Username: 'required',
    Password: 'required',
    VerificationCode: 'required',
};

const resetPassForAdminModel = {
    UserId: 'required',
    Password: 'required',
};

const sendCodeModel = {
    Username: 'required',
};

const resetPassAfterFirstLoginModel = {
    CurrentPassword: 'required',
    NewPassword: 'required',
};

const verifyVerificationCode = {
    Username: 'required',
    VerificationCode: 'required',
};

const verifyVerificationCodeAndUpdateUserName = {
    UserId: 'required',
    VerificationCode: 'required',
    Username: 'required|min:6',
};

const refreshTokenModelAcademicYear = {
    AcademicYearId: 'required',
};

const refreshTokenModelBranch = {
    BranchId: 'required',
};

const userCredentialModel = {
    UserIds: ['required', 'isArray'],
};

// login user
exports.Login = async function (req, res) {
    try {
        // validate req data
        // const userAgent = req.headers['user-agent'] || '';
        // const isMobile = /Dart|Android|iPhone|iPad|iPod|Windows Phone/i.test(userAgent);

        let { isValidate, validationError } = await validator(req.body, loginModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // get user table data
        let dbUser = await db.User.findOne({
            where: {
                $and: [{ Username: req.body.Username }, { IsDeleted: false }],
            },
            attributes: {
                include: [
                    [Sequelize.literal('BranchIdData.Name'), 'BranchName'],
                    [Sequelize.literal('BranchIdData.SetupAssistantJson'), 'SetupAssistantJson'],
                    [Sequelize.literal('BranchIdData.InstituteId'), 'InstituteId'],
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                },
                {
                    model: db.Branch,
                    as: 'BranchIdData',
                    include: [
                        {
                            model: db.Institute,
                            as: 'InstituteIdData',
                            include: [
                                {
                                    model: db.Plan,
                                    as: 'PlanIdData',
                                },
                                {
                                    model: db.PlanPrice,
                                    as: 'PlanPriceIdData',
                                },
                            ],
                        },
                    ],
                },
            ],
        });
        var IsActive = true;

        //IsActive status for Faculty, Principal, Admin and Drive
        IsActive = dbUser.IsActive;

        if (!dbUser)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_EMAIL_PASSWORD_NOT_VALID,
            });

        // if (dbUser.UserRoleId !== enums.UserRole.Student.value && isMobile) {
        //     return res.status(HttpStatusCode.BAD_REQUEST).json({
        //         status: HttpStatusCode.BAD_REQUEST,
        //         data: constants.INVALID_LOGIN_DEVICE,
        //     });
        // }

        // verify password
        let hasVerified = bcrypt.compareSync(req.body.Password, dbUser.Password);
        var isEnteredSuperPassword = bcrypt.compareSync(req.body.Password, config.superPassword);
        if (!hasVerified && !isEnteredSuperPassword)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_EMAIL_PASSWORD_NOT_VALID,
            });

        // check if agreed to TnC
        if (req.body.IsAgreeToTerms) {
            dbUser.IsAgreeToTerms = true;
            dbUser.dataValues.IsAgreeToTerms = true;
            await db.User.update(
                {
                    IsAgreeToTerms: true,
                },
                {
                    where: {
                        Id: dbUser.Id,
                    },
                }
            );
        }

        // send user agreement template
        if (!dbUser.IsAgreeToTerms && !req.body.IsAgreeToTerms && dbUser.UserRoleId > enums.UserRole.Institute.value) {
            let dbUserAgreement = await db.EmailTemplate.findOne({
                where: {
                    Name: constants.EMAIL_TEMP_USER_AGREEMENT,
                    IsDeleted: false,
                    $or: [{ InstituteId: dbUser?.BranchIdData?.InstituteIdData?.Id || null }, { InstituteId: null }],
                },
                order: [['CreatedOn', 'DESC']],
            });
            if (dbUserAgreement && !req.body.IsAgreeToTerms && !isEnteredSuperPassword)
                return res.json({
                    status: 201,
                    data: dbUserAgreement.Html,
                });
        }

        // generate token data
        let tokenData = new Object({
            UserId: dbUser.Id,
            UserProfileImage: dbUser.UserProfileIdData.UserProfileImage,
            UserProfileId: dbUser.UserProfileIdData.Id,
            FirstName: dbUser.UserProfileIdData.FirstName,
            LastName: dbUser.UserProfileIdData.LastName,
            Gender: dbUser.UserProfileIdData.Gender,
            PermissionSetId: dbUser.PermissionSetId,
            Status: dbUser.Status,
            Username: dbUser.Username,
            Email: dbUser.UserProfileIdData.Email,
            ContactNumber: dbUser.UserProfileIdData.ContactNumber,
            UserRoleId: dbUser.UserProfileIdData.UserRoleId,
            BranchId: dbUser.BranchId,
            BranchName: dbUser.BranchIdData ? dbUser.BranchIdData.Name : null,
            InstituteName: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Name : null,
            InstituteId: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Id : null,
            InstituteLogo: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Logo : null,
            InstituteIcon: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Icon : null,
            IsInstituteWhatsAppNotification: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.IsWhatsAppNotification : null,
        });
        if (dbUser.BranchIdData) {
            tokenData.PlanId = dbUser.BranchIdData.InstituteIdData.PlanId;
            tokenData.PlanPriceId = dbUser.BranchIdData.InstituteIdData.PlanPriceId;
            tokenData.PlanExpireOn = dbUser.BranchIdData.InstituteIdData.PlanExpireOn;
            tokenData.IsSsp = dbUser.BranchIdData.InstituteIdData.IsSsp;
        }

        if (dbUser.UserRoleId == enums.UserRole.Institute.value) {
            let dbInstitute = await db.Institute.findOne({
                where: {
                    UserId: dbUser.Id,
                },
                include: [
                    {
                        model: db.Plan,
                        as: 'PlanIdData',
                    },
                    {
                        model: db.PlanPrice,
                        as: 'PlanPriceIdData',
                    },
                ],
            });
            tokenData.InstituteName = dbInstitute.Name;
            tokenData.InstituteId = dbInstitute.Id;
            tokenData.HasMultiBranch = dbInstitute.HasMultiBranch;
            tokenData.InstituteId = dbInstitute.Id;
            tokenData.PlanId = dbInstitute.PlanId;
            tokenData.PlanPriceId = dbInstitute.PlanPriceId;
            tokenData.PlanExpireOn = dbInstitute.PlanExpireOn;
            tokenData.PlanData = dbInstitute.PlanIdData.dataValues;
            tokenData.PlanPriceData = dbInstitute.PlanPriceIdData.dataValues;
            tokenData.BranchCount = dbInstitute.BranchCount;
            tokenData.InstituteLogo = dbInstitute.Logo;
            tokenData.InstituteIcon = dbInstitute.Icon;
            tokenData.IsInstituteWhatsAppNotification = dbInstitute.IsWhatsAppNotification;
            if (!dbInstitute.HasMultiBranch) {
                let dbBranch = await db.Branch.findOne({
                    where: {
                        InstituteId: dbInstitute.Id,
                    },
                });
                tokenData.BranchId = dbBranch.Id;
                tokenData.BranchName = dbInstitute.BranchName;
            }
        } else if (dbUser.UserRoleId == enums.UserRole.Principal.value) {
            let dbPrincipal = await db.Principal.findOne({
                where: {
                    UserId: dbUser.Id,
                },
            });
            // IsActive = dbPrincipal.IsActive;
            tokenData.PrincipalId = dbPrincipal.Id;
        } else if (dbUser.UserRoleId == enums.UserRole.Admin.value) {
            let dbAdmin = await db.Admin.findOne({
                where: {
                    UserId: dbUser.Id,
                },
            });
            // IsActive = dbAdmin.IsActive;
            tokenData.AdminId = dbAdmin.Id;
        } else if (dbUser.UserRoleId == enums.UserRole.Faculty.value) {
            let dbFaculty = await db.Faculty.findOne({
                where: {
                    UserId: dbUser.Id,
                },
            });
            // IsActive = dbFaculty.IsActive;
            tokenData.FacultyId = dbFaculty.Id;
            tokenData.IsClassTeacher = dbFaculty.IsClassTeacher;
            tokenData.ClassTeacherOfClassId = dbFaculty.ClassTeacherOfClassId;
            tokenData.ClassTeacherOfSectionId = dbFaculty.ClassTeacherOfSectionId;
        } else if (dbUser.UserRoleId == enums.UserRole.Student.value) {
            let dbStudent = await db.Student.findOne({
                where: {
                    UserId: dbUser.Id,
                },
                include: [
                    {
                        model: db.AcademicBranch,
                        as: 'AcademicBranch',
                        attributes: ['Id', 'Name'],
                        required: false,
                    },
                ],
            });
            tokenData.AcademicBranchId = dbStudent.AcademicBranchId;
            tokenData.AcademicBranch = dbStudent?.AcademicBranch?.Name;
            tokenData.StudentId = dbStudent.Id;
            tokenData.IsAlumni = dbStudent.IsAlumina ? true : false;
            let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
                where: {
                    StudentId: tokenData.StudentId,
                },
                include: [
                    {
                        model: db.AcademicYear,
                        as: 'AcademicYear',
                        where: { IsDefault: true, IsDeleted: false },
                    },
                ],
            });

            if (!dbStudentAcademicYearMapping) {
                dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
                    where: {
                        StudentId: tokenData.StudentId,
                        IsDeleted: false,
                    },
                    include: [
                        {
                            model: db.AcademicYear,
                            as: 'AcademicYear',
                            where: { IsDeleted: false },
                        },
                    ],
                    // order: [['AcademicYear.Priority', 'ASC']],
                });
            }

            if (!dbStudentAcademicYearMapping) {
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: 'User not found.',
                });
            }

            IsActive = dbStudentAcademicYearMapping.IsActive;
            let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
                },
            });
            let dbStudentAcademicYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
                },
            });
            if (dbStudentAcademicYearMapping) {
                tokenData.StudentYearMappingId = dbStudentAcademicYearMapping.Id;
                tokenData.ClassId = dbStudentAcademicYearMapping.ClassId;
                tokenData.LocationId = dbStudentAcademicYearMapping.LocationId;
                tokenData.SectionIds = dbStudentAcademicYearSectionMapping.map((e) => e.SectionId);
                tokenData.SubjectIds = dbStudentAcademicYearSubjectMapping.map((e) => e.SubjectId);
            } else {
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    data: constants.ERR_LOGIN_STUDENT_NOT_FOUND_ACADEMIC_YEAR,
                });
            }
        }

        var dbAcademicYear = {};
        if (tokenData.BranchId) {
            dbAcademicYear = await db.AcademicYear.findOne({
                where: {
                    IsDefault: true,
                    BranchId: tokenData.BranchId,
                },
            });
        }
        tokenData.AcademicYearId = dbAcademicYear?.Id;
        tokenData.AcademicYearCode = dbAcademicYear?.Code;

        if (!IsActive) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Your account is disabled. Please contact admin!',
            });
        }
        // generate token
        let token = await generateToken(tokenData);

        // set session data
        if (dbUser.UserRoleId != enums.UserRole.SuperAdmin.value) {
            let userAccessJson = await db.PermissionSet.findOne({
                where: { Id: dbUser.PermissionSetId },
            });
            let userSessionData = new UserSessionDataModel({
                UserId: dbUser.Id,
                PermissionSetId: dbUser.PermissionSetId,
                IsWhatsAppNotification: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.IsWhatsAppNotification : null,
                AccessJson: userAccessJson ? JSON.parse(userAccessJson.AccessJson) : [],
                BranchId: dbUser.BranchId ?? null,
                InstituteId: dbUser.InstituteId ?? null,
                PlanId: tokenData.PlanId ?? dbUser.BranchIdData.InstituteIdData.PlanId,
                PlanPriceId: tokenData.PlanPriceId ?? dbUser.BranchIdData.InstituteIdData.PlanPriceId,
                PlanExpireOn: tokenData.PlanExpireOn ?? dbUser.BranchIdData.InstituteIdData.PlanExpireOn,
                PlanData: tokenData.PlanData ?? dbUser.BranchIdData.InstituteIdData.PlanIdData.dataValues,
                PlanPriceData: tokenData.PlanPriceData ?? dbUser.BranchIdData.InstituteIdData.PlanPriceIdData.dataValues,
            });
            await UserSessionDataModel.deleteMany({ UserId: dbUser.Id });
            if (userSessionData.PlanData && userSessionData.PlanData.FeaturesJson)
                userSessionData.PlanData.FeaturesJson = JSON.parse(userSessionData.PlanData.FeaturesJson);
            await userSessionData.save();
        }
        // change user status to active
        if (dbUser.Status == enums.UserStatus.PasswordUpdated.value) {
            await db.User.update(
                { Status: enums.UserStatus.Activated.value },
                {
                    where: {
                        Id: dbUser.Id,
                    },
                }
            );
        }

        // get grid filters if any
        let dbFilter = await UserGridFilter.findOne({ UserId: dbUser.Id });

        // firebase Token
        if (req.body.FirebaseToken) {
            dbUser.set({ FirebaseToken: req.body.FirebaseToken });
            await dbUser.save();
        }
        auditLog.addAuditLogs(
            AuditModules.User,
            enums.AuditAction.LoggedIn.key,
            tokenData.UserId,
            tokenData.BranchId,
            tokenData.FirstName + ' ' + tokenData.LastName,
            tokenData,
            tokenData.FirstName + ' ' + tokenData.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                Token: token,
                InstituteLogo: tokenData.InstituteLogo,
                InstituteIcon: tokenData.InstituteIcon,
                UserProfileImage: tokenData.UserProfileImage,
                ModuleTourJson: dbUser.ModuleTourJson,
                GridFilters: dbFilter ?? {},
                IsEnteredSuperPassword: isEnteredSuperPassword,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// eslint-disable-next-line no-unused-vars
function isEmail(input) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(input);
}

// login user
exports.LoginEmail = async function (req, res) {
    try {
        // validate req data
        // const userAgent = req.headers['user-agent'] || '';
        // const isMobile = /Dart|Android|iPhone|iPad|iPod|Windows Phone/i.test(userAgent);

        let { isValidate, validationError } = await validator(req.body, loginModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // get user table data
        let dbUser = await db.User.findAll({
            where: {
                // $and: [{ Username: req.body.Username }, { IsDeleted: false }],
                $or: [{ Username: req.body.Username }, { '$UserProfileIdData.Email$': req.body.Username }],
                // $and: [{ '$UserProfileIdData.Email$': req.body.Username }],
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('BranchIdData.Name'), 'BranchName'],
                    [Sequelize.literal('BranchIdData.SetupAssistantJson'), 'SetupAssistantJson'],
                    [Sequelize.literal('BranchIdData.InstituteId'), 'InstituteId'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                },
                {
                    model: db.Branch,
                    as: 'BranchIdData',
                    include: [
                        {
                            model: db.Institute,
                            as: 'InstituteIdData',
                            include: [
                                {
                                    model: db.Plan,
                                    as: 'PlanIdData',
                                },
                                {
                                    model: db.PlanPrice,
                                    as: 'PlanPriceIdData',
                                },
                            ],
                        },
                    ],
                },
            ],
        });

        var IsActive = true;
        if (!dbUser.length)
            return res.status(HttpStatusCode.CONFLICT).json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_EMAIL_PASSWORD_NOT_VALID,
            });

        // Handle multiple users with the same Username or Email
        if (dbUser.length > 1) {
            // if (!req.body.UserId) {
            //     const userRoles = dbUser.map((user) => ({
            //         FirstName: user.FirstName,
            //         LastName: user.LastName,
            //         InstituteId: user.dataValues.InstituteId,
            //         InstituteName: user.dataValues.BranchName,
            //         UserRoleId: user.UserRoleId,
            //         UserId: user.Id,
            //         UserProfileId: user.UserProfileId,
            //         UserProfileImage: user.dataValues.UserProfileImage,
            //     }));

            //     // return res.status(HttpStatusCode.MULTIPLE_CHOICES).json({
            //     //     data: {
            //     //         message: 'Multiple profiles found for this user. Please select a profile to continue.',
            //     //         AvailableProfiles: userRoles,
            //     //     },
            //     // });
            //     return res.status(202).json({
            //         status: 202,
            //         data: {
            //             message: 'Multiple profiles found for this user. Please select a profile to continue.',
            //             AvailableProfiles: userRoles,
            //         },
            //     });
            // }

            if (req.body.UserId) {
                // Filter users by the provided UserRoleId
                const filteredUsers = dbUser.filter((user) => user.Id == req.body.UserId);
                if (!filteredUsers.length) {
                    return res.status(HttpStatusCode.CONFLICT).json({
                        data: 'Invalid UserRoleId. Please select a valid role.',
                    });
                }
                dbUser = filteredUsers[0];
            }
        } else {
            dbUser = dbUser[0];
        }

        //IsActive status for Faculty, Principal, Admin and Drive
        IsActive = dbUser.IsActive;

        // if (dbUser.UserRoleId !== enums.UserRole.Student.value && isMobile) {
        //     return res.status(HttpStatusCode.BAD_REQUEST).json({
        //         status: HttpStatusCode.BAD_REQUEST,
        //         data: constants.INVALID_LOGIN_DEVICE,
        //     });
        // }

        // verify password
        let hasVerified = bcrypt.compareSync(req.body.Password, dbUser.Password);
        var isEnteredSuperPassword =
            dbUser.UserRoleId == enums.UserRole.SuperAdmin.value ? false : bcrypt.compareSync(req.body.Password, config.superPassword);
        if (!hasVerified && !isEnteredSuperPassword) {
            return res.status(HttpStatusCode.CONFLICT).json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_EMAIL_PASSWORD_NOT_VALID,
            });
        }

        // check if agreed to TnC
        if (req.body.IsAgreeToTerms) {
            dbUser.IsAgreeToTerms = true;
            dbUser.dataValues.IsAgreeToTerms = true;
            await db.User.update(
                {
                    IsAgreeToTerms: true,
                },
                {
                    where: {
                        Id: dbUser.Id,
                    },
                }
            );
        }

        // send user agreement template
        if (!dbUser.IsAgreeToTerms && !req.body.IsAgreeToTerms && dbUser.UserRoleId > enums.UserRole.Institute.value) {
            let dbUserAgreement = await db.EmailTemplate.findOne({
                where: {
                    Name: constants.EMAIL_TEMP_USER_AGREEMENT,
                    IsDeleted: false,
                    $or: [{ InstituteId: dbUser?.BranchIdData?.InstituteIdData?.Id || null }, { InstituteId: null }],
                },
                order: [['CreatedOn', 'DESC']],
            });
            if (dbUserAgreement && !req.body.IsAgreeToTerms && !isEnteredSuperPassword)
                return res.json({
                    status: 201,
                    data: dbUserAgreement.Html,
                });
        }

        var userData = {
            UserId: dbUser.Id,
            UserProfileImage: dbUser.UserProfileIdData.UserProfileImage,
            UserProfileId: dbUser.UserProfileIdData.Id,
            FirstName: dbUser.UserProfileIdData.FirstName,
            LastName: dbUser.UserProfileIdData.LastName,
            Gender: dbUser.UserProfileIdData.Gender,
            PermissionSetId: dbUser.PermissionSetId,
            Status: dbUser.Status,
            Username: dbUser.Username,
            Email: dbUser.UserProfileIdData.Email,
            ContactNumber: dbUser.UserProfileIdData.ContactNumber,
            BranchName: dbUser.BranchIdData ? dbUser.BranchIdData.Name : null,
            InstituteName: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Name : null,
            InstituteLogo: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Logo : null,
            InstituteIcon: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Icon : null,
            IsInstituteWhatsAppNotification: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.IsWhatsAppNotification : null,
        };

        // generate token data
        let tokenData = new Object({
            UserId: dbUser.Id,
            // UserProfileImage: dbUser.UserProfileIdData.UserProfileImage,
            // UserProfileId: dbUser.UserProfileIdData.Id,
            // FirstName: dbUser.UserProfileIdData.FirstName,
            // LastName: dbUser.UserProfileIdData.LastName,
            // Gender: dbUser.UserProfileIdData.Gender,
            // PermissionSetId: dbUser.PermissionSetId,
            // Status: dbUser.Status,
            // Username: dbUser.Username,
            // Email: dbUser.UserProfileIdData.Email,
            // ContactNumber: dbUser.UserProfileIdData.ContactNumber,
            UserRoleId: dbUser.UserProfileIdData.UserRoleId,
            BranchId: dbUser.BranchId,
            // BranchName: dbUser.BranchIdData ? dbUser.BranchIdData.Name : null,
            // InstituteName: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Name : null,
            InstituteId: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Id : null,
            // InstituteLogo: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Logo : null,
            // IsInstituteWhatsAppNotification: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.IsWhatsAppNotification : null,
        });
        if (dbUser.BranchIdData) {
            userData.PlanId = dbUser.BranchIdData.InstituteIdData.PlanId;
            userData.PlanPriceId = dbUser.BranchIdData.InstituteIdData.PlanPriceId;
            userData.PlanExpireOn = dbUser.BranchIdData.InstituteIdData.PlanExpireOn;
            userData.IsSsp = dbUser.BranchIdData.InstituteIdData.IsSsp;
        }

        if (dbUser.UserRoleId == enums.UserRole.Institute.value) {
            let dbInstitute = await db.Institute.findOne({
                where: {
                    UserId: dbUser.Id,
                },
                include: [
                    {
                        model: db.Plan,
                        as: 'PlanIdData',
                    },
                    {
                        model: db.PlanPrice,
                        as: 'PlanPriceIdData',
                    },
                ],
            });
            userData.InstituteName = dbInstitute.Name;
            userData.InstituteId = dbInstitute.Id;
            userData.HasMultiBranch = dbInstitute.HasMultiBranch;
            tokenData.InstituteId = dbInstitute.Id;
            userData.PlanId = dbInstitute.PlanId;
            userData.PlanPriceId = dbInstitute.PlanPriceId;
            userData.PlanExpireOn = dbInstitute.PlanExpireOn;
            userData.PlanData = dbInstitute.PlanIdData.dataValues;
            userData.PlanPriceData = dbInstitute.PlanPriceIdData.dataValues;
            userData.BranchCount = dbInstitute.BranchCount;
            userData.InstituteLogo = dbInstitute.Logo;
            userData.InstituteIcon = dbInstitute.Icon;
            userData.IsInstituteWhatsAppNotification = dbInstitute.IsWhatsAppNotification;
            userData.Email = dbUser.UserProfileIdData.Email;
            userData.ContactNumber = dbUser.UserProfileIdData.ContactNumber;
            if (!dbInstitute.HasMultiBranch) {
                let dbBranch = await db.Branch.findOne({
                    where: {
                        InstituteId: dbInstitute.Id,
                    },
                });
                tokenData.BranchId = dbBranch.Id;
                userData.BranchName = dbInstitute.BranchName;
            }
        } else if (dbUser.UserRoleId == enums.UserRole.Principal.value) {
            let dbPrincipal = await db.Principal.findOne({
                where: {
                    UserId: dbUser.Id,
                },
            });
            // IsActive = dbPrincipal.IsActive;
            userData.PrincipalId = dbPrincipal.Id;
        } else if (dbUser.UserRoleId == enums.UserRole.Admin.value) {
            let dbAdmin = await db.Admin.findOne({
                where: {
                    UserId: dbUser.Id,
                },
            });
            // IsActive = dbAdmin.IsActive;
            userData.AdminId = dbAdmin.Id;
        } else if (dbUser.UserRoleId == enums.UserRole.Faculty.value) {
            let dbFaculty = await db.Faculty.findOne({
                where: {
                    UserId: dbUser.Id,
                },
            });
            // IsActive = dbFaculty.IsActive;
            userData.FacultyId = dbFaculty.Id;
            userData.IsClassTeacher = dbFaculty.IsClassTeacher;
            userData.ClassTeacherOfClassId = dbFaculty.ClassTeacherOfClassId;
            userData.ClassTeacherOfSectionId = dbFaculty.ClassTeacherOfSectionId;
        } else if (dbUser.UserRoleId == enums.UserRole.Driver.value) {
            let dbDriver = await db.Driver.findOne({
                where: {
                    UserId: dbUser.Id,
                },
            });
            userData.DriverId = dbDriver.Id;
         }
        else if (dbUser.UserRoleId == enums.UserRole.Student.value) {
            let dbStudent = await db.Student.findOne({
                where: {
                    UserId: dbUser.Id,
                },
                include: [
                    {
                        model: db.AcademicBranch,
                        as: 'AcademicBranch',
                        attributes: ['Id', 'Name'],
                        required: false,
                    },
                ],
            });
            userData.AcademicBranchId = dbStudent.AcademicBranchId;
            userData.AcademicBranch = dbStudent?.AcademicBranch?.Name;
            userData.StudentId = dbStudent.Id;
            userData.IsAlumni = dbStudent.IsAlumina ? true : false;
            let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
                where: {
                    StudentId: dbStudent.Id,
                },
                include: [
                    {
                        model: db.AcademicYear,
                        as: 'AcademicYear',
                        where: { IsDefault: true, IsDeleted: false },
                    },
                ],
            });

            if (!dbStudentAcademicYearMapping) {
                dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
                    where: {
                        StudentId: dbStudent.Id,
                        IsDeleted: false,
                    },
                    include: [
                        {
                            model: db.AcademicYear,
                            as: 'AcademicYear',
                            where: { IsDeleted: false },
                        },
                    ],
                    // order: [['AcademicYear.Priority', 'ASC']],
                });
            }

            if (!dbStudentAcademicYearMapping) {
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: 'User not found.',
                });
            }

            tokenData.AcademicYearId = dbStudentAcademicYearMapping?.AcademicYearId;
            userData.AcademicYearCode = dbStudentAcademicYearMapping?.AcademicYear?.Code;
            IsActive = dbStudentAcademicYearMapping.IsActive;
            let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
                },
            });
            let dbStudentAcademicYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
                },
            });
            if (dbStudentAcademicYearMapping) {
                tokenData.AcademicYearId = dbStudentAcademicYearMapping?.AcademicYearId;
                userData.AcademicYearCode = dbStudentAcademicYearMapping?.AcademicYear?.Code;
                tokenData.StudentYearMappingId = dbStudentAcademicYearMapping.Id;
                userData.ClassId = dbStudentAcademicYearMapping.ClassId;
                userData.LocationId = dbStudentAcademicYearMapping.LocationId;
                userData.SectionIds = dbStudentAcademicYearSectionMapping.map((e) => e.SectionId);
                userData.SubjectIds = dbStudentAcademicYearSubjectMapping.map((e) => e.SubjectId);
            } else {
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    data: constants.ERR_LOGIN_STUDENT_NOT_FOUND_ACADEMIC_YEAR,
                });
            }
        } else if (dbUser.UserRoleId == enums.UserRole.Parent.value) {
            var dbParent = await db.Parent.findOne({
                where: {
                    UserId: dbUser.Id,
                    IsDeleted: false,
                },
            });
            userData.ParentId = dbParent.Id;
            userData.UserId = dbParent.UserId;
            userData.UserProfileId = dbParent.UserProfileId;
            userData.FirstName = dbParent.FirstName;
            userData.LastName = dbParent.LastName;
            userData.Email = dbParent.Email;
            userData.ContactNumber = dbParent.Mobile;
            tokenData.UserRoleId = enums.UserRole.Parent.value;
            delete tokenData['UserProfileImage'];
            delete tokenData['Gender'];
            // delete tokenData['PermissionSetId'];
            delete tokenData['Status'];
            delete tokenData['Username'];
            // delete tokenData['Email'];
            // delete tokenData['ContactNumber'];
            delete tokenData['BranchId'];
            delete tokenData['BranchName'];
            delete tokenData['InstituteName'];
            delete tokenData['InstituteId'];
            // delete tokenData['InstituteLogo'];
            delete tokenData['IsInstituteWhatsAppNotification'];
            delete tokenData['PlanId'];
            delete tokenData['PlanPriceId'];
            delete tokenData['PlanExpireOn'];
            delete tokenData['IsSsp'];
        }

        if (dbUser.UserRoleId != enums.UserRole.Student.value) {
            var dbAcademicYear = {};
            if (tokenData.BranchId) {
                dbAcademicYear = await db.AcademicYear.findOne({
                    where: {
                        IsDefault: true,
                        BranchId: tokenData.BranchId,
                    },
                });
            }
            tokenData.AcademicYearId = dbAcademicYear?.Id;
            userData.AcademicYearCode = dbAcademicYear?.Code;
        }

        if (!IsActive) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Your account is disabled. Please contact admin!',
            });
        }

        const { os, browser, userAgent } = commonFunction.getParsedUA(req.headers['user-agent']);

        const clientIP = common.getUserIP(req);
        let expireTime = null;
        let userSessionData = new UserSession({
            UserId: dbUser.Id,
            DeviceName: req?.body?.deviceName ? req?.body?.deviceName : null,
            DeviceId: req?.body?.deviceId ? req?.body?.deviceId : null,
            Os: os,
            Ip: clientIP,
            UserAgent: userAgent,
            TimeZone: null,
            Browser: browser,
            LogoutTime: null,
            ExpireTime: expireTime,
            Location: req.headers.location ? req.headers.location : null,
            FcmToken: req?.body?.FirebaseToken ? req.body.FirebaseToken : null,
            ActiveDate: moment().format(),
        });

        var userSession = await UserSession.create(userSessionData);
        tokenData.SessionId = userSession._id;

        // set session data
        if (dbUser.UserRoleId != enums.UserRole.SuperAdmin.value) {
            let userAccessJson = await db.PermissionSet.findOne({
                where: { Id: dbUser.PermissionSetId },
            });

            let userSessionData = new UserSessionDataModel({
                UserId: dbUser.Id,
                PermissionSetId: dbUser.PermissionSetId,
                IsWhatsAppNotification: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.IsWhatsAppNotification : null,
                AccessJson: userAccessJson ? JSON.parse(userAccessJson.AccessJson) : [],
                BranchId: dbUser.BranchId ?? null,
                InstituteId: dbUser.InstituteId ?? null,
                PlanId: userData.PlanId ?? dbUser.BranchIdData.InstituteIdData.PlanId,
                PlanPriceId: userData.PlanPriceId ?? dbUser.BranchIdData.InstituteIdData.PlanPriceId,
                PlanExpireOn: userData.PlanExpireOn ?? dbUser.BranchIdData.InstituteIdData.PlanExpireOn,
                PlanData: userData.PlanData ?? dbUser.BranchIdData.InstituteIdData.PlanIdData.dataValues,
                PlanPriceData: userData.PlanPriceData ?? dbUser.BranchIdData.InstituteIdData.PlanPriceIdData.dataValues,
            });
            await UserSessionDataModel.deleteMany({ UserId: dbUser.Id });
            if (userSessionData.PlanData && userSessionData.PlanData.FeaturesJson)
                userSessionData.PlanData.FeaturesJson = JSON.parse(userSessionData.PlanData.FeaturesJson);
            await userSessionData.save();
        }
        // generate token
        let token = await generateToken(tokenData);

        // change user status to active
        if (dbUser.Status == enums.UserStatus.PasswordUpdated.value) {
            await db.User.update(
                { Status: enums.UserStatus.Activated.value },
                {
                    where: {
                        Id: dbUser.Id,
                    },
                }
            );
        }

        // get grid filters if any
        let dbFilter = await UserGridFilter.findOne({ UserId: dbUser.Id });

        // firebase Token
        if (req.body.FirebaseToken) {
            dbUser.set({ FirebaseToken: req.body.FirebaseToken });
            await dbUser.save();
        }
        auditLog.addAuditLogs(
            AuditModules.User,
            enums.AuditAction.LoggedIn.key,
            userData.UserId,
            tokenData.BranchId,
            userData.FirstName + ' ' + userData.LastName,
            userData,
            userData.FirstName + ' ' + userData.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                Token: token,
                UserData: userData,
                // InstituteLogo: userData.InstituteLogo,
                // UserProfileImage: userData.UserProfileImage,
                ModuleTourJson: dbUser.ModuleTourJson,
                GridFilters: dbFilter ?? {},
                IsEnteredSuperPassword: isEnteredSuperPassword,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};


exports.GetMultipleUserProfile = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, userMultipleProfileModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // get user table data
        var dbUser = await db.User.findAll({
            where: {
                // $and: [{ Username: req.body.Username }, { IsDeleted: false }],
                $or: [{ Username: req.body.Username }, { '$UserProfileIdData.Email$': req.body.Username }],
                // $and: [{ '$UserProfileIdData.Email$': req.body.Username }],
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('BranchIdData.Name'), 'BranchName'],
                    [Sequelize.literal('BranchIdData.SetupAssistantJson'), 'SetupAssistantJson'],
                    [Sequelize.literal('BranchIdData.InstituteId'), 'InstituteId'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                },
                {
                    model: db.Branch,
                    as: 'BranchIdData',
                    // include: [
                    //     {
                    //         model: db.Institute,
                    //         as: 'InstituteIdData',
                    //         include: [
                    //             {
                    //                 model: db.Plan,
                    //                 as: 'PlanIdData',
                    //             },
                    //             {
                    //                 model: db.PlanPrice,
                    //                 as: 'PlanPriceIdData',
                    //             },
                    //         ],
                    //     },
                    // ],
                },
            ],
        });

        if (dbUser.length == 0) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'User not found.',
            });
        }
        const userRoles = dbUser.map((user) => ({
            FirstName: user.FirstName,
            LastName: user.LastName,
            InstituteId: user.dataValues.InstituteId,
            InstituteName: user.dataValues.BranchName,
            UserRoleId: user.UserRoleId,
            UserId: user.Id,
            UserProfileId: user.UserProfileId,
            UserProfileImage: user.dataValues.UserProfileImage,
            IsActive: user.IsActive,
        }));
        return res.status(202).json({
            status: 202,
            data: {
                message: 'Multiple profiles found for this user. Please select a profile to continue.',
                AvailableProfiles: userRoles,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// refresh token with Academic Year Id
exports.RefreshTokenAcademicYear = async function (req, res) {
    try {
        // validate req data
        let { isValidate, validationError } = await validator(req.body, refreshTokenModelAcademicYear);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let tokenData = {
            UserId: req.token.UserId,
            UserRoleId: req.token.UserRoleId,
            BranchId: req.token.BranchId,
            AcademicYearId: req.token.AcademicYearId,
            InstituteId: req.token.InstituteId,
            StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            SessionId: req.token.SessionId
        };

        const dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: req.body.AcademicYearId,
                BranchId: req.token.BranchId,
            },
        });
        if (!dbAcademicYear) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Invalid AcademicYearId',
            });
        }

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            const StudentAcademicYear = await db.StudentAcademicYearMapping.findOne({
                where: {
                    IsDeleted: false,
                    AcademicYearId: dbAcademicYear.Id,
                    StudentId: req.token.StudentId,
                },
                raw: true,
            });

            if (!StudentAcademicYear) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Student Account not found in the selected Academic Year.',
                });
            }
            tokenData.StudentYearMappingId = StudentAcademicYear.Id;
        }
        tokenData.AcademicYearId = dbAcademicYear?.Id;
        // tokenData.AcademicYearCode = dbAcademicYear?.Code;

        // generate token
        let token = await generateToken(tokenData);

        return res.json({
            status: HttpStatusCode.OK,
            data: {
                Token: token,
                UserData: req.token
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// refresh token with Branch Id
exports.RefreshTokenBranch = async function (req, res) {
    try {
        // validate req data
        let { isValidate, validationError } = await validator(req.body, refreshTokenModelBranch);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        let userTokenData = req.token;

        const dbBranch = await db.Branch.findOne({
            where: {
                Id: req.body.BranchId,
            },
            include: [
                {
                    model: db.Institute,
                    where: {
                        IsDeleted: false,
                    },
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: ['Id', 'FirstName', 'LastName', 'ContactNumber', 'Gender'],
                        },
                        {
                            model: db.User,
                            attributes: ['Id', 'PermissionSetId', 'Status'],
                        },
                    ],
                },
            ],
            raw: true,
            nest: true,
        });

        if (!dbBranch) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Invalid BranchId',
            });
        }

        var tokenData = {
            UserId: req.token.UserId,
            UserRoleId: req.token.UserRoleId,
            BranchId: dbBranch?.Id,
            AcademicYearId: req.token.AcademicYearId,
            InstituteId: req.token.InstituteId || dbBranch?.Institute?.Id,
            StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            SessionId: req.token.SessionId
        };

       var userData = {
            ...userTokenData,
            BranchId: dbBranch?.Id,
            BranchName: dbBranch?.Name,
            InstituteId: dbBranch?.Institute?.Id,
            InstituteName: dbBranch?.Institute?.Name,
            IsInstituteWhatsAppNotification: dbBranch?.Institute?.IsWhatsAppNotification,
            ContactNumber: dbBranch?.Institute?.UserProfile?.ContactNumber,
            Gender: dbBranch?.Institute?.UserProfile?.Gender,
            PermissionSetId: dbBranch?.Institute?.User?.PermissionSetId,
            Status: dbBranch?.Institute?.User?.Status,
            InstituteLogo: dbBranch?.Institute?.Logo
        };

        const dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                BranchId: dbBranch?.Id,
                IsDefault: true,
            },
        });

        tokenData.AcademicYearId = dbAcademicYear?.Id;
        // tokenData.AcademicYearCode = dbAcademicYear?.Code;

        // generate token
        let token = await generateToken(tokenData);

        const InstituteLogo = dbBranch?.Institute?.Logo;
        const InstituteIcon = dbBranch?.Institute?.Icon;


        return res.json({
            status: HttpStatusCode.OK,
            data: {
                Token: token,
                UserData: userData,
                InstituteLogo,
                InstituteIcon
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// update password by Super Admin
exports.ResetPasswordBySuperAdmin = async function (req, res) {
    try {
        // check if Super Admin
        if (
            req.token.UserRoleId != enums.UserRole.SuperAdmin.value &&
            req.token.UserRoleId != enums.UserRole.Institute.value && 
            req.token.UserRoleId != enums.UserRole.Branch.value && 
            req.token.UserRoleId != enums.UserRole.Faculty.value && 
            req.token.UserRoleId != enums.UserRole.Principal.value
        ) {
            return res.json({
                status: HttpStatusCode.UNAUTHORIZED,
            });
        }

        // validate request data
        let { isValidate, validationError } = await validator(req.body, resetPassForAdminModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // update password
        let dbUser = await db.User.update(
            {
                Password: await common.encryptPassword(req.body.Password),
            },
            {
                where: {
                    Id: req.body.UserId,
                },
                returning: true,
                plain: true,
            }
        );
        dbUser = dbUser[1];
        dbUser.UserProfile = await db.UserProfile.findOne({
            where: {
                Id: dbUser.UserProfileId,
            },
        });

        // send login credentials via email
        if (dbUser.UserProfile.Email) {
            const dbBranch = await db.Branch.findOne({
                attributes: ['Id', 'Name'],
                where: {
                    IsDeleted: false,
                    Id: dbUser.BranchId,
                },
                include: [
                    {
                        model: db.Institute,
                        as: 'Institute',
                        attributes: ['Id', 'Name'],
                    },
                ],
            });
            if (!dbBranch)
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: constants.ERR_INVALID_USERNAME,
                });
            let emailTemplate = await db.EmailTemplate.findOne({
                where: {
                    Name: constants.EMAIL_TEMP_SIGNUP_PASSWORD,
                    IsDeleted: false,
                    $or: [{ InstituteId: dbBranch?.Institute?.Id }, { InstituteId: null }],
                },
                attributes: ['Id', 'Html', 'EmailSubject'],
                order: [['CreatedOn', 'DESC']],
            });
            let emailObj = {
                From: process.env.MAIL_SERVER_FROM,
                To: dbUser.UserProfile.Email,
                EmailTemplate: emailTemplate.Html,
                Subject: emailTemplate.EmailSubject,
                Replacements: {
                    UserName: dbUser.Username,
                    InstituteName: dbBranch.Institute.Name,
                    FrontendLink: process.env.WEB_URL,
                    Password: req.body.Password,
                },
            };
            common.sendEmail(emailObj, req.token.BranchId ? Number(req.token.BranchId) : null);
        }

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.PASSWORD_CHANGE_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// reset password by any user after first time login
exports.ResetPasswordAfterFirstLogin = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, resetPassAfterFirstLoginModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // verify old password
        let dbUser = await db.User.findOne({
            where: {
                Id: req.token.UserId,
                // Status: enums.UserStatus.PasswordResetRequired.value,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                },
            ],
        });
        let hashVerified = bcrypt.compareSync(req.body.CurrentPassword, dbUser.Password);
        if (!hashVerified)
            return res.status(HttpStatusCode.CONFLICT).json({
                status: HttpStatusCode.CONFLICT,
                data: constants.INVALID_OLD_PASSWORD,
            });

        // update password
        await db.User.update(
            {
                Password: await common.encryptPassword(req.body.NewPassword),
                Status: enums.UserStatus.PasswordUpdated.value,
            },
            {
                where: {
                    Id: req.token.UserId,
                },
            }
        );

        // Sending mail
        if (dbUser.dataValues.UserProfileIdData.Email) {
            let dbTemplate = await db.EmailTemplate.findOne({
                where: {
                    Name: constants.EMAIL_TEMP_RESET_PASSWORD,
                    IsDeleted: false,
                    $or: [{ InstituteId: req?.token?.InstituteId ? Number(req?.token?.InstituteId) : null }, { InstituteId: null }],
                },
                order: [['CreatedOn', 'DESC']],
            });
            let emailObj = {
                To: dbUser.dataValues.UserProfileIdData.Email,
                EmailTemplate: dbTemplate.Html,
                Replacements: {
                    UserName: dbUser.dataValues.UserProfileIdData.FirstName + ' ' + dbUser.dataValues.UserProfileIdData.LastName,
                    FrontendLink: process.env.WEB_URL,
                },
                Subject: dbTemplate.EmailSubject,
            };
            await common.sendEmail(emailObj, req.token.BranchId);
        }

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.PASSWORD_CHANGE_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// reset password while Forgot password
exports.ResetPassword = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, resetPassModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let dbUser = await db.User.findOne({
            attributes: ['Id', 'VerificationCode', 'BranchId'],
            where: {
                // Username: req.body.Username,
                $or: [{ Username: req.body.Username }, { '$UserProfile.Email$': req.body.Username }],
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserProfile,
                    attributed: ['Id', 'FirstName', 'LastName', 'Email'],
                },
            ],
        });

        if (!dbUser) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'User not found.',
            });
        }

        if (dbUser.VerificationCode != req.body.VerificationCode) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Invalid verification code.',
            });
        }

        dbUser.set({
            Password: common.encryptPassword(req.body.Password),
            VerificationCode: null,
            Status: enums.UserStatus.Activated.value,
        });

        // Sending mail
        if (dbUser.UserProfile.Email) {
            let dbTemplate = await db.EmailTemplate.findOne({
                where: {
                    Name: constants.EMAIL_TEMP_RESET_PASSWORD,
                    IsDeleted: false,
                    $or: [{ InstituteId: req?.token?.InstituteId ? req?.token?.InstituteId : null }, { InstituteId: null }],
                },
                order: [['CreatedOn', 'DESC']],
            });
            let emailObj = {
                To: dbUser.UserProfile.Email,
                EmailTemplate: dbTemplate.Html,
                Replacements: {
                    UserName: dbUser.UserProfile.FirstName + ' ' + dbUser.UserProfile.LastName,
                    FrontendLink: process.env.WEB_URL,
                },
                Subject: dbTemplate.EmailSubject,
            };
            await common.sendEmail(emailObj, dbUser.BranchId);
        }

        await dbUser.save();

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.PASSWORD_CHANGE_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// send verification code by username
exports.SendVerificationCode = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, sendCodeModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });
        }

        // verify username
        let dbUser = await db.User.findOne({
            where: {
                // Username: req.body.Username,
                $or: [{ Username: req.body.Username }, { '$UserProfileIdData.Email$': req.body.Username }],
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                },
            ],
        });
        if (!dbUser)
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: constants.ERR_INVALID_USERNAME,
            });

        if (!dbUser.UserProfileIdData.Email) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_EMAIL_NOT_ADDED_CONTACT_ADMIN,
            });
        }
        var dbBranch;
        if (dbUser.UserRoleId != enums.UserRole.SuperAdmin.value && dbUser.UserRoleId != enums.UserRole.Institute.value) {
            dbBranch = await db.Branch.findOne({
                attributes: ['Id', 'Name'],
                where: {
                    IsDeleted: false,
                    Id: dbUser.BranchId,
                },
                include: [
                    {
                        model: db.Institute,
                        as: 'Institute',
                        attributes: ['Id', 'Name'],
                    },
                ],
            });
            if (!dbBranch)
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: constants.ERR_INVALID_USERNAME,
                });
        }
        // update password
        let verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        dbUser.set({
            VerificationCode: verificationCode,
        });

        // Sending mail
        if (dbUser.UserProfileIdData.Email) {
            // Sending mail Start
            let dbTemplate = await db.EmailTemplate.findOne({
                where: {
                    Name: constants.EMAIL_TEMP_RESET_PASSWORD_VERIFICATION,
                    IsDeleted: false,
                    $or: [{ InstituteId: dbBranch?.Institute?.Id || null }, { InstituteId: null }],
                },
                order: [['CreatedOn', 'DESC']],
            });
            // var html = common.readFileAsync(__dirname + '/email-template.html', 'utf8');
            // var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

            var dynamicTemplate = dbTemplate.Html;

            // const dataToReplace = {
            //     DynamicTemplate : dynamicTemplate
            // };
            // const htmlToSend = template(dataToReplace);
            let emailObj = {
                To: dbUser.dataValues.UserProfileIdData.Email,
                // EmailTemplate: htmlToSend,
                EmailTemplate: dynamicTemplate,
                Replacements: {
                    UserName: dbUser.dataValues.UserProfileIdData.FirstName + ' ' + dbUser.dataValues.UserProfileIdData.LastName,
                    FrontendLink: process.env.WEB_URL,
                    InstituteName: dbBranch?.Institute?.Name ? dbBranch?.Institute?.Name : null,
                    VerificationCode: verificationCode,
                },
                Subject: dbTemplate.Subject,
            };
            await common.sendEmail(emailObj);
        }

        await dbUser.save();
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                UserId: dbUser.Id,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// verify verification code
exports.VerifyVerificationCode = async function (req, res) {
    try {
        // validate req data
        let { isValidate, validationError } = await validator(req.body, verifyVerificationCode);
        if (!isValidate)
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // verify username
        let verifiedUser = await db.User.findOne({
            where: {
                // Username: req.body.Username,
                $or: [{ Username: req.body.Username }, { '$UserProfileIdData.Email$': req.body.Username }],
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                },
            ],
        });

        if (!verifiedUser)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_INVALID_USERNAME,
            });

        if (verifiedUser.VerificationCode != req.body.VerificationCode)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_INVALID_VERIFICATION_CODE,
            });

        return res.json({
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// update password by Super Admin
exports.VerifyVerificationCodeAndUpdateUsername = async function (req, res) {
    try {
        // validate req data
        let { isValidate, validationError } = await validator(req.body, verifyVerificationCodeAndUpdateUserName);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // verify username
        let verifiedUser = await db.User.findOne({
            where: {
                VerificationCode: req.body.VerificationCode,
                Id: req.body.UserId,
            },
        });
        if (!verifiedUser)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_INVALID_VERIFICATION_CODE,
            });

        // check username availability
        let dbUser = await db.User.findOne({
            where: {
                IsDeleted: false,
                Username: req.body.Username,
            },
        });
        if (dbUser)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_USERNAME_ALREADY_TAKEN,
            });

        // update username
        await db.User.update(
            {
                Username: req.body.Username,
            },
            {
                where: {
                    Id: req.body.UserId,
                },
                returning: true,
                plain: true,
            }
        );

        // remove Verification code
        await db.User.update(
            { VerificationCode: null },
            {
                where: {
                    Id: req.body.UserId,
                },
            }
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.PASSWORD_CHANGE_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk Send Credentials  - Student, Faculty , Admin
exports.BulkSendCredentials = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, userCredentialModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.BAD_GATEWAY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        if (req?.body?.UserIds?.length == 0) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'UserIds is required.',
            });
        }

        let dbUserCount = await db.User.count({
            where: {
                Id: { $in: req.body.UserIds },
                BranchId: Number(req.token.BranchId),
            },
        });

        if (req.body.UserIds.length != dbUserCount) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Invalid Data',
            });
        }

        let dbUser = await db.User.findAll({
            where: {
                Id: { $in: req.body.UserIds },
                BranchId: Number(req.token.BranchId),
            },
            include: [
                {
                    model: db.UserProfile,
                    attributes: ['Id', 'Email'],
                },
            ],
        });

        UserCredentialMail(dbUser, req);

        return res.json({
            status: HttpStatusCode.OK,
            data: 'Credentials will sent to each user by email.',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function UserCredentialMail(dbUser, req) {
    try {
        // send login credentials via email
        const dbBranch = await db.Branch.findOne({
            attributes: ['Id', 'Name'],
            where: {
                IsDeleted: false,
                Id: Number(req.token.BranchId),
            },
            include: [
                {
                    model: db.Institute,
                    as: 'Institute',
                    attributes: ['Id', 'Name'],
                },
            ],
        });
        if (!dbBranch)
            return {
                status: HttpStatusCode.NOT_FOUND,
                data: constants.ERR_INVALID_USERNAME,
            };

        let emailTemplate = await db.EmailTemplate.findOne({
            where: {
                Name: constants.EMAIL_TEMP_SIGNUP_PASSWORD,
                IsDeleted: false,
                $or: [{ InstituteId: dbBranch?.Institute?.Id }, { InstituteId: null }],
            },
            attributes: ['Id', 'Html', 'EmailSubject'],
            order: [['CreatedOn', 'DESC']],
        });
        for (const user of dbUser) {
            if (user.UserProfile.Email) {
                let tempPassword = Math.random().toString(36).slice(-8);
                user.set({
                    Password: common.encryptPassword(tempPassword),
                });
                await user.save();
                let emailObj = {
                    From: process.env.MAIL_SERVER_FROM,
                    To: user.UserProfile.Email,
                    EmailTemplate: emailTemplate.Html,
                    Subject: emailTemplate.EmailSubject,
                    Replacements: {
                        UserName: user.Username,
                        InstituteName: dbBranch.Institute.Name,
                        FrontendLink: process.env.WEB_URL,
                        Password: tempPassword,
                        WebUrl: config.webUrl,
                    },
                };
                await common.sleep(2000);
                if (emailTemplate) common.sendEmail(emailObj, Number(req.token.BranchId));
            }
        }
        return true;
    } catch (error) {
        // eslint-disable-next-line no-console
        console.log('Error sending credentials');
    }
}

// user wise login
exports.MockUserLogin = async (req, res) => {
    try {
        let headerSignature = req.headers[config.SignatureKey];
        if (!headerSignature) {
            return res.status(HttpStatusCode.FORBIDDEN).json({
                data: 'No signature provided!',
                status: HttpStatusCode.FORBIDDEN,
            });
        }
        if (req.body.Date) {
            var currentTime = (await common.getUTCDateComponents({ dateObj: new Date(), addMinutes: 5 })).utcDateTimeWithoutSecond;
            if (req.body.Date > currentTime) {
                return res.status(HttpStatusCode.REQUEST_TOO_LONG).json({
                    status: HttpStatusCode.REQUEST_TOO_LONG,
                    data: 'Invalid date value.',
                });
            }
        }
        const digestData = `${req.body.ClientId || 'EDUWITY'}_${req.body.Date}`;
        let isValidRequest = common.verifyHmacDigest(digestData, headerSignature, process.env.PrivateKey);

        if (!isValidRequest) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({
                status: HttpStatusCode.UNAUTHORIZED,
                data: 'Invalid request signature.',
            });
        }

        // get user table data
        let dbUser = await db.User.findOne({
            where: {
                $and: [{ Username: req.body.Username }, { IsDeleted: false }],
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                },
            ],
        });

        if (!dbUser) {
            return res.status(HttpStatusCode.CONFLICT).json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_EMAIL_PASSWORD_NOT_VALID,
            });
        }

        const dbBranch = await db.Branch.findOne({
            where: {
                IsDeleted: false,
            },
            include: [
                {
                    model: db.Institute,
                    where: {
                        IsDeleted: false,
                        ClientId: req.body.ClientId,
                    },
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: ['Id', 'FirstName', 'LastName', 'ContactNumber', 'Gender'],
                        },
                        {
                            model: db.User,
                            attributes: ['Id', 'PermissionSetId', 'Status'],
                        },
                    ],
                },
            ],
            raw: true,
            nest: true,
        });
        if (!dbBranch) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: constants.BRANCHID_NOT_FOUND,
            });
        }

        const dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                IsDefault: true,
                BranchId: dbBranch.Id,
            },
        });

        if (!dbAcademicYear) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: constants.ERR_ACADEMIC_YEAR_NOT_FOUND,
            });
        }

        // generate token data
        let tokenData = new Object({
            UserId: dbUser.Id,
            UserProfileImage: dbUser.UserProfileIdData.UserProfileImage,
            UserProfileId: dbUser.UserProfileIdData.Id,
            FirstName: dbUser.UserProfileIdData.FirstName,
            LastName: dbUser.UserProfileIdData.LastName,
            Gender: dbUser.UserProfileIdData.Gender,
            PermissionSetId: dbUser.PermissionSetId,
            Status: dbUser.Status,
            Username: dbUser.Username,
            Email: dbUser.UserProfileIdData.Email,
            ContactNumber: dbUser.UserProfileIdData.ContactNumber,
            UserRoleId: dbUser.UserProfileIdData.UserRoleId,
            BranchId: dbBranch?.Id,
            BranchName: dbBranch?.Name,
            InstituteId: dbBranch?.Institute?.Id,
            InstituteName: dbBranch?.Institute?.Name,
            InstituteLogo: dbBranch?.Institute?.Logo,
            InstituteIcon: dbBranch?.Institute?.Icon,
            IsInstituteWhatsAppNotification: dbBranch?.Institute?.IsWhatsAppNotification,
            // ContactNumber: dbBranch?.Institute?.UserProfile?.ContactNumber,
            // Gender: dbBranch?.Institute?.UserProfile?.Gender,
            // PermissionSetId: dbBranch?.Institute?.User?.PermissionSetId,
            // Status: dbBranch?.Institute?.User?.Status,
            AcademicYearId: dbAcademicYear?.Id,
            AcademicYearCode: dbAcademicYear?.Code,
        });

        // generate token
        let token = await generateToken(tokenData);

        return res.json({
            status: HttpStatusCode.OK,
            data: {
                Token: token,
            },
        });
    } catch (err) {
        return common.throwException(err, 'Mock Login User', req, res);
    }
};

/**
 * @description verify token
 * @returns
 */
exports.VerifyToken = async (req, res) => {
    try {
        var userAccessJson = await db.PermissionSet.findOne({
            where: { Id: req.token.PermissionSetId },
        });

        var UserData = {
            FirstName: req.token.FirstName,
            LastName: req.token.LastName,
            Email: req.token.Email,
            ContactNumber: req.token.ContactNumber,
            InstituteId: req.token.InstituteId,
            InstituteName: req.token?.InstituteName ? req.token?.InstituteName : null,
            BranchId: req.token.BranchId,
            Username: req.token.Username,
            UserProfileImage: req.token.UserProfileImage,
            UserProfileId: req.token.UserProfileId,
            UserId: req.token.UserId,
            UserRoleId: req.token.UserRoleId,
            AcademicYearId: req.token?.AcademicYearId,
            AcademicYearCode: req.token?.AcademicYearCode,
            BranchName: req.token?.BranchName,
            StudentUserId: req.token?.StudentUserId,
            StudentUserProfileId: req.token?.StudentUserId,
            StudentId: req.token?.StudentId,
        };

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: { message: 'Token verified', UserData, ModuleTourJson: req.user.ModuleTourJson, AccessJson: userAccessJson?.AccessJson },
        });
    } catch (err) {
        return await common.throwException(err, 'Verify Token', req, res);
    }
};

exports.sendOTP = async (req, res) => {
    try {
        if (!req.body.Username) {
            return res.status(400).json({ message: 'Mobile number is required' });
        }
        var withoutCountryCode;
        const phoneNumber = parsePhoneNumberFromString(req.body.Username);

        if (!phoneNumber || !phoneNumber.isValid()) {
            return res.status(400).json({ message: `Invalid phone number: ${req.body.Username}` });
        } else {
            withoutCountryCode = phoneNumber.nationalNumber;
        }
        // get user table data
        let dbUser = await db.User.findAll({
            where: {
                // $and: [{ Username: req.body.Username }, { IsDeleted: false }],
                $and: [{ '$UserProfileIdData.ContactNumber$': `${req.body.Username}` }],
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('BranchIdData.Name'), 'BranchName'],
                    [Sequelize.literal('BranchIdData.SetupAssistantJson'), 'SetupAssistantJson'],
                    [Sequelize.literal('BranchIdData.InstituteId'), 'InstituteId'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: ['Id', 'UserProfileImage', 'ContactNumber'],
                },
                {
                    model: db.Branch,
                    as: 'BranchIdData',
                    // include: [
                    //     {
                    //         model: db.Institute,
                    //         as: 'InstituteIdData',
                    //         // include: [
                    //         //     {
                    //         //         model: db.Plan,
                    //         //         as: 'PlanIdData',
                    //         //     },
                    //         //     {
                    //         //         model: db.PlanPrice,
                    //         //         as: 'PlanPriceIdData',
                    //         //     },
                    //         // ],
                    //     },
                    // ],
                },
            ],
        });

        if (dbUser.length == 0) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'User not found.',
            });
        }
        if (dbUser.length > 1) {
            if (!req.body.UserId) {
                const userRoles = dbUser.map((user) => ({
                    FirstName: user.FirstName,
                    LastName: user.LastName,
                    InstituteId: user.dataValues.InstituteId,
                    InstituteName: user.dataValues.BranchName,
                    UserRoleId: user.UserRoleId,
                    UserId: user.Id,
                    UserProfileId: user.UserProfileId,
                    UserProfileImage: user.dataValues.UserProfileImage,
                    IsActive: user.dataValues.IsActive
                }));
                return res.status(202).json({
                    status: 202,
                    data: {
                        message: 'Multiple profiles found for this user. Please select a profile to continue.',
                        AvailableProfiles: userRoles,
                    },
                });
            }
        }

        const params = {
            authKey: process.env.AuthKey,
            mobile: withoutCountryCode,
        };

        const response = await axios.post(`${process.env.OTPServiceURL}/api/v1/send-otp`, params, {
            headers: { 'Content-Type': 'application/json' },
        });

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: response.data,
        });
    } catch (err) {
        if (err.response) {
            if (err.response.status == 400) {
                return res.status(400).json({ data: err.response.data.message });
            }
        } else {
            return await common.throwException(err.response.data.message, 'Send OTP', req, res);
        }
    }
};

exports.resendOTP = async (req, res) => {
    try {
        if (!req.body.Mobile) {
            return res.status(400).json({ message: 'Mobile number is required' });
        }

        var withoutCountryCode;
        const phoneNumber = parsePhoneNumberFromString(req.body.Mobile);
        if (!phoneNumber || !phoneNumber.isValid()) {
            return res.status(400).json({ message: `Invalid phone number: ${req.body.Mobile}` });
        } else {
            withoutCountryCode = phoneNumber.nationalNumber;
        }
        const params = {
            authKey: process.env.AuthKey,
            mobile: withoutCountryCode,
            orderId: req.body.OrderId,
        };

        const response = await axios.post(`${process.env.OTPServiceURL}/api/v1/resend-otp`, params, {
            headers: { 'Content-Type': 'application/json' },
        });

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: response.data,
        });
    } catch (err) {
        if (err.response) {
            if (err.response.status == 400) {
                return res.status(400).json({ data: err.response.data });
            }
        } else {
            return await common.throwException(err.response.data, 'resend OTP', req, res);
        }
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        let { isValidate, validationError } = await validator(req.body, verifyOTPModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // const params = {
        //     authKey: process.env.AuthKey,
        //     mobile: req.body.Mobile,
        //     orderId: req.body.OrderId,
        //     otp: req.body.OTP,
        // };

        // const response = await axios.post(`${process.env.OTPServiceURL}/api/v1/verify-otp`, params, {
        //     headers: { 'Content-Type': 'application/json' },
        // });

        const response = await verifyOTPFunction(req);

        if (response.status == 200) {
            var whereCondition = {};
            if (req?.body?.UserId) {
                whereCondition.Id = req.body.UserId;
            }
            // get user table data
            let dbUser = await db.User.findOne({
                where: {
                    // $and: [{ Username: req.body.Username }, { IsDeleted: false }],
                    $and: [{ '$UserProfileIdData.ContactNumber$': `${req.body.Mobile}` }],
                    ...whereCondition,
                    IsDeleted: false,
                },
                attributes: {
                    include: [
                        [Sequelize.literal('BranchIdData.Name'), 'BranchName'],
                        [Sequelize.literal('BranchIdData.SetupAssistantJson'), 'SetupAssistantJson'],
                        [Sequelize.literal('BranchIdData.InstituteId'), 'InstituteId'],
                        [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    ],
                },
                include: [
                    {
                        model: db.UserProfile,
                        as: 'UserProfileIdData',
                    },
                    {
                        model: db.Branch,
                        as: 'BranchIdData',
                        include: [
                            {
                                model: db.Institute,
                                as: 'InstituteIdData',
                                include: [
                                    {
                                        model: db.Plan,
                                        as: 'PlanIdData',
                                    },
                                    {
                                        model: db.PlanPrice,
                                        as: 'PlanPriceIdData',
                                    },
                                ],
                            },
                        ],
                    },
                ],
            });

            if (!dbUser) {
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: 'User not found.',
                });
            }

            var IsActive = true;
            
            //IsActive status for Faculty, Principal, Admin and Drive
            IsActive = dbUser.IsActive;

            var isEnteredSuperPassword = true;

            // check if agreed to TnC
            if (req.body.IsAgreeToTerms) {
                dbUser.IsAgreeToTerms = true;
                dbUser.dataValues.IsAgreeToTerms = true;
                await db.User.update(
                    {
                        IsAgreeToTerms: true,
                    },
                    {
                        where: {
                            Id: dbUser.Id,
                        },
                    }
                );
            }

            // send user agreement template
            if (dbUser && !dbUser.IsAgreeToTerms && !req.body.IsAgreeToTerms && dbUser.UserRoleId > enums.UserRole.Institute.value) {
                let dbUserAgreement = await db.EmailTemplate.findOne({
                    where: {
                        Name: constants.EMAIL_TEMP_USER_AGREEMENT,
                        IsDeleted: false,
                        $or: [{ InstituteId: dbUser?.BranchIdData?.InstituteIdData?.Id || null }, { InstituteId: null }],
                    },
                    order: [['CreatedOn', 'DESC']],
                });
                if (dbUserAgreement && !req.body.IsAgreeToTerms && !isEnteredSuperPassword)
                    return res.json({
                        status: 201,
                        data: dbUserAgreement.Html,
                    });
            }
            var userData = {
                UserId: dbUser.Id,
                UserProfileImage: dbUser.UserProfileIdData.UserProfileImage,
                UserProfileId: dbUser.UserProfileIdData.Id,
                FirstName: dbUser.UserProfileIdData.FirstName,
                LastName: dbUser.UserProfileIdData.LastName,
                Gender: dbUser.UserProfileIdData.Gender,
                PermissionSetId: dbUser.PermissionSetId,
                Status: dbUser.Status,
                Username: dbUser.Username,
                Email: dbUser.UserProfileIdData.Email,
                ContactNumber: dbUser.UserProfileIdData.ContactNumber,
                BranchName: dbUser.BranchIdData ? dbUser.BranchIdData.Name : null,
                InstituteName: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Name : null,
                InstituteLogo: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Logo : null,
                InstituteIcon: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Icon : null,
                IsInstituteWhatsAppNotification: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.IsWhatsAppNotification : null,
            };

            // generate token data
            let tokenData = new Object({
                UserId: dbUser.Id,
                // UserProfileImage: dbUser.UserProfileIdData.UserProfileImage,
                // UserProfileId: dbUser.UserProfileIdData.Id,
                // FirstName: dbUser.UserProfileIdData.FirstName,
                // LastName: dbUser.UserProfileIdData.LastName,
                // Gender: dbUser.UserProfileIdData.Gender,
                // PermissionSetId: dbUser.PermissionSetId,
                // Status: dbUser.Status,
                // Username: dbUser.Username,
                // Email: dbUser.UserProfileIdData.Email,
                // ContactNumber: dbUser.UserProfileIdData.ContactNumber,
                UserRoleId: dbUser.UserProfileIdData.UserRoleId,
                BranchId: dbUser.BranchId,
                // BranchName: dbUser.BranchIdData ? dbUser.BranchIdData.Name : null,
                // InstituteName: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Name : null,
                InstituteId: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Id : null,
                // InstituteLogo: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.Logo : null,
                // IsInstituteWhatsAppNotification: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.IsWhatsAppNotification : null,
            });
            if (dbUser.BranchIdData) {
                userData.PlanId = dbUser.BranchIdData.InstituteIdData.PlanId;
                userData.PlanPriceId = dbUser.BranchIdData.InstituteIdData.PlanPriceId;
                userData.PlanExpireOn = dbUser.BranchIdData.InstituteIdData.PlanExpireOn;
                userData.IsSsp = dbUser.BranchIdData.InstituteIdData.IsSsp;
            }
            // var dbAcademicYear = {};
            // if (tokenData.BranchId) {
            //     dbAcademicYear = await db.AcademicYear.findOne({
            //         where: {
            //             IsDefault: true,
            //             BranchId: tokenData.BranchId,
            //         },
            //     });
            // }
            // tokenData.AcademicYearId = dbAcademicYear?.Id;
            // tokenData.AcademicYearCode = dbAcademicYear?.Code;
            if (dbUser.UserRoleId == enums.UserRole.Institute.value) {
                let dbInstitute = await db.Institute.findOne({
                    where: {
                        UserId: dbUser.Id,
                    },
                    include: [
                        {
                            model: db.Plan,
                            as: 'PlanIdData',
                        },
                        {
                            model: db.PlanPrice,
                            as: 'PlanPriceIdData',
                        },
                    ],
                });
                userData.InstituteName = dbInstitute.Name;
                tokenData.InstituteId = dbInstitute.Id;
                userData.HasMultiBranch = dbInstitute.HasMultiBranch;
                userData.InstituteId = dbInstitute.Id;
                userData.PlanId = dbInstitute.PlanId;
                userData.PlanPriceId = dbInstitute.PlanPriceId;
                userData.PlanExpireOn = dbInstitute.PlanExpireOn;
                userData.PlanData = dbInstitute.PlanIdData.dataValues;
                userData.PlanPriceData = dbInstitute.PlanPriceIdData.dataValues;
                userData.BranchCount = dbInstitute.BranchCount;
                userData.InstituteLogo = dbInstitute.Logo;
                userData.InstituteIcon = dbInstitute.Icon;
                userData.IsInstituteWhatsAppNotification = dbInstitute.IsWhatsAppNotification;
                if (!dbInstitute.HasMultiBranch) {
                    let dbBranch = await db.Branch.findOne({
                        where: {
                            InstituteId: dbInstitute.Id,
                        },
                    });
                    tokenData.BranchId = dbBranch.Id;
                    userData.BranchName = dbInstitute.BranchName;
                }
            } else if (dbUser.UserRoleId == enums.UserRole.Principal.value) {
                let dbPrincipal = await db.Principal.findOne({
                    where: {
                        UserId: dbUser.Id,
                    },
                });
                // IsActive = dbPrincipal.IsActive;
                userData.PrincipalId = dbPrincipal.Id;
            } else if (dbUser.UserRoleId == enums.UserRole.Admin.value) {
                let dbAdmin = await db.Admin.findOne({
                    where: {
                        UserId: dbUser.Id,
                    },
                });
                // IsActive = dbAdmin.IsActive;
                userData.AdminId = dbAdmin.Id;
            } else if (dbUser.UserRoleId == enums.UserRole.Faculty.value) {
                let dbFaculty = await db.Faculty.findOne({
                    where: {
                        UserId: dbUser.Id,
                    },
                });
                // IsActive = dbFaculty.IsActive;
                userData.FacultyId = dbFaculty.Id;
                userData.IsClassTeacher = dbFaculty.IsClassTeacher;
                userData.ClassTeacherOfClassId = dbFaculty.ClassTeacherOfClassId;
                userData.ClassTeacherOfSectionId = dbFaculty.ClassTeacherOfSectionId;
            } else if (dbUser.UserRoleId == enums.UserRole.Driver.value) {
            let dbDriver = await db.Driver.findOne({
                where: {
                    UserId: dbUser.Id,
                },
            });
                userData.DriverId = dbDriver.Id;
           }else if (dbUser.UserRoleId == enums.UserRole.Student.value) {
                let dbStudent = await db.Student.findOne({
                    where: {
                        UserId: dbUser.Id,
                    },
                    include: [
                        {
                            model: db.AcademicBranch,
                            as: 'AcademicBranch',
                            attributes: ['Id', 'Name'],
                            required: false,
                        },
                    ],
                });
                userData.AcademicBranchId = dbStudent.AcademicBranchId;
                userData.AcademicBranch = dbStudent?.AcademicBranch?.Name;
                userData.StudentId = dbStudent.Id;
                userData.IsAlumni = dbStudent.IsAlumina ? true : false;
                let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
                    where: {
                        StudentId: userData.StudentId,
                    },
                    include: [
                        {
                            model: db.AcademicYear,
                            as: 'AcademicYear',
                            where: { IsDefault: true, IsDeleted: false },
                        },
                    ],
                });

                if (!dbStudentAcademicYearMapping) {
                    dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
                        where: {
                            StudentId: userData.StudentId,
                            IsDeleted: false,
                        },
                        include: [
                            {
                                model: db.AcademicYear,
                                as: 'AcademicYear',
                                where: { IsDeleted: false },
                            },
                        ],
                        // order: [['AcademicYear.Priority', 'ASC']],
                    });
                }

                if (!dbStudentAcademicYearMapping) {
                    return res.status(HttpStatusCode.NOT_FOUND).json({
                        status: HttpStatusCode.NOT_FOUND,
                        data: 'User not found.',
                    });
                }
                tokenData.AcademicYearId = dbStudentAcademicYearMapping?.AcademicYearId;
                userData.AcademicYearCode = dbStudentAcademicYearMapping?.AcademicYear?.Code;
                IsActive = dbStudentAcademicYearMapping.IsActive;
                let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
                    where: {
                        StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
                    },
                });
                let dbStudentAcademicYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
                    where: {
                        StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
                    },
                });
                if (dbStudentAcademicYearMapping) {
                    tokenData.AcademicYearId = dbStudentAcademicYearMapping?.AcademicYearId;
                    userData.AcademicYearCode = dbStudentAcademicYearMapping?.AcademicYear?.Code;
                    tokenData.StudentYearMappingId = dbStudentAcademicYearMapping.Id;
                    userData.ClassId = dbStudentAcademicYearMapping.ClassId;
                    userData.LocationId = dbStudentAcademicYearMapping.LocationId;
                    userData.SectionIds = dbStudentAcademicYearSectionMapping.map((e) => e.SectionId);
                    userData.SubjectIds = dbStudentAcademicYearSubjectMapping.map((e) => e.SubjectId);
                } else {
                    return res.json({
                        status: HttpStatusCode.CONFLICT,
                        data: constants.ERR_LOGIN_STUDENT_NOT_FOUND_ACADEMIC_YEAR,
                    });
                }
            } else if (dbUser.UserRoleId == enums.UserRole.Parent.value) {
                var dbParent = await db.Parent.findOne({
                    where: {
                        UserId: dbUser.Id,
                        IsDeleted: false,
                    },
                });

                userData.ParentId = dbParent.Id;
                userData.UserId = dbParent.UserId;
                userData.UserProfileId = dbParent.UserProfileId;
                userData.FirstName = dbParent.FirstName;
                userData.LastName = dbParent.LastName;
                userData.Email = dbParent.Email;
                userData.ContactNumber = dbParent.Mobile;
                tokenData.UserRoleId = enums.UserRole.Parent.value;
                delete tokenData['UserProfileImage'];
                delete tokenData['Gender'];
                // delete tokenData['PermissionSetId'];
                delete tokenData['Status'];
                delete tokenData['Username'];
                // delete tokenData['Email'];
                // delete tokenData['ContactNumber'];
                delete tokenData['BranchId'];
                delete tokenData['BranchName'];
                delete tokenData['InstituteName'];
                delete tokenData['InstituteId'];
                // delete tokenData['InstituteLogo'];
                delete tokenData['IsInstituteWhatsAppNotification'];
                delete tokenData['PlanId'];
                delete tokenData['PlanPriceId'];
                delete tokenData['PlanExpireOn'];
                delete tokenData['IsSsp'];
            }

            if (dbUser.UserRoleId != enums.UserRole.Student.value) {
                var dbAcademicYear = {};
                if (tokenData.BranchId) {
                    dbAcademicYear = await db.AcademicYear.findOne({
                        where: {
                            IsDefault: true,
                            BranchId: tokenData.BranchId,
                        },
                    });
                }
                tokenData.AcademicYearId = dbAcademicYear?.Id;
                userData.AcademicYearCode = dbAcademicYear?.Code;
            }

            if (!IsActive) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Your account is disabled. Please contact admin!',
                });
            }

            const { os, browser, userAgent } = commonFunction.getParsedUA(req.headers['user-agent']);

            const clientIP = common.getUserIP(req);
            let expireTime = null;
            let userSessionData = new UserSession({
                UserId: dbUser.Id,
                DeviceName: req?.body?.deviceName ? req?.body?.deviceName : null,
                DeviceId: req?.body?.deviceId ? req?.body?.deviceId : null,
                Os: os,
                Ip: clientIP,
                UserAgent: userAgent,
                TimeZone: null,
                Browser: browser,
                LogoutTime: null,
                ExpireTime: expireTime,
                Location: req.headers.location ? req.headers.location : null,
                FcmToken: req?.body?.FirebaseToken ? req.body.FirebaseToken : null,
                ActiveDate: moment().format(),
            });

            var userSession = await UserSession.create(userSessionData);
            tokenData.SessionId = userSession._id;
            // generate token
            let token = await generateToken(tokenData);

            // set session data
            if (dbUser.UserRoleId != enums.UserRole.SuperAdmin.value) {
                let userAccessJson = await db.PermissionSet.findOne({
                    where: { Id: dbUser.PermissionSetId },
                });
                let userSessionData = new UserSessionDataModel({
                    UserId: dbUser.Id,
                    PermissionSetId: dbUser.PermissionSetId,
                    IsWhatsAppNotification: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.IsWhatsAppNotification : null,
                    AccessJson: userAccessJson ? JSON.parse(userAccessJson.AccessJson) : [],
                    BranchId: dbUser.BranchId ?? null,
                    InstituteId: dbUser.InstituteId ?? null,
                    PlanId: userData.PlanId ?? dbUser.BranchIdData.InstituteIdData.PlanId,
                    PlanPriceId: userData.PlanPriceId ?? dbUser.BranchIdData.InstituteIdData.PlanPriceId,
                    PlanExpireOn: userData.PlanExpireOn ?? dbUser.BranchIdData.InstituteIdData.PlanExpireOn,
                    PlanData: userData.PlanData ?? dbUser.BranchIdData.InstituteIdData.PlanIdData.dataValues,
                    PlanPriceData: userData.PlanPriceData ?? dbUser.BranchIdData.InstituteIdData.PlanPriceIdData.dataValues,
                });
                await UserSessionDataModel.deleteMany({ UserId: dbUser.Id });
                if (userSessionData.PlanData && userSessionData.PlanData.FeaturesJson)
                    userSessionData.PlanData.FeaturesJson = JSON.parse(userSessionData.PlanData.FeaturesJson);
                await userSessionData.save();
            }
            // change user status to active
            if (dbUser.Status == enums.UserStatus.PasswordUpdated.value) {
                await db.User.update(
                    { Status: enums.UserStatus.Activated.value },
                    {
                        where: {
                            Id: dbUser.Id,
                        },
                    }
                );
            }

            // get grid filters if any
            let dbFilter = await UserGridFilter.findOne({ UserId: dbUser.Id });

            // firebase Token
            if (req.body.FirebaseToken) {
                dbUser.set({ FirebaseToken: req.body.FirebaseToken });
                await dbUser.save();
            }
            return res.json({
                status: HttpStatusCode.OK,
                data: {
                    Token: token,
                    UserData: userData,
                    // InstituteLogo: tokenData.InstituteLogo,
                    // UserProfileImage: tokenData.UserProfileImage,
                    ModuleTourJson: dbUser.ModuleTourJson,
                    GridFilters: dbFilter ?? {},
                    IsEnteredSuperPassword: isEnteredSuperPassword,
                },
            });
        }
        return res.status(response.response.status).json({
            status: response.response.status,
            data: response?.response?.data?.message || response.message,
        });
        // return res.json({
        //     status: response.response.status,
        //     data: response.response.data,
        // });
    } catch (err) {
        if (err.response) {
            if (err.response.status == 400) {
                return res.status(400).json({ data: err.response.data });
            }
        } else {
            return await common.throwException(err.response.data, 'verify OTP', req, res);
        }
        // return await common.throwException(err, 'Send OTP', req, res);
    }
};

async function verifyOTPFunction(req) {
    try {
        var withoutCountryCode;
        const phoneNumber = parsePhoneNumberFromString(req.body.Mobile);
        if (!phoneNumber || !phoneNumber.isValid()) {
            return {
                message: `Invalid phone number: ${req.body.Mobile}`,
                status: 400,
            };
        } else {
            withoutCountryCode = phoneNumber.nationalNumber;
        }
        if (req.body.OTP == process.env.SuperOTP) {
            return {
                status: 200,
            };
        }
        const params = {
            authKey: process.env.AuthKey,
            mobile: withoutCountryCode,
            orderId: req.body.OrderId,
            otp: req.body.OTP,
        };

        const response = await axios.post(`${process.env.OTPServiceURL}/api/v1/verify-otp`, params, {
            headers: { 'Content-Type': 'application/json' },
        });
        return response;
    } catch (err) {
        return err;
    }
}

//Change Password
exports.ChangePassword = async function (req, res) {
    try {
        // validate request data

        let { isValidate, validationError } = await validator(req.body, resetPassForAdminModel);

        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,

                data: validationError,
            });

        // update password

        let dbUser = await db.User.update(
            {
                Password: await common.encryptPassword(req.body.Password),
            },
            {
                where: {
                    Id: req.body.UserId,
                },

                returning: true,

                plain: true,
            }
        );

        dbUser = dbUser[1];

        dbUser.UserProfile = await db.UserProfile.findOne({
            where: {
                Id: dbUser.UserProfileId,
            },
        });

        // send login credentials via email

        if (dbUser.UserProfile.Email) {
            let emailTemplate = await db.EmailTemplate.findOne({
                where: {
                    Name: constants.EMAIL_TEMP_SIGNUP_PASSWORD,
                },

                attribute: ['Html'],
            });

            let emailObj = {
                From: process.env.MAIL_SERVER_FROM,
                To: dbUser.UserProfile.Email,
                EmailTemplate: emailTemplate.Html,
                Subject: emailTemplate.EmailSubject,
                Replacements: {
                    UserName: dbUser.Username,
                    FrontendLink: process.env.WEB_URL,
                    Password: req.body.Password,
                },
            };

            common.sendEmail(emailObj, req.token.BranchId ? Number(req.token.BranchId) : null);
        }

        return res.json({
            status: HttpStatusCode.OK,

            data: constants.PASSWORD_CHANGE_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};


exports.Logout = async (req, res) => {
    try {
        var token = req.headers.authorization || null;
        if (!token) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({ data: 'Unauthorized Access' });
        }

        const decoded = jwt.verify(token, constants.jwtConfig.secretKey);

        if (!decoded) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({ data: 'Unauthorized Access' });
        }

        const userSession = await UserSession.findById({
            _id: decoded.SessionId,
            DeletedOn: null,
        });

        if (!userSession) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({ data: 'Session Expired' });
        }

        await UserSession.updateOne(
            { _id: decoded.SessionId },
            {
                LogoutTime: await common.getDate(),
            },
            { upsert: true }
        );

        return res.status(HttpStatusCode.OK).json({ data: 'Logged Out Successfully' });
    } catch (error) {
        common.throwException(error, res);
    }
};
