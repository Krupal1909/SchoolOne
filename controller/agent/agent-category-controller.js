const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const agentCategoryModel = {
    Name: 'required',
};


async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];

        let agentConflict = await db.Agent.findOne({
            where: {
                AgentCategoryId: dataToDelete[0]?.Id, 
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        if (agentConflict) {
            errResponseData.push(`Agent Category is associated with Agent "${agentConflict.Name}" and cannot be deleted.`);

        }
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// create, update and delete - AgentCategory
exports.ManageAgentCategory = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, agentCategoryModel);
        if (!isValidate){
            await common.rollbackTransaction(transaction)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }


        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_AgentCategory);
        if (isDuplicate){
            await common.rollbackTransaction(transaction)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }
           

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
            let errResponseData = await isAllowToDelete([req.body], res);
            if (errResponseData.length > 0) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.MULTI_STATUS,
                    data: errResponseData[0],
                });
            }
        }

            await db.AgentCategory.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.AGENT_CATEGORY_DELETED : constants.AGENT_CATEGORY_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.AgentCategory.create(objToManage,{transaction});

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.AGENT_CATEGORY_CREATED;
        }

        await transaction.commit()
        auditLog.addAuditLogs(
            AuditModules.AgentCategory,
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
        await common.rollbackTransaction(transaction)
        common.throwException(error, res);
    }
};

// get all AgentCategory for listing and dropdown
exports.GetAllAgentCategory = async function (req, res) {
    try {
        let responseData = await db.AgentCategory.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.AgentCategory,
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

// get AgentCategory by Id for edit
exports.GetAgentCategoryById = async function (req, res) {
    try {
        let responseData = await db.AgentCategory.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.AgentCategory,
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
