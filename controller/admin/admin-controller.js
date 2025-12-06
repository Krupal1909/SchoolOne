const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const userController = require('../user/user-controller.js');
const { parsePhoneNumberFromString } = require('libphonenumber-js');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');

const adminModel = {
    FirstName: 'required',
    LastName: 'required',
    Email: 'required',
    ContactNumber: 'required',
    PermissionSetId: 'required',
};

const departmentalWorkModel = {
    Name: 'required',
};

// create, update and delete - Admin
exports.ManageAdmin = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, adminModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const mobileEmailStudentUniqueFields = {
            model: db.UserProfile.name,
            exclude: req?.body?.UserProfileId ? [req?.body?.UserProfileId] : [],
            condition: {
                UserRoleId: { [Op.in]: [enums.UserRole.Admin.value] },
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
        const mobileEmailResponse = await common.checkUniqueFields(mobileEmailStudentUniqueFields);

        if (mobileEmailResponse && mobileEmailResponse.status != HttpStatusCode.OK) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: mobileEmailResponse?.message || 'Some fields already exists.',
                fields: mobileEmailResponse?.fields,
            });
        }

        // create object from request data
        req.body.UserRoleId = enums.UserRole.Admin.value;
        req.body.BranchId = Number(req.token.BranchId);
        let objToManage = new Object({
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,
            QualificationId: req.body.QualificationId,
            DepartmentalWorkId: req.body.DepartmentalWorkId,
            BranchId: Number(req.token.BranchId),
            // IsActive: req.body.IsActive,
            IdCardNumber: req.body.IdCardNumber,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            //update user tables
            let userUpdated = await userController.updateUser(req.body, req.token);
            if (userUpdated.status != HttpStatusCode.OK) {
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
                await userController.deleteUser(req.body, req.token);
            }

            await db.Admin.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            await updateMappingEntries(req.body, res);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.ADMIN_DELETED : constants.ADMIN_UPDATED;
        }

        // it will create new record
        else {
            //create user tables
            let userCreated = await userController.createUser(req.body, req.token);
            if (userCreated.status == HttpStatusCode.OK) {
                objToManage.UserProfileId = userCreated.data.UserProfileId;
                objToManage.UserId = userCreated.data.UserId;
            } else {
                return res.json({
                    status: userCreated.status,
                    data: userCreated.data,
                });
            }

            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbAdmin = await db.Admin.create(objToManage);
            req.body.AdminId = dbAdmin.Id;
            await updateMappingEntries(req.body, res);

            // update setup assistant data
            if (req.body.IsUpdateSetupAssistant) await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Admin');

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.ADMIN_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Admin,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.FirstName + ' ' + objToManage.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function updateMappingEntries(reqBody, res) {
    // if faculty deleted
    if (reqBody.IsDeleted) {
        await db.AdminLocationMapping.destroy({
            where: {
                AdminId: reqBody.Id,
            },
        });
        return true;
    }

    // destroy location mapping which deleted
    if (reqBody.Id) {
        reqBody.LocationIdsRemoved = reqBody.LocationData.filter((e) => !reqBody.LocationIds.includes(e.LocationId))?.map(
            (i) => i.LocationId
        );
        if (reqBody.LocationIdsRemoved?.length > 0) {
            await db.AdminLocationMapping.destroy({
                where: {
                    AdminId: reqBody.Id,
                    LocationId: { $in: reqBody.LocationIdsRemoved },
                },
            });
        }
        reqBody.LocationIds = reqBody.LocationIds.filter((e) => !reqBody.LocationData.map((f) => f.LocationId).includes(e));
    }

    // create location mapping entries
    let locationDataToInsert = reqBody.LocationIds.map(
        (m) =>
            new Object({
                AdminId: reqBody.Id ?? reqBody.AdminId,
                LocationId: m,
            })
    );
    await db.AdminLocationMapping.bulkCreate(locationDataToInsert);

    return true;
}

// delete - Admin
exports.DeleteAdmin = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        const dbAdmin = await db.Admin.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        if (!dbAdmin) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: constants.ADMIN_NOT_FOUND,
            });
        }

        let currentDate = await common.getDate();
        let objToManage = {
            IsDeleted: true,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };

        dbAdmin.set(objToManage);
        await dbAdmin.save({
            transaction,
        });
        await userController.deleteUser(
            {
                UserId: dbAdmin.UserId,
                UserProfileId: dbAdmin.UserProfileId,
            },
            req.token,
            transaction
        );

        let auditAction = enums.AuditAction.Deleted.key;
        let resMes = constants.ADMIN_DELETED;

        auditLog.addAuditLogs(
            AuditModules.Admin,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbAdmin.FirstName + ' ' + dbAdmin.LastName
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

// update status
exports.UpdateStatusAdmin = async function (req, res) {
    try {
        const dbAdmin = await db.Admin.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            include: {
                model: db.User,
            }
        });

        if (!dbAdmin) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: constants.ADMIN_NOT_FOUND,
            });
        }

        let currentDate = await common.getDate();
        let objToManage = {
            // IsActive: !dbAdmin.IsActive,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };

        dbAdmin.set(objToManage);
        await dbAdmin.save();

        dbAdmin.User.set( {
            IsActive: req.body.IsActive,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        });
        await dbAdmin.User.save();

        let auditAction = enums.AuditAction.Updated.key;
        let resMes = constants.ADMIN_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.Admin,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbAdmin.FirstName + ' ' + dbAdmin.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Admin for listing and dropdown
exports.GetAllAdmin = async function (req, res) {
    try {
        var nameFilter = {};

        let statusCond = {
            IsActive: true,
        };
        if (req.body?.customFilters?.IsActive == false) statusCond.IsActive = false;

        if (req?.body?.customFilters?.Name && req?.body?.customFilters?.Name?.length > 0) {
            const name = req.body.customFilters.Name.trim();
            const [first, last] = name.split(' ');

            nameFilter = {
                $or: [
                    { FirstName: { $like: `%${name}%` } },
                    { LastName: { $like: `%${name}%` } },
                    {
                        $and: [{ FirstName: { $like: `%${first}%` } }, { LastName: { $like: `%${last ?? ''}%` } }],
                    },
                ],
            };
        }

        let skip, take;
        if (req?.body?.state?.skip && req?.body?.state?.take) {
            skip = parseInt(req.body.state.skip);
            take = parseInt(req.body.state.take);
        }

        let responseData = await db.Admin.findAndCountAll({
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
                    [Sequelize.literal('DepartmentalWorkIdData.Name'), 'DepartmentalWorkName'],
                ],
                exclude: ['IsActive'],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    where : statusCond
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
                {
                    model: db.DepartmentalWork,
                    as: 'DepartmentalWorkIdData',
                    attributes: [],
                },
            ],
            ...(take !== undefined && { limit: take }),
            ...(skip !== undefined && { offset: skip }),
        });

        // get location data
        let adminLocations = await db.AdminLocationMapping.findAll({
            where: {
                AdminId: { $in: responseData.rows.map((e) => e.Id) },
            },
            attributes: {
                include: [[Sequelize.literal('LocationIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Location,
                    as: 'LocationIdData',
                    attributes: [],
                },
            ],
        });

        // set location data to admin
        responseData.rows.forEach((data) => {
            data.dataValues.LocationData = adminLocations.filter((e) => e.AdminId == data.Id);
            data.dataValues.LocationIds = data.dataValues.LocationData.map((e) => e.LocationId);

            // apply grid filters
            // if (req.body.LocationIds && req.body.LocationIds.length > 0) {
            //     data.dataValues.IsFiltered = false
            //     data.dataValues.LocationIds.forEach(e => {
            //         if (req.body.LocationIds.includes(e)) {
            //             data.dataValues.IsFiltered = true;
            //             return;
            //         }
            //     })
            // }
        });

        // responseData.rows = responseData.rows.filter(e => e.dataValues.IsFiltered)

        // hide confidential user data
        // responseData.rows = await common.hideConfidentialData(req.userAccess, responseData.rows)

        // save grid filters
        common.saveGridFilters(constants.GRID_ADMIN, req.body, req.token.UserId);

        auditLog.addAuditLogs(
            AuditModules.Admin,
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

// get Admin by Id for edit
exports.GetAdminById = async function (req, res) {
    try {
        var responseData = await db.Admin.findOne({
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
                    [Sequelize.literal('DepartmentalWorkIdData.Name'), 'DepartmentalWorkName'],
                    [Sequelize.literal('UserProfileIdData.BloodGroup'), 'BloodGroup'],
                    [Sequelize.literal('AdminLocationMappings.LocationId'), 'LocationId'],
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
                {
                    model: db.DepartmentalWork,
                    as: 'DepartmentalWorkIdData',
                    attributes: [],
                },
                {
                    model: db.AdminLocationMapping,
                    as: 'AdminLocationMappings',
                    attributes: [],
                },
            ],
            raw: true,
            nest: true,
        });

        // get location data
        var dbAdminLocation = await db.AdminLocationMapping.findAll({
            where: {
                AdminId: Number(req.params.id),
            },
            attributes: {
                include: [[Sequelize.literal('LocationIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Location,
                    as: 'LocationIdData',
                    attributes: [],
                },
            ],
        });
        if (dbAdminLocation?.length) {
            responseData.LocationData = dbAdminLocation;
            responseData.LocationIds = dbAdminLocation?.map((e) => e.LocationId);
        }

        var dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        if (dbInstitute) {
            responseData.InstituteName = dbInstitute?.Name;
        }

        // hide confidential user data
        // responseData = await common.hideConfidentialData(req.userAccess, responseData)
        responseData = JSON.parse(JSON.stringify(responseData));

        auditLog.addAuditLogs(
            AuditModules.Admin,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            null,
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

//admin bulk import
exports.BulkImportAdmin = async function (req, res) {
    try {
        // validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // create bulk user entries and send credential email
        let dbUsersCreated = await userController.bulkCreateUser(req.body.DataToImport, req.token, Number(req.token.BranchId));
        if (dbUsersCreated.status != HttpStatusCode.OK) {
            return res.json({
                status: dbUsersCreated.status,
                data: dbUsersCreated.data,
            });
        }

        // create bulk entries
        let adminCreated = await db.Admin.bulkCreate(dbUsersCreated.data, {
            returning: true,
        });

        // update mapping entries
        await createMappingEntries(req, adminCreated, res);

        // update setup assistant data
        if (req.body.IsUpdateSetupAssistant) await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Admin');

        auditLog.addAuditLogs(
            AuditModules.Admin,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dbUsersCreated.data
        );
        res.json({
            status: HttpStatusCode.OK,
            data: constants.ADMIN_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let locations = [];
        req.body.DataToImport.forEach((element) => {
            if (element.Location) locations = [...locations, ...element.Location];
        });

        let baseSalaries = [];
        req.body.DataToImport.forEach((element) => {
            if (element.BaseSalary) baseSalaries.push(element.BaseSalary);
        });

        // Fetch existing data from the database
        let dbExistingUsers = await db.UserProfile.findAll({
            where: {
                [Op.or]: [
                    { ContactNumber: { $in: req.body.DataToImport.map((e) => e.ContactNumber) } },
                    { Email: { $in: req.body.DataToImport.map((e) => e.Email.toLowerCase()) } },
                ],
                UserRoleId: { [Op.notIn]: [enums.UserRole.Parent.value] },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'ContactNumber', 'Email'],
        });

        // Convert the existing user data into a format for easy lookup
        dbExistingUsers = JSON.parse(JSON.stringify(dbExistingUsers));
        const existingContactNumbers = dbExistingUsers.map((user) => user.ContactNumber);
        const existingEmails = dbExistingUsers.map((user) => user.Email.toLowerCase());

        let dbLocationData = await db.Location.findAll({
            where: {
                Name: {
                    $in: locations,
                },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'Name'],
        });
        let dbQualification = await db.Qualification.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Qualification),
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbQualification = JSON.parse(JSON.stringify(dbQualification));
        let dbDepartmentalWork = await db.DepartmentalWork.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: req.body.DataToImport.map((e) => e.DepartmentalWork),
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbDepartmentalWork = dbDepartmentalWork.map((ele) => new Object({ Name: ele.Name.trim().toLowerCase(), Id: ele.Id }));
        let dbPermissionSets = await db.PermissionSet.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.PermissionSet),
                },
                BranchId: Number(req.token.BranchId),
                RoleId: enums.UserRole.Admin.value,
            },
        });
        let dbDefaultPermission = await db.PermissionSet.findOne({
            where: {
                Name: 'Default',
                BranchId: 0,
                RoleId: enums.UserRole.Admin.value,
            },
        });
        dbPermissionSets = dbPermissionSets.map((ele) => new Object({ Name: ele.Name.trim().toLowerCase(), Id: ele.Id }));

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            data.UserRoleId = enums.UserRole.Admin.value;

            // Check for duplicate ContactNumber
            if (data.ContactNumber && existingContactNumbers.includes(data.ContactNumber)) {
                errObj.error.push(`Duplicate ContactNumber: ${data.ContactNumber}`);
            }

            // Check for duplicate Email
            if (data.Email && existingEmails.includes(data.Email.toLowerCase())) {
                errObj.error.push(`Duplicate Email: ${data.Email}`);
            }

            let qualification = dbQualification.find((e) => e.Name.toLowerCase() == data.Qualification.toLowerCase());
            if (!qualification && data.Qualification && data.Qualification.trim() != '')
                errObj.error.push(constants.ERR_QUALIFICATION_NOT_FOUND.replace('NAME', data.Qualification));
            else data.QualificationId = qualification ? qualification.Id : null;
            let dbDepartWrk = dbDepartmentalWork.find((e) => e.Name.toLowerCase() == data.DepartmentalWork.toLowerCase());
            if (!dbDepartWrk && data.DepartmentalWork)
                errObj.error.push(constants.ERR_DEPARTMENTAL_WORK_NOT_FOUND.replace('NAME', data.DepartmentalWork));
            else data.DepartmentalWorkId = dbDepartWrk ? dbDepartWrk.Id : null;
            let dbPerSet = dbPermissionSets.find((e) => e.Name.toLowerCase() == data.PermissionSet.toLowerCase());
            if (!dbPerSet && data.PermissionSet && data.PermissionSet != 'Default')
                errObj.error.push(
                    constants.ERR_PERMISSION_SET_NOT_FOUND.replace('NAME', data.PermissionSet).replace(
                        'USER_ROLE',
                        enums.UserRole.Admin.key
                    )
                );
            else data.PermissionSetId = dbPerSet ? dbPerSet.Id : dbDefaultPermission.Id;
            // validate locations
            data.LocationIds = [];
            if (data.Location && data.Location.length > 0) {
                data.Location.forEach((cl) => {
                    if (!dbLocationData.map((ele) => ele.Name).includes(cl))
                        errObj.error.push(constants.ERR_INVALID_LOCATION.replace('NAME', cl));
                    else {
                        let dbLocation = dbLocationData.find((e) => e.Name == cl);
                        data.LocationIds.push(dbLocation.Id);
                    }
                });
            }
            // Validate phone number

            if (data.ContactNumber) {
                const phoneNumber = parsePhoneNumberFromString(data.ContactNumber);
                if (!phoneNumber || !phoneNumber.isValid()) {
                    errObj.error.push(`Invalid phone number: ${data.ContactNumber}`);
                } else {
                    data.ContactNumber = phoneNumber.number;
                }
            }

            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
async function createMappingEntries(req, adminCreated, res) {
    try {
        let locationMappingData = [];
        req.body.DataToImport.forEach((data, ind) => {
            data.LocationIds.forEach((locId) => {
                locationMappingData.push({
                    LocationId: locId,
                    AdminId: adminCreated[ind].dataValues.Id,
                });
            });
        });
        await db.AdminLocationMapping.bulkCreate(locationMappingData);
        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// create, update and delete - DepartmentalWork
exports.ManageDepartmentalWork = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        // validate request data
        let { isValidate, validationError } = await validator(req.body, departmentalWorkModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_DepartmentalWork);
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
                let dbAssociateAdmin = await common.getAssociatedData(
                    constants.TABLE_Admin,
                    { DepartmentalWorkId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbAssociateAdmin.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.ERR_DEPARTMENTAL_WORK_ASSOCIATE,
                    });
                }
            }

            await db.DepartmentalWork.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.DEPARTMENTAL_WORK_DELETED : constants.DEPARTMENTAL_WORK_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.DepartmentalWork.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.DEPARTMENTAL_WORK_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.DepartmentalWork,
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

// get all departmentalWorks for listing and dropdown
exports.GetAllDepartmentalWork = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.DepartmentalWork.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Name', 'Id'],
        });

        auditLog.addAuditLogs(
            AuditModules.DepartmentalWork,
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

// get Departmental work by Id
exports.GetDepartmentalWorkById = async function (req, res) {
    try {
        let responseData = await db.DepartmentalWork.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        // let tokenData = await common.getTokenData(req);
        auditLog.addAuditLogs(
            AuditModules.DepartmentalWork,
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

// bulk delete - Admin
exports.BulkDeleteAdmin = async function (req, res) {
    try {
        // delete Admin
        await db.Admin.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        // delete user data
        let userDeleted = await userController.bulkDeleteUser(req.body.DataToDelete, req.token);
        if (userDeleted.status != HttpStatusCode.OK) {
            return res.json({
                status: userDeleted.status,
                data: userDeleted.data,
            });
        }

        await db.AdminLocationMapping.destroy({
            where: {
                AdminId: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Admin,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.FirstName).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ADMIN_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
