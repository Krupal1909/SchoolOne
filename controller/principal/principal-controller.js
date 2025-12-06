const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const userController = require('../user/user-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');

const principalModel = {
    Gender: 'required',
    FirstName: 'required',
    LastName: 'required',
    Email: 'required',
    ContactNumber: 'required',
    PermissionSetId: 'required',
};

const qualificationModel = {
    Name: 'required',
};

// create, update and delete - Principal
exports.ManagePrincipal = async function (req, res) {
    const { transaction } = await common.startTransaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, principalModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const mobileEmailStudentUniqueFields = {
            model: db.UserProfile.name,
            exclude: req?.body?.UserProfileId ? [req?.body?.UserProfileId] : [],
            condition: {
                UserRoleId: { [Op.in]: [enums.UserRole.Principal.value] },
                BranchId: req.token.BranchId,
            },
            fields: [
                {
                    field: 'ContactNumber',
                    value: req.body.ContactNumber.toLowerCase(),
                    name: 'ContactNumber',
                },
                {
                    field: 'Email',
                    value: req.body.Email.toLowerCase(),
                    name: 'Email',
                },
            ],
        };

        const mobileEmailResponse = await common.checkUniqueFields(mobileEmailStudentUniqueFields, transaction);

        if (mobileEmailResponse && mobileEmailResponse.status != HttpStatusCode.OK) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: mobileEmailResponse?.message || 'Some fields already exists.',
                fields: mobileEmailResponse?.fields,
            });
        }

        // create object from request data
        req.body.UserRoleId = enums.UserRole.Principal.value;
        req.body.BranchId = Number(req.token.BranchId);
        let objToManage = new Object({
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,
            QualificationId: req.body.QualificationId,
            BranchId: req.body.BranchId,
            // IsActive: req.body.IsActive,
        });

        if (req?.body?.Password) {
            req.body.IsAgreeToTerms = true;
            req.body.Status = enums.UserStatus.Activated.value;
        }

        // it will update existing record
        let resMes, auditAction, userName;
        if (req.body.Id) {
            //update user tables
            let userUpdated = await userController.updateUser(req.body, req.token, transaction);
            if (userUpdated.status != HttpStatusCode.OK) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: userUpdated.status,
                    data: userUpdated.data,
                });
            }

            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            // validate data before delete
            if (objToManage.IsDeleted) {
                await userController.deleteUser(req.body, req.token, transaction);
            }

            await db.Principal.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.PRINCIPAL_DELETED : constants.PRINCIPAL_UPDATED;
        }

        // it will create new record
        else {
            //create user tables
            let userCreated = await userController.createUser(req.body, req.token, transaction);
            if (userCreated.status == HttpStatusCode.OK) {
                objToManage.UserProfileId = userCreated.data.UserProfileId;
                objToManage.UserId = userCreated.data.UserId;
            } else {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: userCreated.status,
                    data: userCreated.data,
                });
            }

            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            var createPrincipal = await db.Principal.create(objToManage, { transaction });

            // update setup assistant data
            if (req.body.IsUpdateSetupAssistant)
                await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Principal', transaction);
            const dbUser = await db.User.findOne({
                where: {
                    Id: createPrincipal?.UserId,
                    IsDeleted: false,
                },
                transaction,
            });
            userName = dbUser.Username;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.PRINCIPAL_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Principal,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.FirstName + ' ' + objToManage.LastName
        );

        await common.commitTransaction(transaction);
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
            Username: userName,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// delete - Principal
exports.DeletePrincipal = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        const dbPrincipal = await db.Principal.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        if (!dbPrincipal) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: constants.PRINCIPAL_NOT_FOUND,
            });
        }
        let currentDate = await common.getDate();
        let objToManage = {
            IsDeleted: true,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };

        dbPrincipal.set(objToManage);
        await dbPrincipal.save({
            transaction,
        });
        await userController.deleteUser(
            {
                UserId: dbPrincipal.UserId,
                UserProfileId: dbPrincipal.UserProfileId,
            },
            req.token,
            transaction
        );
        let auditAction = enums.AuditAction.Deleted.key;
        let resMes = constants.PRINCIPAL_DELETED;

        auditLog.addAuditLogs(
            AuditModules.Principal,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbPrincipal.FirstName + ' ' + dbPrincipal.LastName
        );

        await common.commitTransaction(transaction);
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// update status
exports.UpdateStatusPrincipal = async function (req, res) {
    try {
        const dbPrincipal = await db.Principal.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            include: {
                model: db.User
            }
        });

        if (!dbPrincipal) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: constants.PRINCIPAL_NOT_FOUND,
            });
        }

        let currentDate = await common.getDate();
        let objToManage = {
            // IsActive: !dbPrincipal.IsActive,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };
        dbPrincipal.set(objToManage);
        await dbPrincipal.save();

        dbPrincipal.User.set( {
            IsActive: req.body.IsActive,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        });
        await dbPrincipal.User.save();

        let auditAction = enums.AuditAction.Updated.key;
        let resMes = constants.PRINCIPAL_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.Principal,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbPrincipal.FirstName + ' ' + dbPrincipal.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Principal for listing and dropdown
exports.GetAllPrincipal = async function (req, res) {
    try {
        var nameFilter = {};

        let statusCond = {
            IsActive: true,
        };
        if (req.body?.IsActive == false) statusCond.IsActive = false;

        if (req?.body?.customFilters?.Name && req?.body?.customFilters?.Name?.length > 0) {
            nameFilter = {
                $or: [
                    { FirstName: { $like: '%' + req.body.customFilters.Name + '%' } },
                    { LastName: { $like: '%' + req.body.customFilters.Name + '%' } },
                ],
            };
        }

        let skip, take;
        if (req?.body?.state?.skip && req?.body?.state?.take) {
            skip = parseInt(req.body.state.skip);
            take = parseInt(req.body.state.take);
        }

        let responseData = await db.Principal.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // ...statusCond,
                ...nameFilter,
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
                    [Sequelize.literal('UserProfileIdData.BaseSalary'), 'BaseSalary'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.literal('UserIdData.IsActive'), 'IsActive'],
                    [Sequelize.literal('QualificationIdData.Name'), 'QualificationName'],
                ],
                exclude: ['IsActive'],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    where: statusCond
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
                {
                    model: db.Qualification,
                    as: 'QualificationIdData',
                    attributes: [],
                },
            ],
            ...(take !== undefined && { limit: take }),
            ...(skip !== undefined && { offset: skip }),
        });

        // hide confidential user data
        // responseData.rows = await common.hideConfidentialData(req.userAccess, responseData.rows)

        // save grid filters
        common.saveGridFilters(constants.GRID_PRINCIPAL, req.body, req.token.UserId);

        auditLog.addAuditLogs(
            AuditModules.Principal,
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

// get all Principal for InstituteDetails Mobile api
exports.GetAllPrincipalForInstituteDetails = async function (req, res) {
    try {
        let statusCond = {
            IsActive: true,
        };
        if (req.body?.IsActive == false) statusCond.IsActive = false;

        let responseData = await db.Principal.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // ...statusCond,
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
                    [Sequelize.literal('UserProfileIdData.BaseSalary'), 'BaseSalary'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.literal('QualificationIdData.Name'), 'QualificationName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    where: statusCond
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
                {
                    model: db.Qualification,
                    as: 'QualificationIdData',
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Principal,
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

// get Principal by Id for edit
exports.GetPrincipalById = async function (req, res) {
    try {
        let responseData = await db.Principal.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.UserRoleId'), 'UserRoleId'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.AddressLine2'), 'AddressLine2'],
                    [Sequelize.literal('UserProfileIdData.NamePrefix'), 'NamePrefix'],
                    [Sequelize.literal('UserProfileIdData.MiddleName'), 'MiddleName'],
                    [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
                    [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
                    [Sequelize.literal('UserProfileIdData.Age'), 'Age'],
                    [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
                    [Sequelize.literal('UserProfileIdData.BaseSalary'), 'BaseSalary'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.literal('QualificationIdData.Name'), 'QualificationName'],
                    [Sequelize.literal('UserProfileIdData.BloodGroup'), 'BloodGroup'],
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
                },
                {
                    model: db.Qualification,
                    as: 'QualificationIdData',
                    attributes: [],
                },
            ],
            raw: true,
            nest: true,
        });

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        responseData.InstituteName = dbInstitute.Name;

        // hide confidential user data
        // responseData = await common.hideConfidentialData(req.userAccess, responseData)

        auditLog.addAuditLogs(
            AuditModules.Principal,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.FirstName + ' ' + responseData.LastName,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create, update and delete - Qualification
exports.ManageQualification = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        // validate request data
        let { isValidate, validationError } = await validator(req.body, qualificationModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Qualification);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            // validate data before delete
            if (objToManage.IsDeleted) {
                let dbAssociatePrincipal = await common.getAssociatedData(
                    constants.TABLE_Principal,
                    { QualificationId: req.body.Id },
                    Number(req.token.BranchId)
                );
                let dbAssociateAdmin = await common.getAssociatedData(
                    constants.TABLE_Admin,
                    { QualificationId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbAssociatePrincipal.length > 0 || dbAssociateAdmin.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.ERR_QUALIFICATION_ASSOCIATE,
                    });
                }
            }

            await db.Qualification.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.QUALIFICATION_DELETED : constants.QUALIFICATION_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.Qualification.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.QUALIFICATION_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Qualification,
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

// get all qualifications for listing and dropdown
exports.GetAllQualification = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.Qualification.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Name', 'Id'],
        });

        auditLog.addAuditLogs(
            AuditModules.Qualification,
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

// get Qualification by Id
exports.GetQualificationById = async function (req, res) {
    try {
        let responseData = await db.Qualification.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        // let tokenData = await common.getTokenData(req);
        auditLog.addAuditLogs(
            AuditModules.Qualification,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.getAllUserCount = async function (req, res) {
    try {
        let academicYearCond = {
            IsDeleted: false,
            IsActive: true,
            // AcademicYearId: Number(req.token.AcademicYearId),
        };
        var dbPrincipal, dbFaculty, dbAdmin, dbStudent;
        if (req.token.UserRoleId <= enums.UserRole.Principal.value) {
            dbPrincipal = await db.Principal.count({
                where: {
                    IsDeleted: false,
                    // IsActive: true,
                    BranchId: Number(req.token.BranchId),
                },
                include: {
                    model: db.User,
                    where: {
                        IsActive : true,
                        IsDeleted: false
                    }
                }
            });

            dbAdmin = await db.Admin.count({
                where: {
                    IsDeleted: false,
                    // IsActive: true,
                    BranchId: Number(req.token.BranchId),
                },
                include: {
                    model: db.User,
                    where: {
                        IsActive : true,
                        IsDeleted: false
                    }
                }
            });

            dbFaculty = await db.Faculty.count({
                where: {
                    IsDeleted: false,
                    // IsActive: true,
                    BranchId: Number(req.token.BranchId),
                },
                include: {
                    model: db.User,
                    where: {
                        IsActive : true,
                        IsDeleted: false
                        
                    }
                }
            });

            dbStudent = await db.Student.count({
                where: {
                    IsDeleted: false,
                    BranchId: Number(req.token.BranchId),
                },
                include: [
                    {
                        model: db.StudentAcademicYearMapping,
                        as: 'StudentAcademicYearMappings',
                        attributes: [],
                        where: academicYearCond,
                    },
                ],
            });
        } else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            // get admin locations
            let adminLocationIds = (
                await db.AdminLocationMapping.findAll({
                    where: {
                        AdminId: req.token.AdminId,
                    },
                    attributes: ['LocationId'],
                })
            ).map((ele) => ele.LocationId);
            academicYearCond.LocationId = {
                $in: adminLocationIds,
            };
            dbAdmin = await db.Admin.count({
                where: {
                    IsDeleted: false,
                    // IsActive: true,
                    BranchId: Number(req.token.BranchId),
                },
                include: {
                    model: db.User,
                    where: {
                        IsActive : true,
                        IsDeleted: false
                    }
                }
            });

            dbFaculty = await db.Faculty.count({
                where: {
                    IsDeleted: false,
                    // IsActive: true,
                    BranchId: Number(req.token.BranchId),
                },
                include: {
                    model: db.User,
                    where: {
                        IsActive : true,
                        IsDeleted: false
                    }
                }
            });

            dbStudent = await db.Student.count({
                where: {
                    IsDeleted: false,
                    BranchId: Number(req.token.BranchId),
                },
                include: [
                    {
                        model: db.StudentAcademicYearMapping,
                        as: 'StudentAcademicYearMappings',
                        attributes: [],
                        where: academicYearCond,
                    },
                ],
            });
        } else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            // get faculty classes
            let facultyClassIds = (
                await db.FacultyClassMapping.findAll({
                    where: {
                        FacultyId: req.token.FacultyId,
                    },
                    attributes: ['ClassId'],
                })
            ).map((ele) => ele.ClassId);
            academicYearCond.ClassId = {
                $in: facultyClassIds,
            };

            // get faculty locations
            let facultyLocationIds = (
                await db.FacultyLocationMapping.findAll({
                    where: {
                        FacultyId: req.token.FacultyId,
                    },
                    attributes: ['LocationId'],
                })
            ).map((ele) => ele.LocationId);
            academicYearCond.LocationId = {
                $in: facultyLocationIds,
            };

            dbFaculty = await db.Faculty.count({
                where: {
                    IsDeleted: false,
                    // IsActive: true,
                    BranchId: Number(req.token.BranchId),
                },
                include: {
                    model: db.User,
                    where: {
                        IsActive : true,
                        IsDeleted: false   
                    }
                }
            });

            dbStudent = await db.Student.count({
                where: {
                    IsDeleted: false,
                    BranchId: Number(req.token.BranchId),
                },
                include: [
                    {
                        model: db.StudentAcademicYearMapping,
                        as: 'StudentAcademicYearMappings',
                        attributes: [],
                        where: academicYearCond,
                    },
                ],
            });
        }

        var responseData = {
            PrincipalCount: dbPrincipal,
            FacultyCount: dbFaculty,
            AdminCount: dbAdmin,
            Student: dbStudent,
        };
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
