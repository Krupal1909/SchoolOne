const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

// get all setting
exports.GetAllSetting = async function (req, res) {
    try {
        let responseData = await db.Setting.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Setting,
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

// update setting
exports.UpdateSetting = async function (req, res) {
    try {
        if (req.body.Id) {
            await db.Setting.update(
                { EntityValue: req.body.EntityValue },
                {
                    where: {
                        Id: req.body.Id,
                    },
                    returning: true,
                    plain: true,
                }
            );
        } else {
            await db.Setting.create({
                BranchId: Number(req.token.BranchId),
                EntityName: req.body.EntityName,
                EntityValue: req.body.EntityValue,
            });
        }

        auditLog.addAuditLogs(
            AuditModules.Setting,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body,
            req.body.EntityName
        );
        return res.json({
            data: constants.SETTING_UPDATED,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
