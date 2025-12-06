const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const agentModel = {
    Name: 'required',
};

// create, update and delete - Agent
exports.ManageAgent = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, agentModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        const mobileEmailStudentUniqueFields = {
            model: db.Agent.name,
            exclude: req?.body?.Id ? [req?.body?.Id] : [],
            condition: {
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

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Agent);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            AgentCategoryId: req.body.AgentCategoryId,
            Name: req.body.Name,
            About: req.body.About,
            Email: req.body.Email,
            ContactNumber: req.body.ContactNumber ? req.body.ContactNumber : null,
            Address: req.body.Address,
            BranchId: Number(req.token.BranchId),
            IsActive: req.body.IsActive,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Agent.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.AGENT_DELETED : constants.AGENT_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.Agent.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.AGENT_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Agent,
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

// get all Agent for listing and dropdown
exports.GetAllAgent = async function (req, res) {
    try {
        let statusCond = {
            IsActive: true,
        };
        if (req.query?.IsActive == false || req.query?.IsActive == 'false') statusCond.IsActive = false;

        let responseData = await db.Agent.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                ...statusCond,
            },
            attributes: {
                include: [[Sequelize.literal('AgentCategoryIdData.Name'), 'AgentCategory']],
            },
            include: [
                {
                    model: db.AgentCategory,
                    as: 'AgentCategoryIdData',
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Agent,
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

// get Agent by Id for edit
exports.GetAgentById = async function (req, res) {
    try {
        let responseData = await db.Agent.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [[Sequelize.literal('AgentCategoryIdData.Name'), 'AgentCategory']],
            },
            include: [
                {
                    model: db.AgentCategory,
                    as: 'AgentCategoryIdData',
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Agent,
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

// bulk delete - Agent
exports.BulkDeleteAgent = async function (req, res) {
    try {
        // delete Agent
        await db.Agent.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Agent,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.AGENT_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
