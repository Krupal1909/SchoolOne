const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const config = require('../../config.json');
const constants = require('../../constant');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const userController = require('../user/user-controller.js');
const { Op } = require('sequelize');
const generateToken = require('../../utilities/generate-token.js');
const validator = require('../../utilities/validate-data');
// const commonFunction = require('../../utilities/common-function.js');
const UserSession = require('../../mongoModels/UserSession.js');
// const moment = require('moment');

// Get all User Profile data by user id
exports.GetUserProfile = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        let responseData = {};
        // get data from User
        responseData.UserData = await db.User.findOne({
            where: {
                Id: req.token.UserId,
            },
            attributes: {
                include: [
                    [Sequelize.col('UserProfile.NamePrefix'), 'NamePrefix'],
                    [Sequelize.col('UserProfile.FirstName'), 'FirstName'],
                    [Sequelize.col('UserProfile.LastName'), 'LastName'],
                    [Sequelize.col('UserProfile.MiddleName'), 'MiddleName'],
                    [Sequelize.col('UserProfile.Gender'), 'Gender'],
                    [Sequelize.col('UserProfile.Email'), 'Email'],
                    [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
                    [Sequelize.col('UserProfile.AddressLine1'), 'AddressLine1'],
                    [Sequelize.col('UserProfile.AddressLine2'), 'AddressLine2'],
                    [Sequelize.col('UserProfile.City'), 'City'],
                    [Sequelize.col('UserProfile.State'), 'State'],
                    [Sequelize.col('UserProfile.Country'), 'Country'],
                    [Sequelize.col('UserProfile.PinCode'), 'PinCode'],
                    [Sequelize.col('UserProfile.BirthDate'), 'BirthDate'],
                    [Sequelize.col('UserProfile.Age'), 'Age'],
                    [Sequelize.col('UserProfile.BloodGroup'), 'BloodGroup'],
                    [Sequelize.col('UserProfile.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.col('UserProfile.About'), 'About'],
                    [Sequelize.col('UserSocialMedia.Instagram'), 'Instagram'],
                    [Sequelize.col('UserSocialMedia.Facebook'), 'Facebook'],
                    [Sequelize.col('UserSocialMedia.Linkedin'), 'Linkedin'],
                ],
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
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
                {
                    model: db.UserSocialMedia,
                    attributes: [],
                },
            ],
            raw: true,
            nest: true,
        });
 
        if (!responseData.UserData) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'User Profile not found.',
            });
        }
 
        let dbInstitute = await db.Institute.findOne({
            attributes: ['Id', 'Name', 'Logo', 'Icon'],
            where: {
                Id: Number(req.token.InstituteId),
            },
            raw: true,
        });
        responseData.UserData.InstituteName = dbInstitute?.Name;
        responseData.UserData.InstituteLogo = dbInstitute?.Logo;
        responseData.UserData.InstituteIcon = dbInstitute?.Icon;
 
        // get data from entity wise
        responseData.EntityData = {};
        let tableName;
        let includeCol = [];
        if (responseData.UserData.UserRoleId == enums.UserRole.Institute.value) {
            tableName = constants.TABLE_Institute;
            includeCol = ['Id', 'Name', 'Logo', 'Icon'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Branch.value) {
            tableName = constants.TABLE_Branch;
            includeCol = ['Id', 'Name', 'InstituteId'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Principal.value) {
            tableName = constants.TABLE_Principal;
            // includeCol = ['Id', 'FirstName', 'LastName', 'IsActive'];
            includeCol = ['Id', 'FirstName', 'LastName'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Admin.value) {
            tableName = constants.TABLE_Admin;
            // includeCol = ['Id', 'FirstName', 'LastName', 'IsActive'];
            includeCol = ['Id', 'FirstName', 'LastName'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Faculty.value) {
            tableName = constants.TABLE_Faculty;
            includeCol = [
                'Id',
                'FirstName',
                'LastName',
                // 'IsActive',
                'ExperienceInYear',
                'ExperienceInMonth',
                'Address',
                'RetirementDate',
                'JobTitle',
            ];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Student.value || req.token?.StudentUserId != null) {
            tableName = constants.TABLE_Student;
            includeCol = ['Id', 'FirstName', 'LastName', 'RollNo', 'EnrolmentNo', 'SchoolSrNo', 'FatherName', 'IsRte', 'ParentMobile'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Driver.value) {
            tableName = constants.TABLE_Driver;
            // includeCol = ['Id', 'FirstName', 'LastName', 'IsActive', 'LicenseNumber', 'LicenseValidFrom'];
            includeCol = ['Id', 'FirstName', 'LastName', 'LicenseNumber', 'LicenseValidFrom'];
        }
 
        var dbStudentAcademicYear = {};
        if (tableName == constants.TABLE_Student) {
            dbStudentAcademicYear = await db.StudentAcademicYearMapping.findOne({
                where: {
                    IsDeleted: false,
                    Id: req.token.StudentAcademicYearMappingId
                },
                attributes: {
                    include: [
                        [Sequelize.literal('Class.Name'), 'ClassName'],
                        [Sequelize.literal('Location.Name'), 'LocationName'],
                        [Sequelize.literal('AcademicYear.Title'), 'AcademicYearName'],
                        [Sequelize.col('Student.AcademicBranch.Name'), 'AcademicBranchName'],
                        [Sequelize.col('Student.House.Name'), 'HouseName'],
                    ],
                },
                include: [
                    {
                        model: db.Student,
                        attributes: [],
                        required: true,
                        where: {
                            UserId: req.token?.StudentUserId ? req.token?.StudentUserId : Number(req.token.UserId),
                            BranchId: Number(req.token.BranchId),
                        },
                        include: [
                            {
                                model: db.AcademicBranch,
                                attributes: [],
                            },
                            {
                                model: db.House,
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
                ],
                raw: true,
            });
 
            if (!dbStudentAcademicYear) {
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: 'Student Profile not found in the current Academic Year.',
                });
            }
        }
 
        if (tableName) {
            responseData.EntityData = await db[tableName].findOne({
                attributes: includeCol,
                where: {
                    UserId: req.token?.StudentUserId ? req.token?.StudentUserId : req.token.UserId,
                    IsDeleted: false,
                },
                raw: true,
            });
 
            if (tableName == constants.TABLE_Student) {
                responseData.EntityData.StudentAcademicYearMappingId = dbStudentAcademicYear.Id;
                responseData.EntityData.AcademicYearName = dbStudentAcademicYear.AcademicYearName;
                responseData.EntityData.ClassName = dbStudentAcademicYear.ClassName;
                responseData.EntityData.LocationName = dbStudentAcademicYear.LocationName;
                responseData.EntityData.AcademicBranchName = dbStudentAcademicYear.AcademicBranchName;
                responseData.EntityData.HouseName = dbStudentAcademicYear.HouseName;
 
                let dbInstitute = await db.Institute.findOne({
                    attributes: ['Id', 'Name', 'Logo', 'Icon'],
                    where: {
                        Id: Number(req.token.InstituteId),
                    },
                    raw: true,
                });
                responseData.UserData.InstituteLogo = dbInstitute?.Logo;
                responseData.UserData.InstituteIcon = dbInstitute?.Icon;
 
                // get all section related to students
                let dbAllStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
                    where: {
                        StudentAcademicYearMappingId: dbStudentAcademicYear.Id,
                    },
                    include: [
                        {
                            model: db.Section,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Section.Name'), 'SectionName']],
                    },
                    raw: true,
                });
                responseData.EntityData.SectionNames = dbAllStuAcaYearSectionMapping.map((e) => e.SectionName).join(', ');
 
                // get all subjects related to students
                let dbAllStuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
                    where: {
                        StudentAcademicYearMappingId: dbStudentAcademicYear.Id,
                    },
                    include: [
                        {
                            model: db.Subject,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
                    },
                    raw: true,
                });
                responseData.EntityData.SubjectName = dbAllStuAcaYearSubjectMapping.SubjectName;
 
                let dbClassSubjectMapping = await db.ClassSubjectMapping.findAll({
                    where: {
                        ClassId: dbStudentAcademicYear.ClassId,
                    },
                    include: [
                        {
                            model: db.Class,
                            where: {
                                IsDeleted: false,
                            },
                            attributes: [],
                        },
                    ],
                    raw: true,
                });
                let CompulsorySubjectIds = [];
                let OptionalSubjectIds = [];
                let AdditionalSubjectIds = [];
                let PracticalSubjectIds = [];
 
                dbClassSubjectMapping.forEach((row) => {
                    if (row?.SubjectType == enums.SubjectType.Compulsory.value) {
                        CompulsorySubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Optional.value) {
                        OptionalSubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Additional.value) {
                        AdditionalSubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Practical.value) {
                        PracticalSubjectIds.push(row.SubjectId);
                    }
                });
 
                responseData.EntityData.CompulsorySubjectNames = dbAllStuAcaYearSubjectMapping
                    .filter((i) => CompulsorySubjectIds.includes(i.SubjectId))
                    .map((i) => i.SubjectName)
                    .join(', ');
                responseData.EntityData.OptionalSubjectNames = dbAllStuAcaYearSubjectMapping
                    .filter((i) => OptionalSubjectIds.includes(i.SubjectId))
                    .map((i) => i.SubjectName)
                    .join(', ');
                responseData.EntityData.AdditionalSubjectNames = dbAllStuAcaYearSubjectMapping
                    .filter((i) => AdditionalSubjectIds.includes(i.SubjectId))
                    .map((i) => i.SubjectName)
                    .join(', ');
                responseData.EntityData.PracticalSubjectNames = dbAllStuAcaYearSubjectMapping
                    .filter((i) => PracticalSubjectIds.includes(i.SubjectId))
                    .map((i) => i.SubjectName)
                    .join(', ');
            }
            if (tableName == constants.TABLE_Faculty) {
                // let dbFacultyData = await db.Faculty.findOne({
                //     where: {
                //         UserId: Number(tokenData.UserId),
                //         BranchId: Number(req.token.BranchId),
                //     },
                //     attributes: ['Id', 'FirstName', 'LastName'],
                //     raw: true,
                // });
                // console.log('facultyData', dbFacultyData);
                // get class data
                let dbFacultyClassMapping = await db.FacultyClassMapping.findAll({
                    where: {
                        FacultyId: responseData.EntityData.Id,
                    },
                    attributes: {
                        include: [[Sequelize.literal('ClassIdData.Name'), 'Name']],
                    },
                    include: [
                        {
                            model: db.Class,
                            as: 'ClassIdData',
                            attributes: [],
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                responseData.EntityData.ClassNames = dbFacultyClassMapping.map((e) => e.Name).join(', ');
 
                // get Subject data
                let dbFacultySubjectMapping = await db.FacultySubjectMapping.findAll({
                    where: { FacultyId: responseData.EntityData.Id },
                    attributes: {
                        include: [[Sequelize.literal('SubjectIdData.Name'), 'SubjectName']],
                    },
                    include: [
                        {
                            model: db.Subject,
                            as: 'SubjectIdData',
                            attributes: [],
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                responseData.EntityData.SubjectNames = dbFacultySubjectMapping.map((e) => e.SubjectName).join(', ');
 
                // get location data
                let dbFacultyLocationMapping = await db.FacultyLocationMapping.findAll({
                    where: { FacultyId: responseData.EntityData.Id },
                    attributes: {
                        include: [[Sequelize.literal('LocationIdData.Name'), 'LocationName']],
                    },
                    include: [
                        {
                            model: db.Location,
                            as: 'LocationIdData',
                            attributes: [],
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                responseData.EntityData.LocationNames = dbFacultyLocationMapping.map((e) => e.LocationName).join(', ');
            }
        }
 
        // Not Using
        // // get complaint data
        // responseData.ComplaintData = await db.Complaint.findOne({
        //     where: {
        //         ComplaintByUserId: tokenData.UserId,
        //         IsDeleted: false,
        //     },
        //     attributes: {
        //         include: [
        //             [Sequelize.literal('ComplaintByUserIdData.FirstName'), 'ComplaintByFirstName'],
        //             [Sequelize.literal('ComplaintByUserIdData.LastName'), 'ComplaintByLastName'],
        //             [Sequelize.literal('ComplaintAgainstUserIdData.FirstName '), 'ComplaintAgainstFirstName'],
        //             [Sequelize.literal('ComplaintAgainstUserIdData.LastName'), 'ComplaintAgainstLastName'],
        //             [Sequelize.literal('ComplaintToUserIdData.FirstName'), 'ComplaintToFirstName'],
        //             [Sequelize.literal('ComplaintToUserIdData.LastName'), 'ComplaintToLastName']
        //         ],
        //     },
        //     include: [{
        //         model: db.User,
        //         as: 'ComplaintByUserIdData',
        //         attributes: ['Id']
        //     },
        //     {
        //         model: db.User,
        //         as: 'ComplaintAgainstUserIdData',
        //         attributes: ['Id']
        //     },
        //     {
        //         model: db.User,
        //         as: 'ComplaintToUserIdData',
        //         attributes: ['Id']
        //     },
        //     ],
        // })
 
        //* Not Using
        // // get task details
        // let taskWorkFlowStatus = await common.getWorkFlowStatusByEntityName(constants.WORKFLOW_ENTITY_TASK)
        // let pendingStatusId = taskWorkFlowStatus.find(e => e.dataValues.Status == constants.WORKFLOW_STATUS_TO_DO).StatusId;
        // responseData.TaskData = await db.Task.findOne({
        //     where: {
        //         WorkFlowStatusId: pendingStatusId,
        //         IsDeleted: false,
        //         $or: [
        //             { AssigneeUserId: tokenData.UserId },
        //         ]
        //     },
        //     attributes: {
        //         include: [
        //             [Sequelize.literal('AssigneeUserIdData.FirstName'), 'AssigneeFirstName'],
        //             [Sequelize.literal('AssigneeUserIdData.LastName'), 'AssigneeLastName'],
        //             [Sequelize.literal('TaskTypeIdData.Name'), 'TaskTypeName']
        //         ],
        //     },
        //     include: [{
        //         model: db.User,
        //         as: 'AssigneeUserIdData',
        //         attributes: ['Id']
        //     },
        //     {
        //         model: db.TaskType,
        //         as: 'TaskTypeIdData',
        //         attributes: ['Id']
        //     }],
        // })
 
        //* Not Using
        // // get exam list
        // examCond = {
        //     IsDeleted: false,
        //     Date: { $gte: new Date() },
        //     BranchId: Number(req.token.BranchId)
        // }
        // if (responseData.UserData.UserType == enums.UserRole.Faculty.key) {
        //     facultyClassMapping = await db.FacultyClassMapping.findAll({
        //         where: {
        //             FacultyId: responseData.EntityData.Id
        //         }
        //     })
        //     examCond.ClassId = { $in: facultyClassMapping.map(e => e.ClassId) }
        // }
        // if (responseData.UserData.UserType == enums.UserRole.Student.key) {
        //     studentClassMapping = await db.StudentAcademicYearMapping.findOne({
        //         where: {
        //             AcademicYearId: Number(req.token.AcademicYearId),
        //             StudentId: tokenData.StudentId
        //         }
        //     })
        //     examCond.ClassId = studentClassMapping.ClassId
        // }
        // responseData.ExamData = await db.Exam.findOne({
        //     where: examCond,
        // })
 
        // Recent Activity
        responseData.RecentActivities = await auditLog.getAuditLogByUser(req.token.UserId, req.token.BranchId);

        // For chat - user chat-management.js file's methods
        // ToDo - Certificate list
        // ToDo - Feedback list
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUC_USER_PROFILE_DATA_GET_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetUserProfileForVCard = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        // get data from User
        let responseData = await db.User.findOne({
            where: {
                Id: req.token.UserId,
            },
            attributes: {
                include: [
                    [Sequelize.col('UserProfile.NamePrefix'), 'NamePrefix'],
                    [Sequelize.col('UserProfile.FirstName'), 'FirstName'],
                    [Sequelize.col('UserProfile.LastName'), 'LastName'],
                    [Sequelize.col('UserProfile.Gender'), 'Gender'],
                    [Sequelize.col('UserProfile.Email'), 'Email'],
                    [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
                    [Sequelize.col('UserProfile.AddressLine1'), 'AddressLine1'],
                    [Sequelize.col('UserProfile.AddressLine2'), 'AddressLine2'],
                    [Sequelize.col('UserProfile.City'), 'City'],
                    [Sequelize.col('UserProfile.State'), 'State'],
                    [Sequelize.col('UserProfile.Country'), 'Country'],
                    [Sequelize.col('UserProfile.PinCode'), 'PinCode'],
                    [Sequelize.col('UserProfile.BirthDate'), 'BirthDate'],
                    [Sequelize.col('UserProfile.Age'), 'Age'],
                    [Sequelize.col('UserProfile.BloodGroup'), 'BloodGroup'],
                    [Sequelize.col('UserProfile.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.col('UserProfile.About'), 'About'],
                    [Sequelize.col('UserProfile.Designation'), 'Designation'],
                    [Sequelize.col('UserProfile.Website'), 'Website'],
                    [Sequelize.col('UserProfile.CompanyName'), 'CompanyName'],
                ],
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
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
            ],
            raw: true,
            nest: true,
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUC_USER_PROFILE_DATA_GET_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Update User Profile
exports.UpdateUserProfile = async function (req, res) {
    try {
        // update user tables
        req.body.UserId = req.token.UserId;

        //update user tables
        let userUpdated = await userController.updateUser(req.body, req.token);
        if (userUpdated.status != HttpStatusCode.OK) {
            return res.json({
                status: userUpdated.status,
                data: userUpdated.data,
            });
        }

        // update entity table
        if (req.token.UserRoleId == enums.UserRole.Institute.value) {
            let objToUpdate = { Name: req.body.FirstName };
            await db.Institute.update(objToUpdate, {
                where: {
                    UserProfileId: req.body.Id,
                },
            });
        } else if (req.token.UserRoleId == enums.UserRole.Branch.value) {
            let objToUpdate = { Name: req.body.FirstName };
            await db.Branch.update(objToUpdate, {
                where: {
                    UserProfileId: req.body.Id,
                },
            });
        } else if (req.token.UserRoleId == enums.UserRole.Principal.value) {
            let objToUpdate = {
                FirstName: req.body.FirstName,
                LastName: req.body.LastName,
                QualificationId: req.body.QualificationId,
            };
            await db.Principal.update(objToUpdate, {
                where: {
                    UserProfileId: req.body.Id,
                },
            });
        } else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            let objToUpdate = {
                FirstName: req.body.FirstName,
                LastName: req.body.LastName,
                QualificationId: req.body.QualificationId,
                DepartmentalWorkId: req.body.DepartmentalWorkId,
            };
            await db.Admin.update(objToUpdate, {
                where: {
                    UserProfileId: req.body.Id,
                },
            });
        } else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            let objToUpdate = {
                FirstName: req.body.FirstName,
                LastName: req.body.LastName,
                QualificationId: req.body.QualificationId,
                ExperienceInYear: req.body.ExperienceInYear,
                ExperienceInMonth: req.body.ExperienceInMonth,
            };
            await db.Faculty.update(objToUpdate, {
                where: {
                    UserProfileId: req.body.Id,
                },
            });
        } else if (req.token.UserRoleId == enums.UserRole.Student.value) {
            let objToUpdate = {
                FirstName: req.body.FirstName,
                LastName: req.body.LastName,
                RollNo: req.body.RollNo,
                SchoolSrNo: req.body.SchoolSrNo,
                EnrolmentNo: req.body.EnrolmentNo,
                BeaconId: req.body.BeaconId,
                FatherName: req.body.FatherName,
                FatherOccupation: req.body.FatherOccupation,
                MotherName: req.body.MotherName,
                MotherOccupation: req.body.MotherOccupation,
                ParentEmail: req.body.ParentEmail,
                ParentMobile: req.body.ParentMobile ? req.body.ParentMobile : null,
                PreviousSchool: req.body.PreviousSchool,
                CastCategory: req.body.CastCategory,
            };
            await db.Student.update(objToUpdate, {
                where: {
                    UserProfileId: req.body.Id,
                },
            });
        }

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            message: constants.SUC_USER_PROFILE_DATA_UPDATE_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Upload User Profile Picture
exports.UploadProfilePicture = async function (req, res) {
    try {
        if (req.token.UserRoleId != enums.UserRole.Student.value) {
            await db.UserProfile.update(
                {
                    UserProfileImage: req.body.UserProfileImage,
                    UpdatedOn: await common.getDate(),
                },
                { where: { Id: req.body.UserProfileId } }
            );  
        }
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            message: constants.SUC_USER_PROFILE_PIC_UPDATE_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Apply Referral Code
exports.ApplyReferralCode = async function (req, res) {
    try {
        if (!(req.token.UserRoleId == enums.UserRole.Institute.value)) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }

        // check if referral code exist
        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: req.token.InstituteId,
                ReferredByReferralCode: null,
            },
        });
        if (!dbInstitute) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
                message: constants.ERR_REFERRAL_CODE_APPLIED,
            });
        }

        // create Client in Edwutity Sales Portal
        let response = await common.apiRequest({
            method: 'POST',
            url: config.eduwitySalesApiEndpoint + 'createClient',
            headers: { 'content-type': 'application/json', eduwityApiKey: config.eduwityApiKey },
            body: {
                ReferralCode: req.body.ReferralCode,
                EntityId: req.token.InstituteId,
                SchoolName: req.token.InstituteName,
                DirectorName: req.token.DirectorName,
                Email: req.token.Email,
                Mobile: req.token.ContactNumber,
                Remarks: null,
            },
            json: true,
        });

        if (response.body.status != HttpStatusCode.OK) {
            return res.json({
                status: response.body.status,
                message: response.body.message,
                data: response.body.data,
            });
        } else {
            // update Institute
            await db.Institute.update(
                {
                    ReferredByReferralCode: req.body.ReferralCode,
                    UpdatedOn: await common.getDate(),
                },
                {
                    where: {
                        Id: req.token.InstituteId,
                    },
                }
            );
            return res.json({
                status: HttpStatusCode.OK,
                message: constants.REFERRAL_CODE_APPLIED_SUCCESS,
            });
        }
    } catch (error) {
        common.throwException(error, res);
    }
};

// get user profile by id
exports.GetUserProfileById = async function (req, res) {
    try {
        if (req.token.UserRole >= enums.UserRole.Student.value) {
            return res.status(HttpStatusCode.FORBIDDEN).json({
                data: responseData,
                message: 'You do no have the necessary permissions.',
            });
        }

        let responseData = {};
        // get data from User
        responseData.UserData = await db.User.findOne({
            where: {
                Id: Number(req.params.id),
                $or: [
                    { UserRoleId: { $in: [enums.UserRole.SuperAdmin.value, enums.UserRole.Institute.value, enums.UserRole.Branch.value] } },
                    {
                        BranchId: Number(req.token.BranchId),
                    },
                ],
            },
            attributes: {
                include: [
                    [Sequelize.col('UserProfile.NamePrefix'), 'NamePrefix'],
                    [Sequelize.col('UserProfile.FirstName'), 'FirstName'],
                    [Sequelize.col('UserProfile.LastName'), 'LastName'],
                    [Sequelize.col('UserProfile.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.col('UserProfile.Gender'), 'Gender'],
                    [Sequelize.col('UserProfile.Email'), 'Email'],
                    [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
                    [Sequelize.col('UserProfile.AddressLine1'), 'AddressLine1'],
                    [Sequelize.col('UserProfile.AddressLine2'), 'AddressLine2'],
                    [Sequelize.col('UserProfile.City'), 'City'],
                    [Sequelize.col('UserProfile.State'), 'State'],
                    [Sequelize.col('UserProfile.Country'), 'Country'],
                    [Sequelize.col('UserProfile.PinCode'), 'PinCode'],
                    [Sequelize.col('UserProfile.BirthDate'), 'BirthDate'],
                    [Sequelize.col('UserProfile.Age'), 'Age'],
                    [Sequelize.col('UserProfile.BloodGroup'), 'BloodGroup'],
                    [Sequelize.col('UserProfile.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.col('UserProfile.About'), 'About'],
                ],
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
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
                {
                    model: db.UserProfessionalDetails,
                    as: 'UserProfessionalDetails',
                    attributes: {
                        exclude: ['IsDeleted', 'CreatedBy', 'CreatedOn', 'UpdatedBy', 'UpdatedOn'],
                    },
                },
            ],
            raw: true,
            nest: true,
        });

        if (!responseData.UserData) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'User Profile not found.',
            });
        }

        let dbInstitute = await db.Institute.findOne({
            attributes: ['Id', 'Name'],
            where: {
                Id: Number(req.token.InstituteId),
            },
            raw: true,
        });
        responseData.UserData.InstituteName = dbInstitute?.Name;

        // get data from entity wise
        responseData.EntityData = {};
        let tableName;
        let includeCol = [];
        if (responseData.UserData.UserRoleId == enums.UserRole.Institute.value) {
            tableName = constants.TABLE_Institute;
            includeCol = ['Id', 'Name', 'Logo'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Branch.value) {
            tableName = constants.TABLE_Branch;
            includeCol = ['Id', 'Name', 'InstituteId'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Principal.value) {
            tableName = constants.TABLE_Principal;
            // includeCol = ['Id', 'FirstName', 'LastName', 'IsActive'];
            includeCol = ['Id', 'FirstName', 'LastName'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Admin.value) {
            tableName = constants.TABLE_Admin;
            // includeCol = ['Id', 'FirstName', 'LastName', 'IsActive'];
            includeCol = ['Id', 'FirstName', 'LastName'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Faculty.value) {
            tableName = constants.TABLE_Faculty;
            includeCol = [
                'Id',
                'FirstName',
                'LastName',
                // 'IsActive',
                'ExperienceInYear',
                'ExperienceInMonth',
                'Address',
                'RetirementDate',
                'JobTitle',
            ];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Student.value) {
            tableName = constants.TABLE_Student;
            includeCol = [
                'Id',
                'FirstName',
                'LastName',
                'RollNo',
                'EnrolmentNo',
                'SchoolSrNo',
                'FatherName',
                'IsRte',
                'ParentMobile',
                'IsAlumina',
            ];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Driver.value) {
            tableName = constants.TABLE_Driver;
            // includeCol = ['Id', 'FirstName', 'LastName', 'IsActive', 'LicenseNumber', 'LicenseValidFrom'];
            includeCol = ['Id', 'FirstName', 'LastName', 'LicenseNumber', 'LicenseValidFrom'];
        }

        var dbStudentAcademicYear = {};
        if (tableName == constants.TABLE_Student) {
            dbStudentAcademicYear = await db.StudentAcademicYearMapping.findOne({
                where: {
                    IsDeleted: false,
                },
                include: [
                    {
                        model: db.Student,
                        attributes: [],
                        required: true,
                        where: {
                            UserId: Number(req.params.id),
                            BranchId: Number(req.token.BranchId),
                        },
                    },
                    {
                        model: db.HealthDetails,
                        attributes: ['Id', 'AllergyInformation'],
                    },
                ],
                raw: true,
                nest: true,
            });

            if (!dbStudentAcademicYear) {
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: 'Student Profile not found in the current Academic Year.',
                });
            }
        }

        if (tableName) {
            responseData.EntityData = await db[tableName].findOne({
                attributes: includeCol,
                where: {
                    UserId: Number(req.params.id),
                    IsDeleted: false,
                },
                raw: true,
            });

            if (tableName == constants.TABLE_Student) {
                responseData.EntityData.StudentAcademicYearMappingId = dbStudentAcademicYear.Id;
                responseData.EntityData.StudentId = dbStudentAcademicYear.StudentId;
                responseData.UserData.Allergy = dbStudentAcademicYear?.HealthDetails?.AllergyInformation
                    ? dbStudentAcademicYear?.HealthDetails?.AllergyInformation
                    : null;
            }
        }

        responseData.RecentActivities = await auditLog.getAuditLogByUser(req.token.UserId, req.token.BranchId);

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUC_USER_PROFILE_DATA_GET_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get GetUserRefreshToken
exports.GetUserRefreshToken = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = {};
        // get data from User
        responseData.UserData = await db.User.findOne({
            where: {
                Id: req.token.UserId,
            },
            attributes: {
                include: [
                    [Sequelize.col('UserProfile.NamePrefix'), 'NamePrefix'],
                    [Sequelize.col('UserProfile.FirstName'), 'FirstName'],
                    [Sequelize.col('UserProfile.LastName'), 'LastName'],
                    [Sequelize.col('UserProfile.Email'), 'Email'],
                    [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
                    [Sequelize.col('UserProfile.UserProfileImage'), 'UserProfileImage'],
                ],
                exclude: [
                    'FirstName',
                    'LastName',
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
                    'PermissionSetId',
                    'FirebaseToken',
                    'Username',
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
            ],
            raw: true,
            nest: true,
        });

        if (!responseData.UserData) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({
                status: HttpStatusCode.UNAUTHORIZED,
                data: 'User not found.',
            });
        }

        // let dbInstitute = await db.Institute.findOne({
        //     attributes: ['Id', 'Name'],
        //     where: {
        //         Id: Number(req.token.InstituteId),
        //     },
        //     raw: true,
        // });
        // responseData.UserData.InstituteName = dbInstitute?.Name;

        // get data from entity wise
        responseData.EntityData = {};
        let tableName;
        let includeCol = [];
        if (responseData.UserData.UserRoleId == enums.UserRole.Institute.value) {
            tableName = constants.TABLE_Institute;
            includeCol = ['Id', 'Name', 'Logo'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Branch.value) {
            tableName = constants.TABLE_Branch;
            includeCol = ['Id', 'Name', 'InstituteId'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Principal.value) {
            tableName = constants.TABLE_Principal;
            // includeCol = ['Id', 'IsActive'];
            includeCol = ['Id'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Admin.value) {
            tableName = constants.TABLE_Admin;
            // includeCol = ['Id', 'IsActive'];
            includeCol = ['Id'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Faculty.value) {
            tableName = constants.TABLE_Faculty;
            includeCol = [
                'Id',
                // 'FirstName',
                // 'LastName',
                // 'IsActive',
                // 'ExperienceInYear',
                // 'ExperienceInMonth',
                // 'Address',
                // 'RetirementDate',
                // 'JobTitle',
            ];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Student.value) {
            tableName = constants.TABLE_Student;
            includeCol = ['Id', 'IsAlumina', 'AcademicBranchId', 'BoardId'];
        } else if (responseData.UserData.UserRoleId == enums.UserRole.Driver.value) {
            tableName = constants.TABLE_Driver;
            // includeCol = ['Id', 'IsActive'];
            includeCol = ['Id'];
        }

        var dbStudentAcademicYear = {};
        if (tableName == constants.TABLE_Student) {
            dbStudentAcademicYear = await db.StudentAcademicYearMapping.findOne({
                where: {
                    IsDeleted: false,
                },
                attributes: {
                    include: [
                        [Sequelize.literal('Class.Name'), 'ClassName'],
                        [Sequelize.literal('Location.Name'), 'LocationName'],
                    ],
                },
                include: [
                    {
                        model: db.Student,
                        attributes: [],
                        required: true,
                        where: {
                            UserId: Number(req.token.UserId),
                            BranchId: Number(req.token.BranchId),
                        },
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

            if (!dbStudentAcademicYear) {
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: 'Student Profile not found in the current Academic Year.',
                });
            }
        }

        if (tableName) {
            responseData.EntityData = await db[tableName].findOne({
                attributes: includeCol,
                where: {
                    UserId: req.token.UserId,
                    IsDeleted: false,
                },
                raw: true,
            });

            if (tableName == constants.TABLE_Student) {
                // responseData.EntityData.StudentAcademicYearMappingId = dbStudentAcademicYear.Id;
                responseData.EntityData.IsActive = dbStudentAcademicYear.IsActive;
                responseData.EntityData.ClassName = dbStudentAcademicYear.ClassName;
                responseData.EntityData.LocationName = dbStudentAcademicYear.LocationName;

                let dbAcademicBranch = await db.AcademicBranch.findOne({
                    where: {
                        Id: responseData.EntityData.AcademicBranchId,
                        BranchId: Number(req.token.BranchId),
                    },
                    attributes: ['Id', 'Name'],
                });

                responseData.EntityData.AcademicBranchName = dbAcademicBranch?.Name;
                delete responseData.EntityData.AcademicBranchId;

                let dbBoard = await db.Board.findOne({
                    where: {
                        Id: responseData.EntityData.BoardId,
                        BranchId: Number(req.token.BranchId),
                    },
                    attributes: ['Id', 'Name'],
                });

                responseData.EntityData.boardName = dbBoard?.Name;
                delete responseData.EntityData.BoardId;

                // get all section related to students
                let dbAllStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
                    where: {
                        StudentAcademicYearMappingId: dbStudentAcademicYear.Id,
                    },
                    include: [
                        {
                            model: db.Section,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Section.Name'), 'SectionName']],
                    },
                    raw: true,
                });
                responseData.EntityData.SectionNames = dbAllStuAcaYearSectionMapping.map((e) => e.SectionName).join(', ');

                // get all subjects related to students
                let dbAllStuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
                    where: {
                        StudentAcademicYearMappingId: dbStudentAcademicYear.Id,
                    },
                    include: [
                        {
                            model: db.Subject,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
                    },
                    raw: true,
                });
                responseData.EntityData.SubjectName = dbAllStuAcaYearSubjectMapping.SubjectName;

                let dbClassSubjectMapping = await db.ClassSubjectMapping.findAll({
                    where: {
                        ClassId: dbStudentAcademicYear.ClassId,
                    },
                    include: [
                        {
                            model: db.Class,
                            where: {
                                IsDeleted: false,
                            },
                            attributes: [],
                        },
                    ],
                    raw: true,
                });
                let CompulsorySubjectIds = [];
                let OptionalSubjectIds = [];
                let AdditionalSubjectIds = [];
                let PracticalSubjectIds = [];

                dbClassSubjectMapping.forEach((row) => {
                    if (row?.SubjectType == enums.SubjectType.Compulsory.value) {
                        CompulsorySubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Optional.value) {
                        OptionalSubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Additional.value) {
                        AdditionalSubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Practical.value) {
                        PracticalSubjectIds.push(row.SubjectId);
                    }
                });

                responseData.EntityData.CompulsorySubjectNames = dbAllStuAcaYearSubjectMapping
                    .filter((i) => CompulsorySubjectIds.includes(i.SubjectId))
                    .map((i) => i.SubjectName)
                    .join(', ');
                responseData.EntityData.OptionalSubjectNames = dbAllStuAcaYearSubjectMapping
                    .filter((i) => OptionalSubjectIds.includes(i.SubjectId))
                    .map((i) => i.SubjectName)
                    .join(', ');
                responseData.EntityData.AdditionalSubjectNames = dbAllStuAcaYearSubjectMapping
                    .filter((i) => AdditionalSubjectIds.includes(i.SubjectId))
                    .map((i) => i.SubjectName)
                    .join(', ');
                responseData.EntityData.PracticalSubjectNames = dbAllStuAcaYearSubjectMapping
                    .filter((i) => PracticalSubjectIds.includes(i.SubjectId))
                    .map((i) => i.SubjectName)
                    .join(', ');
            }
            if (tableName == constants.TABLE_Faculty) {
                // get class data
                let dbFacultyClassMapping = await db.FacultyClassMapping.findAll({
                    where: {
                        FacultyId: responseData.EntityData.Id,
                    },
                    attributes: {
                        include: [[Sequelize.literal('ClassIdData.Name'), 'Name']],
                    },
                    include: [
                        {
                            model: db.Class,
                            as: 'ClassIdData',
                            attributes: [],
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                responseData.EntityData.ClassNames = dbFacultyClassMapping.map((e) => e.Name).join(', ');

                // get Subject data
                let dbFacultySubjectMapping = await db.FacultySubjectMapping.findAll({
                    where: { FacultyId: responseData.EntityData.Id },
                    attributes: {
                        include: [[Sequelize.literal('SubjectIdData.Name'), 'SubjectName']],
                    },
                    include: [
                        {
                            model: db.Subject,
                            as: 'SubjectIdData',
                            attributes: [],
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                responseData.EntityData.SubjectNames = dbFacultySubjectMapping.map((e) => e.SubjectName).join(', ');

                // get location data
                let dbFacultyLocationMapping = await db.FacultyLocationMapping.findAll({
                    where: { FacultyId: responseData.EntityData.Id },
                    attributes: {
                        include: [[Sequelize.literal('LocationIdData.Name'), 'LocationName']],
                    },
                    include: [
                        {
                            model: db.Location,
                            as: 'LocationIdData',
                            attributes: [],
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                responseData.EntityData.LocationNames = dbFacultyLocationMapping.map((e) => e.LocationName).join(', ');
            }

            if (tableName == constants.TABLE_Admin) {
                // get location data
                let dbAdminLocationMapping = await db.AdminLocationMapping.findAll({
                    where: { AdminId: responseData.EntityData.Id },
                    attributes: {
                        include: [[Sequelize.literal('LocationIdData.Name'), 'LocationName']],
                    },
                    include: [
                        {
                            model: db.Location,
                            as: 'LocationIdData',
                            attributes: [],
                        },
                    ],
                    raw: true,
                    nest: true,
                });
                responseData.EntityData.LocationNames = dbAdminLocationMapping.map((e) => e.LocationName).join(', ');
            }
        }
        delete responseData.UserData.UserProfileId;
        delete responseData.UserData.Id;
        delete responseData.UserData.UserRoleId;
        delete responseData.EntityData.Id;
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: 'User data get',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetUserProfilePercentage = async function (req, res) {
    try {
        const dbUser = await db.User.findOne({
            where: {
                IsDeleted: false,
                Id: req.token.UserId,
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfile',
                    attributes: [
                        'Id',
                        'FirstName',
                        'LastName',
                        'MiddleName',
                        'Gender',
                        'BirthDate',
                        'Email',
                        'BloodGroup',
                        'ContactNumber',
                        'UserProfileImage',
                    ],
                },
            ],
            raw: true,
            nest: true,
        });

        const dbUserSocialMedia = await db.UserSocialMedia.findOne({
            where: {
                IsDeleted: false,
                UserId: req.token.UserId,
            },
            raw: true,
        });

        const dbEmergencyNumber = await db.EmergencyNumber.count({
            where: {
                IsDeleted: false,
                UserId: req.token.UserId,
            },
            raw: true,
        });

        var completedItems = 0;
        var totalItems = 13;

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            totalItems = 15;

            const dbGuardianDetail = await db.GuardianDetail.count({
                where: {
                    IsDeleted: false,
                },
                include: [
                    {
                        model: db.StudentGuardianMapping,
                        where: {
                            StudentAcademicYearMappingId: Number(req.token.StudentAcademicYearMappingId),
                        },
                    },
                ],
                raw: true,
                nest: true,
            });
            const dbStudent = await db.Student.findOne({
                where: {
                    IsDeleted: false,
                    UserId: req.token.UserId,
                },
                attributes: ['Id', 'ParentMobile'],
                raw: true,
            });
            if (dbStudent?.ParentMobile) completedItems++;
            if (dbGuardianDetail) completedItems++;
        }

        if (dbUser?.UserProfile) {
            if (dbUser?.UserProfile?.FirstName) completedItems++;
            if (dbUser?.UserProfile?.MiddleName) completedItems++;
            if (dbUser?.UserProfile?.LastName) completedItems++;
            if (dbUser?.UserProfile?.ContactNumber) completedItems++;
            if (dbUser?.UserProfile?.BloodGroup) completedItems++;
            if (dbUser?.UserProfile?.Email) completedItems++;
            if (dbUser?.UserProfile?.BirthDate) completedItems++;
            if (dbUser?.UserProfile?.Gender) completedItems++;
            if (dbUser?.UserProfile?.UserProfileImage) completedItems++;
        }

        if (dbUserSocialMedia) {
            if (dbUserSocialMedia?.Instagram) completedItems++;
            if (dbUserSocialMedia?.Linkedin) completedItems++;
            if (dbUserSocialMedia?.Facebook) completedItems++;
        }

        if (dbEmergencyNumber) completedItems++;

        const percentage = (completedItems / totalItems) * 100;

        var response = {
            percentage: percentage.toFixed('2'),
            userProfileImage: dbUser.UserProfile.UserProfileImage,
        };

        return res.status(HttpStatusCode.OK).json({
            data: response,
            message: 'User Profile Percentage',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
exports.getUserProfileDetails = async (req, res) => {
    try {
        const orConditions = [];

        if (req?.token?.ContactNumber) {
            orConditions.push({ ContactNumber: req.token.ContactNumber });
        }

        if (req?.token?.Email) {
            orConditions.push({ Email: req.token.Email });
        }

        const whereCondition = {
            IsDeleted: false,
        };

        if (orConditions.length > 0) {
            whereCondition[Op.or] = orConditions;
        }

        if (!(req?.token?.ContactNumber || req?.token?.Email)) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'User not found.',
            });
        }
        const dbUser = await db.User.findAll({
            attributes: ['Id', 'FirstName', 'LastName', 'UserRoleId', [db.Sequelize.col('UserProfile.Id'), 'UserProfileId',]],
            where: {
                IsDeleted: false,
                UserRoleId: {[Op.ne]: enums.UserRole.Student.value},
                IsActive: true
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfile',
                    attributes: [],
                    where: whereCondition,
                    required: true,
                },
            ],
            raw: true,
            nest: true,
        });

        const enrichedUsers = [];

        if (dbUser.length > 0) {
            await Promise.all(
                dbUser.map(async (user) => {
                    if (user?.UserRoleId == enums.UserRole.Student.value) {
                        const academicYears = await db.StudentAcademicYearMapping.findAll({
                            where: {
                                IsDeleted: false,
                                IsActive: true,
                            },
                            include: [
                                { model: db.Class, attributes: ['Name'] },
                                { model: db.Location, attributes: ['Name'] },
                                { model: db.AcademicYear, as: 'AcademicYear', attributes: ['Title', 'Code'] },
                                {
                                    model: db.Student,
                                    as: 'Student',
                                    attributes: [],
                                    required: true,
                                    where: {
                                        UserId: user.Id,
                                        BranchId: req.token.BranchId,
                                        IsDeleted: false,
                                    },
                                },
                            ],
                        });

                        const StudentAcademicYearList = academicYears.map((record) => ({
                            Id: record.Id,
                            ClassName: record.Class?.Name || null,
                            LocationName: record.Location?.Name || null,
                            AcademicYearId: record.AcademicYearId,
                            AcademicYearName: record?.AcademicYear?.Title || null,
                            AcademicYearCode: record?.AcademicYear?.Code || null,
                        }));

                        if (StudentAcademicYearList.length > 0) {
                            user.StudentAcademicYearList = StudentAcademicYearList;
                            enrichedUsers.push(user);
                        }
                    } else {
                        enrichedUsers.push(user);
                    }
                    return user;
                })
            );
        }

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: enrichedUsers,
        });
    } catch (err) {
        common.throwException(err, res);
    }
};

const SwitchProfileModel = {
    UserId: 'required',
    UserRoleId: 'required',
};

exports.SwitchProfile = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        let { isValidate, validationError } = await validator(req.body, SwitchProfileModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }   

        var dbUser = await db.User.findOne({
            where: {
                IsDeleted: false,
                Id: req.body.UserId,
                UserRoleId: req.body.UserRoleId,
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
                        },
                    ],
                },
            ],
            nest: true,
            raw: true,
            transaction
        });

        if (!dbUser) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'User not found.',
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
            IsInstituteWhatsAppNotification: dbUser.BranchIdData ? dbUser.BranchIdData.InstituteIdData.IsWhatsAppNotification : null,
        }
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
            AcademicYearId: req.token?.AcademicYearId,
            // AcademicYearCode: req.token?.AcademicYearCode,
        });

        if (!req?.token?.AcademicYearId) {
            const dbAcademicYear = await db.AcademicYear.findOne({
                where: {
                    IsDefault: true,
                    BranchId: tokenData.BranchId,
                },
                transaction
            });
            tokenData.AcademicYearId = dbAcademicYear?.Id;
            // tokenData.AcademicYearCode = dbAcademicYear?.Code;
        }

        let IsActive;
        
        //IsActive status for Faculty, Principal, Admin and Drive
        IsActive = dbUser.IsActive

        if (dbUser.UserRoleId == enums.UserRole.Principal.value) {
            let dbPrincipal = await db.Principal.findOne({
                where: {
                    UserId: dbUser.Id,
                },
                transaction
            });
            // IsActive = dbPrincipal.IsActive;
            userData.PrincipalId = dbPrincipal.Id;
        } else if (dbUser.UserRoleId == enums.UserRole.Admin.value) {
            let dbAdmin = await db.Admin.findOne({
                where: {
                    UserId: dbUser.Id,
                },
                transaction
            });
            // IsActive = dbAdmin.IsActive;
            userData.AdminId = dbAdmin.Id;
        } else if (dbUser.UserRoleId == enums.UserRole.Faculty.value) {
            let dbFaculty = await db.Faculty.findOne({
                where: {
                    UserId: dbUser.Id,
                },
                transaction
            });
            // IsActive = dbFaculty.IsActive;
            userData.FacultyId = dbFaculty.Id;
            userData.IsClassTeacher = dbFaculty.IsClassTeacher;
            userData.ClassTeacherOfClassId = dbFaculty.ClassTeacherOfClassId;
            userData.ClassTeacherOfSectionId = dbFaculty.ClassTeacherOfSectionId;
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
                transaction
            });
            userData.AcademicBranchId = dbStudent.AcademicBranchId;
            userData.AcademicBranch = dbStudent?.AcademicBranch?.Name;
            userData.StudentId = dbStudent.Id;
            userData.IsAlumni = dbStudent.IsAlumina ? true : false;
            let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
                where: {
                    StudentId: userData.StudentId,
                    Id: req.body.StudentAcademicYearMappingId,
                },
                include: [
                    {
                        model: db.AcademicYear,
                        as: 'AcademicYear',
                        where: { IsDefault: true, IsDeleted: false },
                    },
                ],
                transaction
            });

            if (!dbStudentAcademicYearMapping) {
                dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
                    where: {
                        StudentId: userData.StudentId,
                        Id: req.body.StudentAcademicYearMappingId,
                        IsDeleted: false,
                    },
                    include: [
                        {
                            model: db.AcademicYear,
                            as: 'AcademicYear',
                            where: { IsDeleted: false },
                        },
                    ],
                    transaction
                    // order: [['AcademicYear.Priority', 'ASC']],
                });
            }

            if (!dbStudentAcademicYearMapping) {
                await common.rollbackTransaction(transaction);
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
                transaction
            });
            let dbStudentAcademicYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: dbStudentAcademicYearMapping.Id,
                },
                transaction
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
                await common.rollbackTransaction(transaction);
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
                transaction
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
            delete tokenData['InstituteLogo'];
            delete tokenData['IsInstituteWhatsAppNotification'];
            delete tokenData['PlanId'];
            delete tokenData['PlanPriceId'];
            delete tokenData['PlanExpireOn'];
            delete tokenData['IsSsp'];
        }
        
        await UserSession.updateOne(
            { _id: req.token.SessionId },
            {
                UserId: dbUser.Id,
            },
        );
        
        tokenData.SessionId = req.token.SessionId;

        let token = await generateToken(tokenData);

        if (!IsActive && dbUser.UserRoleId != enums.UserRole.Parent.value) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Current user profile is not active. Please contact admin.',
            });
        }

        await db.User.update(
            { FirebaseToken: null },
            {
                where: {
                    FirebaseToken: req.body.FirebaseToken,
                    Id: { [Op.ne]: dbUser.Id },
                },
                transaction,
            }
        );
        await db.User.update(
            { FirebaseToken: req.body.FirebaseToken },
            {
                where: {
                    Id: dbUser.Id,
                },
                transaction,
            }
        );
        await transaction.commit()
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: {
                Token: token,
                UserData: userData,
            },
        });
    } catch (err) {
        await common.rollbackTransaction(transaction);
        return await common.throwException(err, 'Parent Student Details', req, res);
    }
};
