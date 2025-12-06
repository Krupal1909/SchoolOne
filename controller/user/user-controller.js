require('dotenv').config();
var HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const constants = require('../../constant');
var moment = require('moment');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const notifications = require('../../constants/notifications.js');
const UserSession = require('../../mongoModels/UserSession.js');

// Update module route data on visit any module
async function UpdateUserModuleTour(req, res) {
    try {
        await db.User.update(
            {
                ModuleTourJson: JSON.stringify(req.body.ModuleTourJson),
            },
            {
                where: {
                    Id: Number(req.body.UserId),
                },
            }
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.SUCCESS_USER_MODULE_ROUTE_UPDATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}




async function createUser(userData, tokenData = {}, transaction = null) {
    let userDataCreated = await bulkCreateUser([userData], tokenData, userData?.BranchId, transaction);
    return {
        status: userDataCreated.status,
        data: userDataCreated.status == HttpStatusCode.OK ? userDataCreated.data[0] : userDataCreated.data,
    };
}

async function bulkCreateUser(userDataList, tokenData = {}, branchId, transaction = null) {
    // eslint-disable-next-line no-useless-catch
    try {
        // validate plan user limit
        if (tokenData && tokenData.InstituteId && tokenData.PlanPriceData && tokenData.PlanPriceData.UserLimit) {
            let userCount = await db.User.count({
                where: {
                    IsDeleted: false,
                },
                transaction,
                include: [
                    {
                        model: db.Branch,
                        as: 'BranchIdData',
                        required: true,
                        include: [
                            {
                                model: db.Institute,
                                as: 'InstituteIdData',
                                required: true,
                                where: { Id: tokenData.InstituteId },
                            },
                        ],
                    },
                ],
            });
            if (tokenData.PlanPriceData.UserLimit < userCount + userDataList.length)
                return {
                    status: HttpStatusCode.CONFLICT,
                    data: constants.ERR_USER_LIMIT_EXCEED,
                };
            // return {
            //     status: HttpStatusCode.CONFLICT,
            //     data: constants.ERR_USER_LIMIT_EXCEED
            // }
        }

        let currentDate = await common.getDate();
        const dbInstitute = await db.Institute.findOne({
            where: { Id: tokenData.InstituteId },
            attribute: ['Id', 'Name'],
            raw: true,
            transaction
        });

        // create req data obj for UserProfile
        let userProfileList = [];
        for (let i = 0; i < userDataList.length; i++) {
            userDataList[i].password = userDataList[i].Password ?? Math.random().toString(36).slice(-8);
            userDataList[i].username = userDataList[i].Username ?? (await common.generateUsername(userDataList[i]));
            userDataList[i].Age = userDataList[i].BirthDate ? await common.getAgeFromBithdate(userDataList[i].BirthDate) : null;
            userProfileList.push({
                UserRoleId: userDataList[i].UserRoleId,
                FirstName: userDataList[i].FirstName,
                LastName: userDataList[i].LastName,
                MiddleName: userDataList[i].MiddleName,
                NamePrefix: userDataList[i]?.NamePrefix || userDataList[i]?.Title,
                Gender: userDataList[i].Gender,
                Email: userDataList[i].Email,
                ContactNumber: userDataList[i].ContactNumber ? userDataList[i].ContactNumber : null,
                AdharcardNumber: userDataList[i]?.AdharcardNumber || userDataList[i]?.AdharcardNo,
                AddressLine1: userDataList[i].AddressLine1,
                AddressLine2: userDataList[i].AddressLine2,
                City: userDataList[i].City,
                State: userDataList[i].State,
                Country: userDataList[i].Country,
                PinCode: userDataList[i].PinCode,
                BloodGroup: userDataList[i].BloodGroup,
                BirthMark: userDataList[i].BirthMark,
                JoiningDate: userDataList[i].JoiningDate,
                BirthDate: userDataList[i].BirthDate,
                Age: userDataList[i].Age,
                UserProfileImage: userDataList[i].UserProfileImage,
                About: userDataList[i].About,
                Achievements: userDataList[i].Achievements,
                BranchId: branchId,
                BaseSalary: userDataList[i].BaseSalary,
                Address: userDataList[i].Address,
                RetirementDate: userDataList[i].RetirementDate,
                CreatedOn: currentDate,
                CreatedBy: tokenData ? tokenData.UserId : null,
            });
        }
        // create user profile
        let dbUserProfileImported = await db.UserProfile.bulkCreate(userProfileList, {
            returning: true,
            transaction,
        });
        userDataList.forEach((data, index) => {
            data.UserProfileId = dbUserProfileImported[index]._previousDataValues.Id;
        });

        // create req data obj for User
        let userList = [];
        await userDataList.forEach(async (data) => {
            userList.push({
                UserProfileId: data.UserProfileId,
                UserRoleId: data.UserRoleId,
                FirstName: data.FirstName,
                LastName: data.LastName,
                Username: data.username,
                Password: await common.encryptPassword(data.password),
                VerificationCode: data.VerificationCode,
                BranchId: branchId,
                PermissionSetId: data.PermissionSetId,
                Status: data?.Status ? data?.Status : enums.UserStatus.PasswordResetRequired.value,
                CreatedOn: currentDate,
                IsAgreeToTerms: data.IsAgreeToTerms,
                CreatedBy: tokenData ? tokenData.UserId : null,
            });
        });

        // create user profile
        let dbUserImported = await db.User.bulkCreate(userList, {
            returning: true,
            transaction,
        });
        userDataList.forEach((data, index) => {
            data.UserId = dbUserImported[index]._previousDataValues.Id;
            data.BranchId = branchId;
        });

        // send login credentials via email
        let emailTemplate = await db.EmailTemplate.findOne({
            where: {
                Name: constants.EMAIL_TEMP_SIGNUP_PASSWORD,
                IsDeleted: false,
                $or: [{ InstituteId: tokenData.InstituteId }, { InstituteId: null }],
            },
            attribute: ['Id', 'Html', 'EmailSubject'],
            order: [['CreatedOn', 'DESC']],
            transaction,
        });
        userDataList.forEach((data) => {
            if (data.Email) {
                let emailObj = {
                    From: process.env.MAIL_SERVER_FROM,
                    To: data.Email,
                    EmailTemplate: emailTemplate.Html,
                    Subject: emailTemplate.EmailSubject,
                    Replacements: {
                        UserName: data.username,
                        InstituteName: dbInstitute.Name,
                        FrontendLink: process.env.WEB_URL,
                        Password: data.password,
                    },
                };
                if (emailTemplate) common.sendEmail(emailObj, branchId);
            }
        });

        return {
            status: HttpStatusCode.OK,
            data: userDataList,
        };
    } catch (error) {
        throw error;
        // return {
        //     status: HttpStatusCode.CONFLICT,
        //     data: constants.ERR_USER_CREATION
        // }
    }
}

async function updateUser(userData, tokenData = {}, transaction = null) {
    // eslint-disable-next-line no-useless-catch
    try {
        let username;
        // if username updated
        if (userData.IsUpdateUsername == true) {
            username = userData.Username ? userData.Username : await common.generateUsername(userData);
            let isUsernameDuplicate = await db.User.findOne({
                where: {
                    Username: username,
                    IsDeleted: false,
                    Id: { $ne: userData.UserProfileId },
                },
                transaction,
            });
            if (userData.Username && isUsernameDuplicate)
                return {
                    status: HttpStatusCode.CONFLICT,
                    data: constants.ERR_USERNAME_ALREADY_TAKEN,
                };
            while (isUsernameDuplicate) {
                username = userData.Username ? userData.Username : await common.generateUsername(userData);
                isUsernameDuplicate = await db.User.findOne({
                    where: {
                        Username: username,
                        IsDeleted: false,
                        Id: { $ne: userData.UserProfileId },
                    },
                    transaction,
                });
            }
        }

        // update req data obj for UserProfile
        let userProfileObj = {
            UserRoleId: userData.UserRoleId,
            FirstName: userData.FirstName,
            LastName: userData.LastName,
            MiddleName: userData.MiddleName,
            NamePrefix: userData.NamePrefix,
            Gender: userData.Gender,
            Email: userData.Email,
            ContactNumber: userData.ContactNumber ? userData.ContactNumber : null,
            AdharcardNumber: userData.AdharcardNumber,
            AddressLine1: userData.AddressLine1,
            AddressLine2: userData.AddressLine2,
            City: userData.City,
            State: userData.State,
            Country: userData.Country,
            PinCode: userData.PinCode,
            BloodGroup: userData.BloodGroup,
            BirthMark: userData.BirthMark,
            JoiningDate: userData.JoiningDate,
            BirthDate: userData.BirthDate,
            // Age: userData.BirthDate ? await common.getAgeFromBithdate(userData.BirthDate) : null,
            Age: userData.Age,
            UserProfileImage: userData.UserProfileImage,
            About: userData.About,
            Achievements: userData.Achievements,
            BaseSalary: userData.BaseSalary,
            Address: userData.Address,
            RetirementDate: userData.RetirementDate,
            BranchId: userData.BranchId,
            UpdatedOn: await common.getDate(),
            UpdatedBy: tokenData ? tokenData.UserId : null,
        };
        // console.log("=================>",userProfileObj )
        // update user profile
        let dbUserProfile = await db.UserProfile.update(userProfileObj, { where: { Id: userData.UserProfileId }, transaction });

        // update req data obj for User
        let userObj = {
            UserProfileId: dbUserProfile.Id,
            UserRoleId: userData.UserRoleId,
            FirstName: userData.FirstName,
            LastName: userData.LastName,
            VerificationCode: userData.VerificationCode,
            Status: userData.Status,
            BranchId: userData.BranchId,
            PermissionSetId: userData.PermissionSetId,
            UpdatedOn: await common.getDate(),
            UpdatedBy: tokenData ? tokenData.UserId : null,
            IsActive: userData.IsActive
        };

        if (userData.IsUpdateUsername == true) {
            userObj.Username = username;
        }

        // update user profile
        await db.User.update(userObj, { where: { Id: userData.UserId }, transaction });

        return { status: HttpStatusCode.OK };
    } catch (error) {
        throw error;
    }
}



async function deleteUser(userData, tokenData = {}, transaction = null) {
    let userDataDeleted = await bulkDeleteUser([userData], tokenData, transaction);
    return {
        status: userDataDeleted.status,
        data: userDataDeleted.data,
    };
}

async function bulkDeleteUser(userDataList, tokenData = {}, transaction = null) {
    // New With Transaction
    let userObj = {
        IsDeleted: true,
        UpdatedOn: await common.getDate(),
        UpdatedBy: tokenData ? tokenData.UserId : null,
    };

    await db.UserProfile.update(userObj, { where: { Id: userDataList.map((i) => i.UserProfileId) }, transaction });
    await db.User.update(userObj, { where: { Id: userDataList.map((i) => i.UserId) }, transaction });

    return {
        status: HttpStatusCode.OK,
    };

    // Old
    // eslint-disable-next-line no-unreachable
    try {
        await userDataList.forEach(async (userData) => {
            // update req data obj for UserProfile
            let userProfileObj = {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
                UpdatedBy: tokenData ? tokenData.UserId : null,
            };
            // update user profile
            await db.UserProfile.update(userProfileObj, { where: { Id: userData.UserProfileId } });

            // update req data obj for User
            let userObj = {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
                UpdatedBy: tokenData ? tokenData.UserId : null,
            };
            // update user profile
            await db.User.update(userObj, { where: { Id: userData.UserId } });
        });

        // eslint-disable-next-line no-unreachable
        return {
            status: HttpStatusCode.OK,
        };
        // eslint-disable-next-line no-unreachable
    } catch (error) {
        return {
            status: HttpStatusCode.CONFLICT,
            data: constants.ERR_USER_DELETION,
        };
    }
}

async function GetAllUserByBranch(req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let matchCond = [{ IsDeleted: false }, { BranchId: Number(req.token.BranchId) }, { Id: { $ne: req.token.UserId } }];

        // filters
        if (req.body.UserId) req.body.UserIds = [req.body.UserId];
        if (req.body.UserRoleId) req.body.UserRoleIds = [req.body.UserRoleId];
        if (req.body.LocationId) req.body.LocationIds = [req.body.LocationId];
        if (req.body.BoardId) req.body.BoardIds = [req.body.BoardId];
        if (req.body.ClassId) req.body.ClassIds = [req.body.ClassId];
        if (req.body.SectionId) req.body.SectionIds = [req.body.SectionId];
        if (req.body.SubjectId) req.body.SubjectIds = [req.body.SubjectId];

        if (req.body.UserIds && req.body.UserIds.length > 0) {
            matchCond.push({ Id: { $in: req.body.UserIds } });
        }

        if (!req.body.UserRoleIds || req.body.UserRoleIds.length == 0) {
            req.body.UserRoleIds = enums.UserRole.enums.map((e) => e.value);
        } else {
            matchCond.push({ UserRoleId: { $in: req.body.UserRoleIds } });
        }

        // if admin userrole
        if (req.body.UserRoleIds.includes(enums.UserRole.Admin.value)) {
            if (req.body.LocationIds && req.body.LocationIds.length > 0) {
                let adminLocationData = await db.AdminLocationMapping.findAll({
                    where: {
                        LocationId: { $in: req.body.LocationIds },
                    },
                    include: [
                        {
                            model: db.Admin,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Admin.UserId'), 'UserId']],
                    },
                });
                matchCond.push({
                    $or: [
                        {
                            $and: [
                                { Id: { $in: adminLocationData.map((e) => e.dataValues.UserId) } },
                                { UserRoleId: enums.UserRole.Admin.value },
                            ],
                        },
                        {
                            UserRoleId: { $ne: enums.UserRole.Admin.value },
                        },
                    ],
                });
            }
        }

        // if faculty userrole
        if (req.body.UserRoleIds.includes(enums.UserRole.Faculty.value)) {
            if (req.body.LocationIds && req.body.LocationIds.length > 0) {
                let facultyLocationData = await db.FacultyLocationMapping.findAll({
                    where: {
                        LocationId: { $in: req.body.LocationIds },
                    },
                    include: [
                        {
                            model: db.Faculty,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Faculty.UserId'), 'UserId']],
                    },
                });
                matchCond.push({
                    $or: [
                        {
                            $and: [
                                { Id: { $in: facultyLocationData.map((e) => e.dataValues.UserId) } },
                                { UserRoleId: enums.UserRole.Faculty.value },
                            ],
                        },
                        {
                            UserRoleId: { $ne: enums.UserRole.Faculty.value },
                        },
                    ],
                });
            }
            if (req.body.ClassIds && req.body.ClassIds.length > 0) {
                let facultyClassData = await db.FacultyClassMapping.findAll({
                    where: {
                        ClassId: { $in: req.body.ClassIds },
                    },
                    include: [
                        {
                            model: db.Faculty,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Faculty.UserId'), 'UserId']],
                    },
                });
                matchCond.push({
                    $or: [
                        {
                            $and: [
                                { Id: { $in: facultyClassData.map((e) => e.dataValues.UserId) } },
                                { UserRoleId: enums.UserRole.Faculty.value },
                            ],
                        },
                        {
                            UserRoleId: { $ne: enums.UserRole.Faculty.value },
                        },
                    ],
                });
            }
            if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
                let facultySubjectData = await db.FacultySubjectMapping.findAll({
                    where: {
                        SubjectId: { $in: req.body.SubjectIds },
                    },
                    include: [
                        {
                            model: db.Faculty,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Faculty.UserId'), 'UserId']],
                    },
                });
                matchCond.push({
                    $or: [
                        {
                            $and: [
                                { Id: { $in: facultySubjectData.map((e) => e.dataValues.UserId) } },
                                { UserRoleId: enums.UserRole.Faculty.value },
                            ],
                        },
                        {
                            UserRoleId: { $ne: enums.UserRole.Faculty.value },
                        },
                    ],
                });
            }
        }

        // if student userrole
        if (req.body.UserRoleIds.includes(enums.UserRole.Student.value)) {
            let studentAcaMatchCond = [
                {
                    AcademicYearId: req.body.AcademicYearId ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
                    IsDeleted: false
                },
            ];
            let StudentCond;

            if (req.body.AcademicBranchId) {
                StudentCond = {
                    AcademicBranchId: Number(req.body.AcademicBranchId),
                };
            }

            if (req.body.LocationIds && req.body.LocationIds.length > 0) {
                studentAcaMatchCond.push({ LocationId: { $in: req.body.LocationIds } });
            }
            if (req.body.ClassIds && req.body.ClassIds.length > 0) {
                studentAcaMatchCond.push({ ClassId: { $in: req.body.ClassIds } });
            }
            if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
                let studentSubjData = await db.StudentAcademicYearSubjectMapping.findAll({
                    where: { SubjectId: { $in: req.body.SubjectIds } },
                });
                studentAcaMatchCond.push({ Id: { $in: studentSubjData.map((e) => e.StudentAcademicYearMappingId) } });
            }
            if (req.body.SectionIds && req.body.SectionIds.length > 0) {
                let studentSubjData = await db.StudentAcademicYearSectionMapping.findAll({
                    where: { SectionId: { $in: req.body.SectionIds } },
                });
                studentAcaMatchCond.push({ Id: { $in: studentSubjData.map((e) => e.StudentAcademicYearMappingId) } });
            }
            let studentData = await db.StudentAcademicYearMapping.findAll({
                where: studentAcaMatchCond,
                include: [
                    {
                        model: db.Student,
                        attributes: [],
                        where: StudentCond,
                    },
                ],
                attributes: {
                    include: [[Sequelize.literal('Student.UserId'), 'UserId']],
                },
            });
            matchCond.push({
                $or: [
                    {
                        $and: [{ Id: { $in: studentData.map((e) => e.dataValues.UserId) } }, { UserRoleId: enums.UserRole.Student.value }],
                    },
                    {
                        UserRoleId: { $ne: enums.UserRole.Student.value },
                    },
                ],
            });
        }

        // get user details
        let responseData = await db.User.findAll({
            where: matchCond,
            attributes: ['Id', 'FirstName', 'LastName', 'UserRoleId', [Sequelize.col('UserProfile.UserProfileImage'), 'UserProfileImage']],
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
            ],
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        return {
            status: HttpStatusCode.CONFLICT,
            data: constants.ERR_USER_DELETION,
        };
    }

}

async function GetAllBirthdayLists(req, res) {
    try {
        const dbUsers = await db.UserProfile.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId), // Replace with actual branchId variable
                Id: {
                    $ne: req.token.UserProfileId
                },
                BirthDate: { $eq: moment(new Date()).format('YYYY-MM-DD') }
            },
            attributes: ['Id', 'FirstName', 'LastName', 'MiddleName', 'UserRoleId', 'Email', 'BirthDate']
        });
        return res.json({
            data: dbUsers,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}


async function SendBirthdayWishes(req, res) {
    try {
        // check if institute has enabled whatsapp web
        // let dbInstitute, responseData;
        // if (req.headers.instituteid) {
        //     dbInstitute = await db.Institute.findOne({
        //         where: { Id: Number(req.headers.instituteid) },
        //         attributes: ['IsWhatsAppNotification'],
        //     });
        //     if (dbInstitute && dbInstitute.IsWhatsAppNotification != true) {
        //         return res.json({
        //             status: HttpStatusCode.CONFLICT,
        //             data: constants.ERR_CONTACT_ADMIN,
        //         });
        //     }
        // }

        let dbUsers = await db.User.findAll({
            where: {
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                    where: {
                        Id: { $in: req.body.UserProfileIds },
                        IsDeleted: false,
                    },
                },
            ],
        });

        dbUsers.forEach((data) => {
            var notificationData = {
                Title: notifications.BirthdayWish.Title,
                Module: notifications.BirthdayWish.Module,
                Description: common.replaceString(notifications.BirthdayWish.Body, {
                    '{{UserName}}': `${data.dataValues.FirstName} ${data.dataValues.LastName}`,
                    '{{BirthdayWisher}}': `${req.token.FirstName} ${req.token.LastName}`,
                }),
            };
            common.createNotification(
                req, // Request Object
                notificationData, // Notification Data
                notifications.BirthdayWish.Permissions, // Permissions
                notifications.BirthdayWish.Value, // Entity Name
                notifications.BirthdayWish.UserRoles, // UserRoles
                [data.Id], // UserIds
                [], // BoardIds
                [], // LocationIds
                [], // ClassIds
                [], // SectionIds
                [], // SubjectIds
                [] // StudentAcademicYearMappingIds
            );
        });

        //         let dataToSend = {
        //             EntityId: req.token.InstituteId,
        //         };
        //         dataToSend.WhatsAppMessageToSend = [];
        //         dbUsers.forEach((data) => {
        //             if (data.dataValues.ContactNumber) {
        //                 dataToSend.WhatsAppMessageToSend.push({
        //                     Number: data.dataValues.ContactNumber,
        //                     Message: `Happy Birthday to you ${data.dataValues.FirstName} ${data.dataValues.LastName}

        // Regards,
        // ${req.token.FirstName} ${req.token.LastName}`,
        //                 });
        //             }
        //         });
        // if (dataToSend.WhatsAppMessageToSend.length > 0) {
        //     common.apiRequest({
        //         method: 'POST',
        //         url: config.whatsAppWebApiEndpoint + 'sendWhatsAppMessage',
        //         headers: { 'content-type': 'application/json', eduwityApiKey: config.eduwityApiKey },
        //         body: dataToSend,
        //         json: true,
        //     });
        // }

        return res.json({
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

async function ManageUserSocialMedia(req, res) {
    try {
        let resMes = '';
        let objToManage = {
            Instagram: req.body.Instagram,
            Linkedin: req.body.Linkedin,
            Facebook: req.body.Facebook,
            Other: req.body.Other,
            BranchId: Number(req.token.BranchId),
            UserId: Number(req.token.UserId),
        };

        let auditAction = '';
        let userSocialMedia = await db.UserSocialMedia.findOne({
            where: {
                UserId: objToManage.UserId,
                BranchId: objToManage.BranchId,
            },
        });

        if (userSocialMedia) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted === true;

            await db.UserSocialMedia.update(objToManage, {
                where: {
                    Id: userSocialMedia.Id,
                    BranchId: objToManage.BranchId,
                },
            });

            resMes = objToManage.IsDeleted ? constants.USER_SOCIAL_MEDIA_DELETED : constants.USER_SOCIAL_MEDIA_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            await db.UserSocialMedia.create(objToManage);

            resMes = constants.USER_SOCIAL_MEDIA_CREATED;
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.UserSocialMedia,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

async function ManageUserSetting(req, res) {
    try {
        const dbUser = await db.User.findOne({
            where: {
                Id: Number(req.token.UserId),
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });
        if (!dbUser) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                data: dbUser,
                message: constants.ERR_NO_DATA_FOUND,
            });
        }

        const objData = {
            BirthDatePrivacy: req.body.BirthDatePrivacy == true ? true : false,
            ContactNumberPrivacy: req.body.ContactNumberPrivacy == true ? true : false,
        };
        dbUser.set(objData);

        await dbUser.save();

        auditLog.addAuditLogs(
            AuditModules.UserSetting,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: constants.USER_SETTING_UPDATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

async function GetUserSetting(req, res) {
    try {
        const dbUserSetting = await db.User.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
                Id: Number(req.token.UserId),
                IsDeleted: false
            },
            attributes: ['Id', 'ContactNumberPrivacy', 'BirthDatePrivacy'],
            order: [['CreatedOn', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.UserSetting,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbUserSetting,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function UserRestore(req, res) {
    try {
        const dbUser = await db.User.findOne({
            where: {
                Id: Number(req.token.UserId),
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });
        if (!dbUser) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                data: dbUser,
                message: constants.ERR_NO_DATA_FOUND,
            });
        }


        dbUser.set({ FirebaseToken: req.body.FirebaseToken, });

        await dbUser.save();

        auditLog.addAuditLogs(
            AuditModules.UserSetting,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: constants.USER_RESTORED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

// Get All User Session

async function GetUserSessions(req, res) {
    try {

        let page, limit;
        if(req.body.skip != null && req.body.take != null){
            page = parseInt(req.body.skip), 
            limit = parseInt(req.body.take)
        }

        let filter = { 
            _id: { $ne: req.token.SessionId },
        };

        // filter active and expired session
        if (req.body.isActive === true) {
            filter.$or = [
                { ExpireTime: null },
                { ExpireTime: { $gt: new Date() } }
            ];
        } else {
            filter.ExpireTime = { $ne: null, $lt: new Date() };
        }

        if (
            req.body.customFilters?.StartDate &&
            req.body.customFilters?.EndDate
        ) {
            const startDate = new Date(req.body.customFilters.StartDate);
            const endDate = new Date(req.body.customFilters.EndDate);
            endDate.setUTCHours(23, 59, 59, 999);

            filter.ActiveDate = { $gte: startDate, $lt: endDate };
        }

        // get user session
        const dbSessions = await UserSession.find(filter)
            .skip(page)
            .limit(limit)
            .sort({ActiveDate: -1});

        // user data
        const dbUser = await db.User.findAll({
            where: {
                Id: { $in: dbSessions.map((e) => e.UserId) }
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal("CONCAT(UserProfileIdData.FirstName, ' ', UserProfileIdData.LastName)"), 'UserName']
                ]
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: []
                }
            ],
            raw: true
        });

        // add userData in response
        const userData = {};
        dbUser.forEach(user => {
            userData[user.Id] = {
                Username: user.UserName,
                Email: user.Email,
                ContactNumber: user.ContactNumber,
                UserRoleId: user.UserRoleId
            };
        });

        const result = dbSessions.map(session => ({
            ...session.toObject(),
            ...(userData[session.UserId] || {})
        }));

        // count
        const totalSessions = await UserSession.countDocuments(filter);

        // create audit log
        auditLog.addAuditLogs(
            AuditModules.UserSession,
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
            data: result,
            total: totalSessions
        });

    } catch (error) {
        common.throwException(error, res);
    }
}

// Bulk Delete User-Session

async function BulkDeleteUserSessions(req, res) {
    try {

        await UserSession.deleteMany({
            _id: {
                $in: req.body.DataToDelete.map((e) => e._id)
            }
        })

        auditLog.addAuditLogs(
            AuditModules.UserSession,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            null
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.USER_SESSION_DELETE_SUCCESSFULLY,
        });

    } catch (error) {
        common.throwException(error, res);
    }
}

// Delete All User-Session

async function AllDeleteUserSessions(req, res) {
    try {

        await UserSession.deleteMany({
            _id: { $ne: req.token.SessionId }
        })

        auditLog.addAuditLogs(
            AuditModules.UserSession,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ALL_USER_SESSION_DELETE_SUCCESSFULLY,
        });

    } catch (error) {
        common.throwException(error, res);
    }
}

module.exports = {
    UpdateUserModuleTour,
    ManageUserSocialMedia,
    GetAllUserByBranch,
    createUser,
    bulkCreateUser,
    updateUser,
    deleteUser,
    bulkDeleteUser,
    SendBirthdayWishes,
    ManageUserSetting,
    GetUserSetting,
    UserRestore,
    GetAllBirthdayLists,
    GetUserSessions,
    BulkDeleteUserSessions,
    AllDeleteUserSessions
};
