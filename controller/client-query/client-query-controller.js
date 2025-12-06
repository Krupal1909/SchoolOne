const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const clientQueryModel = {
    Subject: 'required',
    Description: 'required',
};

// create, update and delete - ClientQuery
exports.ManageClientQuery = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, clientQueryModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let clientQueryStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_CLIENT_QUERY);
        let clientQueryPendingStatusId = clientQueryStatus.find((e) => e.dataValues.Status == enums.ClientQueryStatus.Pending.key).StatusId;

        // create object from request data
        let objToManage = new Object({
            Subject: req.body.Subject,
            Description: req.body.Description,
            Remark: req.body.Remark,
            WorkFlowStatusId: req.body.WorkFlowStatusId ?? clientQueryPendingStatusId,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            if (req.token.UserRoleId != enums.UserRole.SuperAdmin.value) {
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                });
            }

            await db.ClientQuery.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.CLIENT_QUERY_DELETED : con.CLIENT_QUERY_UPDATED;
        }

        // it will create new record
        else {
            objToManage.TicketId = Math.floor(100000 + Math.random() * 900000).toString();
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.ClientQuery.create(objToManage);
            resMes = con.CLIENT_QUERY_CREATED;
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.ClientQuery,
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

// get all application form
exports.GetAllClientQuery = async function (req, res) {
    try {
        let cond = {
            IsDeleted: false,
        };

        // in into branch
        if (req.token.BranchId) {
            cond.BranchId = parseInt(req.token.BranchId);
        }

        let responseData = await db.ClientQuery.findAndCountAll({
            where: cond,
            attributes: {
                include: [[Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus']],
            },
            include: [
                {
                    model: db.WorkFlowStatus,
                    as: 'WorkFlowStatusIdData',
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.ClientQuery,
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

// get ClientQuery by Id
exports.GetClientQueryById = async function (req, res) {
    try {
        let responseData = await db.ClientQuery.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.ClientQuery,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Subject,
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
