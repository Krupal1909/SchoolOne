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

const driverModel = {
    FirstName: 'required',
    LastName: 'required',
    Email: 'required',
    ContactNumber: 'required',
};

// create, update and delete - Driver
exports.ManageDriver = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, driverModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        const mobileEmailStudentUniqueFields = {
            model: db.UserProfile.name,
            exclude: req?.body?.UserProfileId ? [req?.body?.UserProfileId] : [],
            condition: {
                UserRoleId: { [Op.in]: [enums.UserRole.Driver.value] },
                BranchId: req.token.BranchId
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
        req.body.UserRoleId = enums.UserRole.Driver.value;
        req.body.BranchId = Number(req.token.BranchId);
        let objToManage = new Object({
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,
            LicenseNumber: req.body.LicenseNumber,
            LicenseValidFrom: req.body.LicenseValidFrom,
            LicenseValidTill: req.body.LicenseValidTill,
            IssueCenter: req.body.IssueCenter,
            BranchId: Number(req.token.BranchId),
            // IsActive: req.body.IsActive,
            IdCardNumber: req.body.IdCardNumber,
            PinCode: req.body.ZipCode,
            PermissionSetId: req.body.PermissionSetId,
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

            await db.UserProfile.update(
                { PinCode: req.body.ZipCode }, 
                { where: { Id: req.body.UserProfileId } }
            );

            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            // validate data before delete
            if (objToManage.IsDeleted) {
                await userController.deleteUser(req.body, req.token);
            }

            await db.Driver.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.DRIVER_DELETED : constants.DRIVER_UPDATED;
        }

        // it will create new record
        else {
            //create user tables
            let userCreated = await userController.createUser(req.body, req.token);
            if (userCreated.status == HttpStatusCode.OK) {
                objToManage.UserProfileId = userCreated.data.UserProfileId;
                objToManage.UserId = userCreated.data.UserId;

                await db.UserProfile.update(
                    { PinCode: req.body.ZipCode }, 
                    { where: { Id: userCreated.data.UserProfileId } }
                );
            } else {
                return res.json({
                    status: userCreated.status,
                    data: userCreated.data,
                });
            }

            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.Driver.create(objToManage);

            // update setup assistant data
            if (req.body.IsUpdateSetupAssistant) await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Driver');

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.DRIVER_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Driver,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage?.FirstName + ' ' + objToManage?.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Driver for listing and dropdown
exports.GetAllDriver = async function (req, res) {
    try {
        let statusCond = {
            IsActive: true,
        };
        if (req.query?.IsActive == false || req.query?.IsActive == 'false') statusCond.IsActive = false;

        let responseData = await db.Driver.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // ...statusCond,
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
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
                    [Sequelize.literal('UserProfileIdData.State'), 'State'],
                    [Sequelize.literal('UserProfileIdData.City'), 'City'],
                    [Sequelize.literal('UserProfileIdData.PinCode'), 'ZipCode'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.literal('UserIdData.IsActive'), 'IsActive'],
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
            ],
        });

        // hide confidential user data
        // responseData.rows = await common.hideConfidentialData(req.userAccess, responseData.rows)

        auditLog.addAuditLogs(
            AuditModules.Driver,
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

// get Driver by Id for edit
exports.GetDriverById = async function (req, res) {
    try {
        let responseData = await db.Driver.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.NamePrefix'), 'NamePrefix'],
                    [Sequelize.literal('UserProfileIdData.MiddleName'), 'MiddleName'],
                    [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
                    [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
                    [Sequelize.literal('UserProfileIdData.Age'), 'Age'],
                    [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
                    [Sequelize.literal('UserProfileIdData.BaseSalary'), 'BaseSalary'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserProfileIdData.PinCode'), 'PinCode'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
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
            ],
        });

        // hide confidential user data
        // responseData = await common.hideConfidentialData(req.userAccess, responseData)

        auditLog.addAuditLogs(
            AuditModules.Driver,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.FirstName + ' ' + responseData.dataValues.LastName,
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

// driver bulk import
exports.BulkImportDriver = async function (req, res) {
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

        // create bulk admin entries
        await db.Driver.bulkCreate(dbUsersCreated.data);

        auditLog.addAuditLogs(
            AuditModules.Driver,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dbUsersCreated.data
        );
        res.json({
            status: HttpStatusCode.OK,
            data: constants.DRIVER_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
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


        let dbPermissionSets = await db.PermissionSet.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.PermissionSet),
                },
                BranchId: Number(req.token.BranchId),
                RoleId: enums.UserRole.Driver.value,
            },
        });
        let dbDefaultPermission = await db.PermissionSet.findOne({
            where: {
                Name: 'Default',
                BranchId: 0,
                RoleId: enums.UserRole.Driver.value,
            },
        });
        dbPermissionSets = dbPermissionSets.map((ele) => new Object({ Name: ele.Name.trim().toLowerCase(), Id: ele.Id }));

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];

            // Check for duplicate ContactNumber
            if (data.ContactNumber && existingContactNumbers.includes(data.ContactNumber)) {
            errObj.error.push(`Duplicate ContactNumber: ${data.ContactNumber}`);
            }

            // Check for duplicate Email
            if (data.Email && existingEmails.includes(data.Email.toLowerCase())) {
            errObj.error.push(`Duplicate Email: ${data.Email}`);
            }

            let dbPerSet = dbPermissionSets.find((e) => e.Name.toLowerCase() == data.PermissionSet.toLowerCase());
            if (!dbPerSet && data.PermissionSet && data.PermissionSet != 'Default')
                errObj.error.push(
                    constants.ERR_PERMISSION_SET_NOT_FOUND.replace('NAME', data.PermissionSet).replace(
                        'USER_ROLE',
                        enums.UserRole.Admin.key
                    )
                );
            else data.PermissionSetId = dbPerSet ? dbPerSet.Id : dbDefaultPermission.Id;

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

// bulk delete - Driver
exports.BulkDeleteDriver = async function (req, res) {
    try {
        // delete Driver
        await db.Driver.update(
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

        auditLog.addAuditLogs(
            AuditModules.Driver,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.DRIVER_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
