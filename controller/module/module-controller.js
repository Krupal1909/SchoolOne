const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const { scheduleEvent, existEventInDB } = require('../../scheduler/index.js');
const moment = require('moment-timezone');
const AuditModules = require('../../constants/AuditModules.js');
const _ = require('lodash');
const newModule = {
    Name: 'required',
    Type: 'required',
};

const newConfig = {
    RoleId: 'required',
};

const moduleStatus = {
    Id: 'required',
    Status: 'required',
};

exports.ManageModule = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let { isValidate, validationError } = await validator(req.body, newModule);
        if (!isValidate) {
            await transaction.rollback();
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Type: req.body.Type,
            ParentId: req.body.ParentId,
            Description: req.body.Description,
        });

        let resMes, auditAction, createdModule;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Module.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.MODULE_DELETED : constants.MODULE_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();
            objToManage.IsDeleted = false;
            objToManage.Status = true;

            createdModule = await db.Module.create(objToManage, { transaction });

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.MODULE_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Module,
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
            createdModule: createdModule,
        });
    } catch (error) {
        await transaction.rollback();
        common.throwException(error, res);
    }
};

exports.ChangeModuleStatus = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, moduleStatus);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = {
            Id: req.body.Id,
            Status: req.body.Status,
        };

        await db.Module.update(objToManage, {
            where: {
                Id: req.body.Id,
            },
        });

        const updatedModule = await db.Module.findOne({
            where: { Id: req.body.Id },
            attributes: ['Status'],
        });

        return res.json({
            status: HttpStatusCode.OK,
            message: 'Status updated Successfully',
            data: updatedModule,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllModule = async function (req, res) {
    try {
        let responseData = await db.Module.findAndCountAll({
            where: {
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'Name',
                'Type',
                'ParentId',
                'Description',
                'IsDeleted',
                'Status',
                'CreatedBy',
                'CreatedOn',
                'UpdatedBy',
                'UpdatedOn',
                [Sequelize.col('Parent.Name'), 'ParentName'],
            ],
            include: [
                {
                    model: db.Module,
                    as: 'Parent',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'ASC']],
        });

        auditLog.addAuditLogs(
            AuditModules.Module,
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

exports.GetAllActiveModule = async function (req, res) {
    try {
        // Get all active Type 1 modules
        let activeType1Ids = await db.Module.findAll({
            where: {
                IsDeleted: false,
                Status: true,
                Type: enums.ModuleType.Group.value,
            },
            attributes: ['Id'],
        }).then((modules) => modules.map((m) => m.Id));

        // Get all active Type 2 child modules
        let activeType2Ids = [];
        let queue = [...activeType1Ids];

        while (queue.length > 0) {
            let nextLevelModules = await db.Module.findAll({
                where: {
                    IsDeleted: false,
                    Status: true,
                    Type: enums.ModuleType.Module.value,
                    ParentId: { [Sequelize.Op.in]: queue },
                },
                attributes: ['Id'],
            });

            let nextLevelIds = nextLevelModules.map((m) => m.Id);
            queue = nextLevelIds.filter((id) => !activeType2Ids.includes(id));
            activeType2Ids.push(...queue);
        }

        // Get all active Type 3 modules whose parent is in active Type 2
        let activeType3Ids = await db.Module.findAll({
            where: {
                IsDeleted: false,
                Status: true,
                Type: enums.ModuleType.Right.value,
                ParentId: { [Sequelize.Op.in]: [...activeType2Ids, ...activeType1Ids], }, // Ensure Type 2 parent is active
            },
            attributes: ['Id'],
        }).then((modules) => modules.map((m) => m.Id));

        let responseData = await db.Module.findAndCountAll({
            where: {
                IsDeleted: false,
                Status: true,
                [Sequelize.Op.or]: [
                    { Type: enums.ModuleType.Group.value, Id: { [Sequelize.Op.in]: activeType1Ids } }, // Only active Type 1
                    { Type: enums.ModuleType.Module.value, Id: { [Sequelize.Op.in]: activeType2Ids } }, // Only active Type 2
                    { Type: enums.ModuleType.Right.value, Id: { [Sequelize.Op.in]: activeType3Ids } }, // Only active Type 3
                ],
            },
            attributes: [
                'Id',
                'Name',
                'Type',
                'ParentId',
                'Description',
                'IsDeleted',
                'Status',
                'CreatedBy',
                'CreatedOn',
                'UpdatedBy',
                'UpdatedOn',
                [Sequelize.col('Parent.Name'), 'ParentName'],
            ],
            include: [
                {
                    model: db.Module,
                    as: 'Parent',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'ASC']],
        });

        // Log audit trail
        auditLog.addAuditLogs(
            AuditModules.Module,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // Send response
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetModuleById = async function (req, res) {
    try {
        let responseData = await db.Module.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: [
                'Id',
                'Name',
                'Type',
                'ParentId',
                'Description',
                'IsDeleted',
                'Status',
                'CreatedBy',
                'CreatedOn',
                'UpdatedBy',
                'UpdatedOn',
                [Sequelize.col('Parent.Name'), 'ParentName'],
            ],
            include: [
                {
                    model: db.Module,
                    as: 'Parent',
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Module,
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
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.AddModuleConfig = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let { isValidate, validationError } = await validator(req.body, newConfig);
        if (!isValidate) {
            await transaction.rollback();
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const { RoleId, ModuleIds } = req.body;

        const existingRoleModuleMappings = await db.RoleModuleMapping.findAll({
            where: { RoleId: RoleId },
            attributes: ['ModuleId'],
        });

        const existingRoleModuleIds = existingRoleModuleMappings.map((mapping) => mapping.ModuleId);

        const existingModules = await db.Module.findAll({
            where: { Id: ModuleIds },
            attributes: ['Id'],
        });

        // Extract existing module IDs
        const existingModuleIds = existingModules.map((module) => module.Id);

        const missingModules = ModuleIds.filter((moduleId) => !existingModuleIds.includes(moduleId));

        if (missingModules.length > 0) {
            await transaction.rollback();
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: `The following ModuleIds do not exist: ${missingModules.join(', ')}`,
            });
        }

        const removedModules = existingRoleModuleIds.filter((id) => !ModuleIds.includes(id));

        //Delete All Existing Entry For RoleId from RoleModuleMapping Table
        await db.RoleModuleMapping.destroy({
            where: { RoleId: RoleId },
            transaction,
        });

        // Delete removed modules from the Permission table for this RoleId
        if (removedModules.length > 0) {
            await db.Permission.destroy({
                where: {
                    RoleId: RoleId,
                    ModuleId: removedModules,
                },
                transaction,
            });
        }

        //Map RoleId to All Modules
        const roleModuleEntries = ModuleIds.map((moduleId) => ({
            RoleId: RoleId,
            ModuleId: moduleId,
        }));

        //  bulk insert
        await db.RoleModuleMapping.bulkCreate(roleModuleEntries, { transaction });

        auditLog.addAuditLogs(
            AuditModules.RoleModuleMapping,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: 'Modules assigned to role successfully',
        });
    } catch (error) {
        await transaction.rollback();
        common.throwException(error, res);
    }
};


// get modules by roleId

exports.GetAllModuleByRoleId = async function (req, res) {
    try {
        let responseData = await db.RoleModuleMapping.findAndCountAll({
            where: {
                RoleId: Number(req.params.roleId),
            },
            attributes: [
                'Id',
                'RoleId',
                'ModuleId',
                [Sequelize.col('Module.Name'), 'ModuleName'],
                [Sequelize.col('Module.Type'), 'ModuleType'],
                [Sequelize.col('Module.ParentId'), 'ParentId'],
                [Sequelize.col('Module.Parent.Name'), 'ParentName'],
            ],
            include: [
                {
                    model: db.Module,
                    where: {
                        IsDeleted: false
                    },
                    attributes: [],
                    include: {
                        model: db.Module,
                        as: 'Parent',
                        attributes: [],
                    },
                },
            ],
            order: [[Sequelize.col('Module.CreatedOn'), 'ASC']],
        });

        auditLog.addAuditLogs(
            AuditModules.Module,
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
