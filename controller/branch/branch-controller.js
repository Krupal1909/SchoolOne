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

const branchModel = {
    Name: 'required',
};

const defaultBranchModel = {
    Name: 'required',
    InstituteId: 'required',
};

// create, update and delete - Branch
async function ManageBranch(req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, branchModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(
            req,
            constants.TABLE_Branch,
            ['Name'],
            { InstituteId: req.body.InstituteId },
            true,
            false
        );
        if (isDuplicate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }

        // create object from request data
        req.body.FirstName = req.body.Name;
        req.body.UserRoleId = enums.UserRole.Branch.value;
        let objToManage = new Object({
            Name: req.body.Name,
            InstituteId: req.body.InstituteId,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            let updateBranchResponse = await updateBranch(objToManage, req.body, req.token, false, transaction);
            if (updateBranchResponse.status != HttpStatusCode.OK) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: updateBranchResponse.status,
                    data: updateBranchResponse.data,
                });
            }

            if (req.body.IsDeleted == true) await common.deleteAllBranchRelatedData(req.body, transaction);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BRANCH_DELETED : constants.BRANCH_UPDATED;
        }

        // it will create new record
        else {
            let createBranchResponse = await createBranch(objToManage, req.body, req.token);
            if (createBranchResponse.status != HttpStatusCode.OK)
                return res.json({
                    status: createBranchResponse.status,
                    data: createBranchResponse.data,
                });

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BRANCH_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Branch,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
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
}

// create, update and delete - Branch
async function UpdateDefaultBranch(req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, defaultBranchModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        req.body.FirstName = req.body.Name;
        req.body.UserRoleId = enums.UserRole.Branch.value;
        let objToManage = new Object({
            Name: req.body.Name,
            InstituteId: req.body.InstituteId,
            IsDefault: false,
        });

        // get default branch id
        let defaultBranch = await db.Branch.findOne({ where: { InstituteId: req.body.InstituteId, IsDefault: true } });
        req.body.Id = defaultBranch.Id;
        req.body.UserProfileId = defaultBranch.UserProfileId;
        req.body.UserId = defaultBranch.UserId;

        // it will update existing record
        let resMes, auditAction;
        let updateBranchResponse = await updateBranch(objToManage, req.body, req.token, true);
        if (updateBranchResponse.status != HttpStatusCode.OK)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: updateBranchResponse.data,
            });

        // update institute HasMultiBranch flag
        await db.Institute.update(
            { HasMultiBranch: true },
            {
                where: {
                    Id: req.body.InstituteId,
                },
            }
        );

        auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        resMes = objToManage.IsDeleted ? constants.BRANCH_DELETED : constants.BRANCH_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.Branch,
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
}

// get all Branch for listing and dropdown
async function GetAllBranch(req, res) {
    try {
        let responseData = await db.Branch.findAndCountAll({
            where: {
                IsDeleted: false,
                InstituteId: Number(req.headers.instituteid),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('InstituteIdData.Name'), 'InstituteName'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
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
                    model: db.Institute,
                    as: 'InstituteIdData',
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Branch,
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
}

// get Branch by Id for edit
async function GetBranchById(req, res) {
    try {
        let responseData = await db.Branch.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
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
                    model: db.Institute,
                    as: 'InstituteIdData',
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Branch,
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
}

// Update Setup Assistant Data
async function UpdateSetupAssistant(req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        await db.Branch.update(
            {
                SetupAssistantJson: JSON.stringify(req.body),
            },
            {
                where: {
                    Id: Number(req.token.BranchId),
                },
            }
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: constants.SUCCESS_BRANCH_SETUP_ASSISTANT_DATA_UPDATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

// Get Setup Assistant Data
async function GetSetupAssistantData(req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.Branch.findOne({
            where: {
                Id: Number(req.token.BranchId),
            },
            attributes: ['SetupAssistantJson'],
        });
        if (responseData.SetupAssistantJson) responseData.SetupAssistantJson = JSON.parse(responseData.SetupAssistantJson);
        return res.json({
            data: responseData.SetupAssistantJson,
            message: constants.SUCCESS_BRANCH_SETUP_ASSISTANT_DATA_GET,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

// create branch
async function createBranch(objToManage, userData, tokenData, isDefaultBranch = false, transaction) {
    try {
        //create user tables
        let userCreated = await userController.createUser(userData, tokenData, transaction);
        if (userCreated.status == HttpStatusCode.OK) {
            objToManage.UserProfileId = userCreated.data.UserProfileId;
            objToManage.UserId = userCreated.data.UserId;
        } else {
            return {
                status: userCreated.status,
                data: userCreated.data,
            };
        }

        objToManage.CreatedBy = tokenData.UserId;
        objToManage.CreatedOn = await common.getDate();

        let branchCreated = await db.Branch.create(objToManage, { transaction });

        //* Adding BranchId in User and UserProfile
        //* Very Very Important
        let branchData = {
            BranchId: branchCreated.id,
        };
        await db.User.update(branchData, {
            where: {
                Id: objToManage.UserId,
            },
            transaction,
        });
        await db.UserProfile.update(branchData, {
            where: {
                Id: objToManage.UserProfileId,
            },
            transaction,
        });

        // create CRM Portal Head User
        // let crmUserData = { ...userData }
        // crmUserData.BranchId = branchCreated.Id;
        // crmUserData.FirstName = 'CRM Head of ' + userData.FirstName;
        // let crmUserCreated = await userController.createUser(userData, tokenData)
        // if (crmUserCreated.status != HttpStatusCode.OK) {
        //     return res.json({
        //         status: crmUserCreated.status,
        //         data: crmUserCreated.data
        //     });
        // }

        // await add default settings
        let dbDefaultSettings = await db.Setting.findAll({
            where: {
                BranchId: null,
            },
            transaction,
        });
        dbDefaultSettings = dbDefaultSettings.map((e) => e.dataValues);
        dbDefaultSettings.forEach((br) => {
            br.BranchId = branchCreated.Id;
            delete br.Id;
        });
        await db.Setting.bulkCreate(dbDefaultSettings, { transaction });

        // update branch id in User tables
        await db.User.update({ BranchId: branchCreated.Id }, { where: { Id: userCreated.data.UserId }, transaction });
        await db.UserProfile.update({ BranchId: branchCreated.Id }, { where: { Id: userCreated.data.UserProfileId }, transaction });

        // create default section
        await db.Section.create(
            {
                Name: constants.SECTION_DEFAULT_NAME,
                IsDefault: true,
                BranchId: branchCreated.Id,
                CreatedOn: await common.getDate(),
                CreatedBy: tokenData.UserId,
            },
            { transaction }
        );

        // update branch count in Institute
        if (!isDefaultBranch) await updateBranchCount(objToManage.InstituteId, 1, null, transaction);
        return {
            status: HttpStatusCode.OK,
            data: branchCreated,
        };
    } catch (error) {
        return null;
    }
}

// update branch
async function updateBranch(objToManage, userData, tokenData, isDefaultBranch = false, transaction) {
    try {
        //update user tables
        let userUpdated = await userController.updateUser(userData, tokenData, transaction);
        if (userUpdated.status != HttpStatusCode.OK) {
            return {
                status: userUpdated.status,
                data: userUpdated.data,
            };
        }

        objToManage.UpdatedBy = tokenData.UserId;
        objToManage.UpdatedOn = await common.getDate();
        objToManage.IsDeleted = userData.IsDeleted == true ? true : false;
        // validate data before delete
        if (objToManage.IsDeleted) {
            let branchCountResponse = await updateBranchCount(userData.InstituteId, -1, null, transaction);
            if (branchCountResponse.status != HttpStatusCode.OK)
                return {
                    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                    data: constants.ERR_DELETE_BRANCH,
                };
            await userController.deleteUser(userData, tokenData);
        }

        await db.Branch.update(objToManage, {
            where: {
                Id: userData.Id,
            },
        });

        // update branch count in Institute
        if (isDefaultBranch) await updateBranchCount(objToManage.InstituteId, 1);
        return {
            status: HttpStatusCode.OK,
        };
    } catch (error) {
        return null;
    }
}

// update branch count
async function updateBranchCount(instituteId, difference, staticCount = null, transaction = null) {
    try {
        let objToUpdate = {};
        if (staticCount)
            objToUpdate = {
                BranchCount: staticCount,
            };
        else {
            if (difference < 0)
                objToUpdate = {
                    BranchCount: Sequelize.literal('BranchCount ' + difference.toString()),
                };
            if (difference > 0)
                objToUpdate = {
                    BranchCount: Sequelize.literal('BranchCount + ' + difference.toString()),
                };
        }

        let curBranchCount = await db.Branch.count({
            where: {
                InstituteId: instituteId,
                IsDeleted: false,
            },
        });
        if (curBranchCount < 2 && difference < 0)
            return {
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
            };

        await db.Institute.update(objToUpdate, {
            where: {
                Id: instituteId,
            },
        });

        return {
            status: HttpStatusCode.OK,
        };
    } catch (error) {
        return null;
    }
}

module.exports = {
    ManageBranch,
    UpdateDefaultBranch,
    GetAllBranch,
    GetBranchById,
    UpdateSetupAssistant,
    GetSetupAssistantData,
    createBranch,
    updateBranch,
};
