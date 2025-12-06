var HttpStatusCode = require('http-status-codes');
const db = require('../../models');
var moment = require('moment');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const validator = require('../../utilities/validate-data');
const AuditModules = require('../../constants/AuditModules.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const commonFunction = require('../../utilities/common-function.js');


const permissionSetModel = {
    AccessJson: 'required',
    BranchId: 'required',
    RoleId: 'required',
    Name: 'required:',
};

const permissionSetModel1 = {
    RoleId: 'required',
    Name: 'required:'
};

const updateOrCreate = (model, where, newItem, beforeCreate) => {
    // Try to find record using findOne
    return model.findOne({ where }).then((item) => {
        if (!item) {
            // Item doesn't exist, so we create it

            // Custom promise to add more data to the record
            // Being saved (optional)
            Promise.resolve(beforeCreate).then(() =>
                model.create(newItem).then({
                    status: HttpStatusCode.OK,
                    data: {
                        status: HttpStatusCode.OK,
                    },
                })
            );
        }

        // Item already exists, so we update it
        return model.update(newItem, { where: where }).then({
            status: HttpStatusCode.OK,
            data: {
                status: HttpStatusCode.OK,
            },
        });
    });
};

exports.updateDefaultAccess = async function (req, res) {
    try {
        updateOrCreate(
            db.PermissionSet,
            {
                BranchId: {
                    $eq: req.body.branchId,
                },
                RoleId: {
                    $eq: req.body.roleId,
                },
            },
            {
                AccessJson: JSON.stringify(req.body.accessJson),
                BranchId: req.body.branchId,
                RoleId: req.body.roleId,
            }
        ).then(function () {
            return res.status(HttpStatusCode.OK).json({
                data: constants.ACCESS_UPDATION_SUCCESS,
                status: HttpStatusCode.OK,
            });
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.getAccessByUserRole = async function (req, res) {
    try {
        let responseData = await db.PermissionSet.findAndCountAll({
            where: {
                RoleId: parseInt(req.params.userRole),
                BranchId: 0,
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get All Permission Sets
exports.getAllPermissionSet = async function (req, res) {
    try {
        // let { filters, sort, page, pageSize } = common.getKendoObject(req);
        let responseData = await db.PermissionSet.findAndCountAll({
            where: {
                $and: [
                    {
                        $or: [{ BranchId: parseInt(req.body.branchId) }, { BranchId: 0 }],
                    },
                    // filters,
                ],
            },
            // order: [sort],
            // offset: page,
            // limit: pageSize,
        });

        responseData.rows.forEach((data) => {
            data.dataValues.RoleName = enums.UserRole.enums
                .find((e) => e.value == data.dataValues.RoleId)
                .key.replace(/([A-Z])/g, ' $1')
                .trim();
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get All Permission Sets by User Role
exports.getPermissionSetByRole = async function (req, res) {
    try {
        req.params.branchId = req.token.BranchId;
        let responseData = await db.PermissionSet.findAndCountAll({
            where: {
                $and: [
                    {
                        $or: [{ BranchId: parseInt(req.params.branchId) }, { BranchId: 0 }],
                    },
                    { RoleId: parseInt(req.params.roleId) },
                ],
            },
            attributes: ['Id', 'Name'],
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get All Permission Sets by Id
exports.getPermissionSetById = async function (req, res) {
    try {
        if (req.params.id == null) {
            return res.status(HttpStatusCode.OK).json({
                data: null,
            });
        }
        console.log("req.params.id",req.params.id);
        
        let responseData = await db.PermissionSet.findOne({
            where: {
                Id: parseInt(req.params.id),
            },
            attributes: ['Id', 'Name', 'AccessJson'],
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Delete Permission Set
exports.deletePermissionSet = async function (req, res) {
    try {
        let isPermissionSetUsed = await db.User.findOne({
            where: {
                PermissionSetId: Number(req.params.id),
                IsDeleted: false,
            },
        });
        if (isPermissionSetUsed)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_PERMISSION_SET_ASSIGNED,
            });
        await db.PermissionSet.destroy({
            where: {
                Id: Number(req.params.id),
            },
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                message: constants.PERMISSION_SET_DELETED,
                status: HttpStatusCode.OK,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Create and Update Permission Set
// exports.managePermissionSet = async function (req, res) {
//     try {
//         let { isValidate, validationError } = await validator(req.body, permissionSetModel);
//         if (!isValidate)
//             return res.json({
//                 status: HttpStatusCode.UNPROCESSABLE_ENTITY,
//                 data: validationError,
//             });
//         let whereObj = {
//             BranchId: req.body.BranchId,
//             Name: req.body.Name,
//         };
//         if (req.body.Id)
//             whereObj.Id = {
//                 $ne: req.body.Id,
//             };
//         let dbRolesAndAccess = await db.PermissionSet.findOne({
//             where: whereObj,
//         });
//         if (dbRolesAndAccess)
//             return res.json({
//                 status: HttpStatusCode.CONFLICT,
//                 data: constants.ERR_PERMISSION_SET_NAME_CONFLICT,
//             });

//         let dataToUpdateOrCreate = new Object({
//             Name: req.body.Name,
//             RoleId: req.body.RoleId,
//             AccessJson: JSON.stringify(req.body.AccessJson),
//             BranchId: req.body.BranchId,
//         });
//         dataToUpdateOrCreate.UpdatedOn = moment.utc();
//         dataToUpdateOrCreate.UpdatedBy = req.token.UserId;

//         if (!req.body.Id) {
//             dataToUpdateOrCreate.CreatedOn = moment.utc();
//             dataToUpdateOrCreate.CreatedBy = req.token.UserId;
//         }

//         if (req.body.Id)
//             await db.PermissionSet.update(dataToUpdateOrCreate, {
//                 where: {
//                     Id: req.body.Id,
//                 },
//             });
//         else await db.PermissionSet.create(dataToUpdateOrCreate);

//         let resMessage;
//         if (req.body.Id) resMessage = constants.PERMISSION_SET_UPDATE_SUCCESS;
//         else resMessage = constants.PERMISSION_SET_CREATE_SUCCESS;

//         return res.json({
//             status: HttpStatusCode.OK,
//             data: {
//                 message: resMessage,
//                 status: HttpStatusCode.OK,
//             },
//         });
//     } catch (error) {
//         common.throwException(error, res);
//     }
// };

// get all users by permission set
exports.GetAllUserByPermissionSet = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.User.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                PermissionSetId: Number(req.params.permissionSetId),
            },
        });
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all users by permission set to assign user
exports.GetAllUserToAssignPermission = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let dbPermissionSet = await db.PermissionSet.findOne({
            Id: Number(req.params.permissionSetId),
        });

        let responseData = await db.User.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                UserRoleId: dbPermissionSet.dataValues.RoleId,
            },
        });

        responseData.rows.forEach((data) => {
            data.dataValues.IsPermission = data.PermissionSetId == Number(req.params.permissionSetId);
            data.dataValues.IsPreviousPermission = data.PermissionSetId == Number(req.params.permissionSetId);
        });

        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// assign users
exports.AssignUsersToPermissionSet = async function (req, res) {
    try {
        // get default permission set id
        let dbDefaultPermission = await db.PermissionSet.findOne({
            where: {
                Name: 'Default',
                BranchId: 0,
                RoleId: req.body[0].UserRoleId,
            },
        });

        await req.body.forEach(async (data) => {
            // set default permission
            if (!data.PermissionSetId) {
                data.PermissionSetId = dbDefaultPermission.dataValues.Id;
            }

            // save updated permission , if changed
            if (data.IsPermission != data.IsPreviousPermission) {
                await db.User.update(
                    { PermissionSetId: data.PermissionSetId },
                    {
                        where: {
                            Id: data.Id,
                        },
                    }
                );
            }
        });

        let responseData;
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};


//Create and Update Permission Set

exports.managePermissionSet = async function (req, res) {

    const transaction = await db.sequelize.transaction();
    try {

        // validate request data
        let { isValidate, validationError } = await validator(req.body, permissionSetModel1);

        if (!isValidate) {
            await transaction.rollback();
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // create object from request data
        let dataToUpdateOrCreate = new Object({
            RoleId: Number(req.body.RoleId),
            Name: req.body.Name,
        });

        // it will update existing record
        let resMes, auditAction, createPermission;

        // update permissions set
        if (req.body.Id) {

            const existingBranchId = await db.PermissionSet.findOne({
                where: { Id: req.body.Id }
            });

            if (existingBranchId.BranchId !== 0) {
                dataToUpdateOrCreate.BranchId = Number(req.token.BranchId);
            }

            dataToUpdateOrCreate.UpdatedBy = req.token.UserId;
            dataToUpdateOrCreate.UpdatedOn = await common.getDate();

            await db.PermissionSet.update(dataToUpdateOrCreate, {
                where: {
                    Id: req.body.Id,
                },
                transaction
            });


            // update bulk permission
            if (req.body.ModuleIds) {

                await db.Permission.destroy({
                    where: {
                        PermissionSetId: Number(req.body.Id),
                    },
                    transaction
                });

                await createBulkPermissions(req, req.body.Id, transaction);
            }

            auditAction = enums.AuditAction.Updated.key;
            resMes = constants.PERMISSION_SET_UPDATE_SUCCESS;

        }

        // create permissions set
        else {
            dataToUpdateOrCreate.BranchId = Number(req.token.BranchId)
            dataToUpdateOrCreate.CreatedBy = req.token.UserId;
            dataToUpdateOrCreate.CreatedOn = await common.getDate();

            createPermission = await db.PermissionSet.create(dataToUpdateOrCreate, { transaction });

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.PERMISSION_SET_CREATE_SUCCESS;

            // create bulk permission
            if (req.body.ModuleIds.length > 0) {
                await createBulkPermissions(req, createPermission.Id, transaction)
            }
        }

        // auditLog create
        auditLog.addAuditLogs(
            AuditModules.PermissionSet,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToUpdateOrCreate,
            dataToUpdateOrCreate.Name
        );

        // response
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });

    } catch (error) {
        await transaction.rollback();
        common.throwException(error, res);
    }
};

// create bulk permissions module

async function createBulkPermissions(req, permissionSetId, transaction) {
    let permissions = [];
    let currentDate = await common.getDate();

    // create bulk permission

    req.body.ModuleIds.forEach((data) => (
        permissions.push({
            PermissionSetId: permissionSetId,
            ModuleId: data,
            RoleId: req.body.RoleId,
            CreatedOn: currentDate,
            CreatedBy: req.token.UserId,
            UpdatedOn: currentDate,
            UpdatedBy: req.token.UserId
        })
    ));

    await db.Permission.bulkCreate(permissions, { transaction });

}

//Permission APIS

exports.GetAllPermission = async function (req, res) {
    try {
        let responseData = await db.Permission.findAndCountAll({
            where: {
                IsDeleted: false,
            },
            order: [['CreatedOn', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.Permission,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetPermissionByRoleId = async function (req, res) {
    try {
        let responseData = await db.Permission.findAndCountAll({
            where: {
                RoleId: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Permission,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetPermissionSetByIdV2 = async function (req, res) {
    try {
        let responseData = await db.PermissionSet.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: ['Id', 'RoleId', 'BranchId', 'Name', 'CreatedOn', 'UpdatedOn'],
        });

        if (!responseData) {
            return res.status(404).json({ status: 404, message: 'PermissionSet not found' });
        }

        let permissionData = await db.Permission.findAll({
            where: {
                PermissionSetId: responseData.Id,
            },
            attributes: ['Id', 'PermissionSetId', 'RoleId', 'ModuleId', 'CreatedOn', 'UpdatedOn'],
        });

        auditLog.addAuditLogs(
            AuditModules.Permission,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
            permissionsData: permissionData,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.findByToken = async (req, res) => {
    try {
        // const data = await dbCommon.getPermissionByToken(req.user);
        const data = await commonFunction.getPermissionByToken(req.token);
        return res.json({
            status: HttpStatusCode.OK,
            data: data,
        });
    } catch (err) {
        common.throwException(err, res);
    }
};