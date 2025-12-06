var HttpStatusCode = require('http-status-codes');
var jwt = require('jsonwebtoken');
var permissionRouteMapping = require('./permission-route-mapping.json');
var planRouteMapping = require('./plan-route-mapping.json');
var constants = require('../constant');
var common = require('../utilities/common-function');
const enums = require('../enum');
const config = require('../config.json');
const db = require('../models');
const UserSessionDataModel = require('../mongoModels/UserSessionData');
const UserSession = require('../mongoModels/UserSession');

const { Sequelize } = require('sequelize');

async function validateUser(req, res, next) {
    try {
        // if using our API
        if (req.headers.eduwityapikey) {
            if (req.headers.eduwityapikey == config.eduwityApiKey) {
                next();
            } else {
                return res.status(HttpStatusCode.FORBIDDEN).json({
                    data: 'Invalid Eduwity API Key!',
                    status: HttpStatusCode.FORBIDDEN,
                });
            }
        }

        // if (!(req.get('host').includes('.bnspur.com') || req.get('host').includes('localhost:10000')))
        //     return res.status(HttpStatusCode.FORBIDDEN).json({
        //         data: 'Unauthorized Access!',
        //         status: HttpStatusCode.FORBIDDEN
        //     });
        let userData = {};
        let hasPermission = false;
        let reqRoute = req.originalUrl.split('/')[1];

        // token verification
        let bearerHeader = req.headers['authorization'];
        if (bearerHeader == undefined || bearerHeader == '' || bearerHeader == 'null' || bearerHeader == 'undefined' || !bearerHeader) {
            return res.status(HttpStatusCode.FORBIDDEN).json({
                data: 'No token provided!',
                status: HttpStatusCode.FORBIDDEN,
            });
        }
        let bearer = bearerHeader.split(' ');
        let bearerToken = bearer[0];
        if (bearerToken == undefined || bearerToken == '' || bearerToken == 'null' || bearerToken == 'undefined' || !bearerToken) {
            return res.status(HttpStatusCode.FORBIDDEN).json({
                data: 'No token provided!',
                status: HttpStatusCode.FORBIDDEN,
            });
        }
        const decoded = jwt.verify(bearerToken, constants.jwtConfig.secretKey);

        req.token = decoded;
        userData = decoded;

        const session = await UserSession.findById({
            _id: decoded.SessionId,
            DeletedOn: null,
            LogoutTime: null,
            // $or: [{ expireTime: { $gt: currentTime } }, { expireTime: null }],
          })

        if (!session) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({ data: 'Session Expired', status: HttpStatusCode.UNAUTHORIZED });
        }        

        await UserSession.updateOne(
            {_id: decoded.SessionId},
            {
                ActiveDate: await common.getDate(),
            },
            { upsert: true }
        );

        req.userSession = session;

        const EntityResponse = await getUserData(req, decoded, session);
        if (EntityResponse.Status !== HttpStatusCode.OK) {
            return res.status(EntityResponse.Status).json({
                data: EntityResponse.Data,
                status: EntityResponse.Status,
            });
        }

        if (EntityResponse && EntityResponse.CheckForEntity) {
            if (!EntityResponse?.Data) {
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    data: 'Unauthorized access!',
                    status: HttpStatusCode.UNAUTHORIZED,
                });
            }
            if (!EntityResponse?.Data?.IsActive) {
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    data: 'Your account is disabled. Please contact admin!',
                    status: HttpStatusCode.UNAUTHORIZED,
                });
            }
        }

        // get session data
        let sessionData = {};
        if (userData.UserRoleId != enums.UserRole.SuperAdmin.value)
            sessionData = (await UserSessionDataModel.findOne({ UserId: userData.UserId })) ?? {};

        // roles and permission
        if (
            userData.UserRoleId == enums.UserRole.SuperAdmin.value ||
            userData.UserRoleId == enums.UserRole.Institute.value ||
            userData.UserRoleId == enums.UserRole.Branch.value
        ) {
            hasPermission = true;
        } else {
            let moduleRouteData = [];
            await permissionRouteMapping.forEach((data) => {
                if (data.readRoutes.includes(reqRoute) || data.writeRoutes.includes(reqRoute)) {
                    moduleRouteData.push(data);
                }
            });
            // req.userAccess = sessionData.AccessJson;
            // if (moduleRouteData.length > 0)
            //     req.userAccess.forEach((data) => {
            //         let moduleRoute = moduleRouteData.find((m) => m.module.replace(/\s/g, '') == data.label.replace(/\s/g, ''));
            //         if (moduleRoute) {
            //             if ((data.access == 'r' && moduleRoute.readRoutes.includes(reqRoute)) || data.access == 'w') {
            //                 hasPermission = true;
            //             }
            //         }
            //     });
            // else hasPermission = true;
        }
        // if (!hasPermission)
        //     return res.status(HttpStatusCode.UNAUTHORIZED).json({
        //         data: 'Access Denied!',
        //         status: HttpStatusCode.UNAUTHORIZED,
        //     });

        // validate plan
        let isPlanValid = false;
        if (userData.UserRoleId == enums.UserRole.SuperAdmin.value) {
            isPlanValid = true;
        } else {
            req.token.PlanPriceData = sessionData.PlanPriceData;
            // check for API permission
            let moduleRouteData = [];
            await planRouteMapping.forEach((data) => {
                if (data.routes.includes(reqRoute)) {
                    moduleRouteData.push(data);
                }
            });
            if (moduleRouteData.length > 0 && sessionData?.PlanData?.IsFreePlan != true)
                sessionData?.PlanData?.FeaturesJson?.forEach((data) => {
                    let moduleRoute = moduleRouteData.find((m) => m.module.replace(/\s/g, '') == data.module.replace(/\s/g, ''));
                    if (moduleRoute) isPlanValid = true;
                });
            else isPlanValid = true;
            // check if plan expired
            // eslint-disable-next-line no-unused-vars
            if (sessionData.PlanExpireOn < (await common.getDate())) isPlanValid = false;
        }

        // if (!isPlanValid) {
        //     return res.status(HttpStatusCode.UNAUTHORIZED).json({
        //         data: constants.ERR_UPGRADE_PLAN,
        //         status: HttpStatusCode.UNAUTHORIZED,
        //     });
        // }

        next();
    } catch (err) {
        return res.status(HttpStatusCode.UNAUTHORIZED).json({
            data: 'Invalid Session!', 
            status: HttpStatusCode.UNAUTHORIZED,
        });
        // return common.throwException(err, res);
    }
}

async function getUserData(req, decoded, session) {
    // var EntityData;
    var payload = {
        UserRoleId: decoded.UserRoleId,
        AcademicYearId: decoded.AcademicYearId,
        BranchId: decoded.BranchId,
        InstituteId: decoded.InstituteId,
        InstituteName: null,
        UserProfileId: null,
        SessionId: session._id,
        UserId: null,
        StudentAcademicYearMappingId: decoded.StudentAcademicYearMappingId,
        ClassId: null,
        FirstName: null,
        LastName: null,
        Email: null,
        ContactNumber: null,
        ClassTeacherOfClassId: null,
        IsClassTeacher: null,
        ClassTeacherOfSectionId: null,
        PermissionSetId: null,
        IsActive: false,
        PrincipalId: null,
        AdminId: null,
        FacultyId: null,
        StudentId: null,
        ParentId: null,
        StudentUserId: null,
        StudentUserProfileId: null,
        UserProfileImage: null
    };
    const dbUser = await db.User.findOne({
        attributes: ['Id', 'FirstName', 'LastName', 'ModuleTourJson', 'UserProfileId', 'PermissionSetId', 'IsActive'],
        where: {
            Id: session.UserId,
            IsDeleted: false,
        },
    });

    if (!dbUser) {
        return {
            Status: HttpStatusCode.UNAUTHORIZED,
            Data: 'Unauthorized access',
        };
    }
    payload.UserProfileId = dbUser.UserProfileId;
    payload.PermissionSetId = dbUser.PermissionSetId;
    payload.UserId = dbUser.Id;
    var EntityData = dbUser.toJSON();
    var CheckForEntity = false;
    if (decoded.UserRoleId === enums.UserRole.Institute.value) {
        EntityData = await db.Institute.findOne({
            attributes: [
                'Id',
                'Name',
                [Sequelize.col('UserProfile.Email'), 'Email'],
                [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
            ],
            where: {
                Id: decoded.InstituteId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfile',
                    attributes: [],
                },
            ],
            raw: true,
        });
        EntityData.IsActive = true;
        CheckForEntity = true;
    }else if (decoded.UserRoleId === enums.UserRole.Principal.value) {
        EntityData = await db.Principal.findOne({
            attributes: [
                'Id',
                'FirstName',
                'LastName',
                // 'IsActive',
                [Sequelize.col('UserProfile.Email'), 'Email'],
                [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
            ],
            where: {
                // Id: decoded.PrincipalId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.User,
                    as: 'User',
                    attributes: [],
                    where: {
                        Id: session.UserId,
                    }
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfile',
                    attributes: [],
                },
            ],
            raw: true,
        });
        payload.PrincipalId = EntityData.Id
        EntityData.IsActive = dbUser.IsActive;
        CheckForEntity = true;
    } else if (decoded.UserRoleId === enums.UserRole.Admin.value) {
        EntityData = await db.Admin.findOne({
            attributes: [
                'Id',
                'FirstName',
                'LastName',
                // 'IsActive',
                [Sequelize.col('UserProfile.Email'), 'Email'],
                [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
            ],

            where: {
                // Id: decoded.AdminId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfile',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'User',
                    attributes: [],
                    where: {
                        Id: session.UserId,
                    }
                },
            ],
            raw: true,
        });
        payload.AdminId = EntityData.Id
        EntityData.IsActive = dbUser.IsActive;
        CheckForEntity = true;
    } else if (decoded.UserRoleId === enums.UserRole.Faculty.value) {
        EntityData = await db.Faculty.findOne({
            attributes: [
                'Id',
                'FirstName',
                'LastName',
                // 'IsActive',
                'ClassTeacherOfClassId',
                'ClassTeacherOfSectionId',
                'IsClassTeacher',
                [Sequelize.col('UserProfile.Email'), 'Email'],
                [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
            ],

            where: {
                // Id: decoded.FacultyId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfile',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'User',
                    attributes: [],
                    where: {
                        Id: session.UserId,
                    }
                },
            ],
            raw: true,
        });
        payload.FacultyId = EntityData.Id;
        payload.ClassTeacherOfClassId = EntityData.ClassTeacherOfClassId;
        payload.ClassTeacherOfSectionId = EntityData.ClassTeacherOfSectionId;
        payload.IsClassTeacher = EntityData.IsClassTeacher;
        EntityData.IsActive = dbUser.IsActive;
        CheckForEntity = true;
    } else if (decoded.UserRoleId === enums.UserRole.Driver.value) {
        EntityData = await db.Driver.findOne({
            attributes: [
                'Id',
                'FirstName',
                'LastName',
                // 'IsActive',
                [Sequelize.col('UserProfile.Email'), 'Email'],
                [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
            ],

            where: {
                Id: decoded.DriverId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfile',
                    attributes: [],
                },
            ],
            raw: true,
        });
        EntityData.IsActive = dbUser.IsActive;
        CheckForEntity = true;
     } else if (decoded.UserRoleId === enums.UserRole.Student.value) {
        EntityData = await db.StudentAcademicYearMapping.findOne({
            attributes: [
                'Id',
                'ClassId',
                'LocationId',
                [Sequelize.col('Student.FirstName'), 'FirstName'],
                [Sequelize.col('Student.Id'), 'StudentId'],
                [Sequelize.col('Student.LastName'), 'LastName'],
                [Sequelize.col('Student.UserProfile.Email'), 'Email'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                'IsActive',
            ],
            where: {
                // StudentId: decoded.StudentId,
                Id: decoded.StudentAcademicYearMappingId,
                AcademicYearId: decoded.AcademicYearId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.Student,
                    as: 'Student',
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                        },
                    ],
                },
            ],
            raw: true,
        });        
        payload.StudentId = EntityData.StudentId;
        payload.StudentAcademicYearMappingId = EntityData.Id;
        payload.ClassId = EntityData.ClassId;
        payload.LocationId = EntityData.LocationId;
        CheckForEntity = true;
    } else if (decoded.UserRoleId === enums.UserRole.Parent.value) {
        const dbParent = await db.Parent.findOne({
            where: {
                UserId: session.UserId,
                IsDeleted: false,
            },
            raw: true,
        });

        if (!dbParent) {
            return {
                Data: 'Invalid Parent Token.',
                Status: HttpStatusCode.UNAUTHORIZED,
            };
        }

        if (!['/switchStudentProfile', '/studentByParent', '/getPermissionSetById/', '/SwitchProfile', '/getUserProfileDetails', '/getPermissionByToken', '/resetPasswordAfterFirstLogin'].includes(req.originalUrl)) {            
            if (!decoded?.StudentAcademicYearMappingId) {
                return {
                    Data: 'Invalid Token.',
                    Status: HttpStatusCode.UNAUTHORIZED,
                };
            }

            const dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
                where: {
                    Id: decoded.StudentAcademicYearMappingId,
                    IsDeleted: false,
                },
                include: [
                    {
                        model: db.Student,
                        attributes: ['Id', 'BranchId', 'UserId', 'UserProfileId'],
                        include: [
                            {
                                model: db.Branch,
                                attributes: ['Id', 'InstituteId'],
                                include: [
                                    {
                                        model: db.Institute,
                                        attributes: ['Id', 'Name'],
                                    },
                                ],
                            },
                            {
                                model: db.Parent,
                                attributes: ['Id', 'Image'],
                            },
                        ],
                    },
                ],
                raw: true,
                nest: true,
            });

            if (!dbStudentAcademicYearMapping) {
                return {
                    Status: HttpStatusCode.UNAUTHORIZED,
                    Data: 'Unauthorized access',
                };
            }
            payload.ClassId = dbStudentAcademicYearMapping.ClassId;
            payload.StudentAcademicYearMappingId = decoded.StudentAcademicYearMappingId;
            payload.StudentUserId = dbStudentAcademicYearMapping.Student.UserId;
            payload.StudentId = dbStudentAcademicYearMapping.StudentId;
            payload.StudentUserProfileId = dbStudentAcademicYearMapping.Student.UserProfileId;
            payload.UserRoleId = enums.UserRole.Student.value;
            payload.UserProfileImage = dbStudentAcademicYearMapping?.Student?.Parent?.Image
                ? dbStudentAcademicYearMapping?.Student?.Parent?.Image
                : null
        }
        payload.ParentId = dbParent.Id
        EntityData = dbParent;
        EntityData.IsActive = true;
        CheckForEntity = true;
    }


    if (EntityData) {
        req.EntityData = EntityData;
        payload.IsActive = CheckForEntity ? EntityData.IsActive : true;
        payload.FirstName = EntityData.FirstName || dbUser.FirstName;
        payload.LastName = EntityData.LastName || dbUser.LastName;
        payload.ContactNumber = EntityData?.ContactNumber || EntityData?.Mobile || null;
        payload.Email = EntityData?.Email ? EntityData.Email : null;
        req.user = dbUser;
    }
    req.token = payload;

    return {
        CheckForEntity,
        Data: EntityData,
        Status: HttpStatusCode.OK,
    };
}

module.exports = validateUser;
