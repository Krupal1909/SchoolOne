const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

// get all notification configuration
exports.GetAllNotificationConfiguration = async function (req, res) {
    try {
        let dbNotificationConf = await db.NotificationConfiguration.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
        });
        let responseData = await db.ReferenceData.findAndCountAll({
            where: {
                EntityType: constants.REF_ENTITY_NOTIFICATION_EVENT,
            },
            raw: true,
        });

        responseData.rows.forEach((data) => {
            let dbNotConf = dbNotificationConf.find((e) => e.EventId == data.Id);
            data.IsSystem = dbNotConf ? dbNotConf.IsSystem : false;
            data.IsEmail = dbNotConf ? dbNotConf.IsEmail : false;
            data.IsWhatsApp = dbNotConf ? dbNotConf.IsWhatsApp : false;
            data.ConfigurationId = dbNotConf ? dbNotConf.Id : null;
        });

        auditLog.addAuditLogs(
            AuditModules.NotificationConfig,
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

// update notification configuration
exports.UpdateNotificationConfiguration = async function (req, res) {
    try {
        let objToManage = {
            EventId: req.body.Id,
            IsSystem: req.body.IsSystem,
            IsEmail: req.body.IsEmail,
            IsWhatsApp: req.body.IsWhatsApp,
            BranchId: Number(req.token.BranchId),
        };
        if (req.body.ConfigurationId)
            await db.NotificationConfiguration.update(objToManage, {
                where: {
                    Id: req.body.ConfigurationId,
                },
                returning: true,
                plain: true,
            });
        else {
            await db.NotificationConfiguration.create(objToManage);
        }

        auditLog.addAuditLogs(
            AuditModules.NotificationConfig,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body
        );
        return res.json({
            data: constants.NOTIFICATION_CONFIG_UPDATED,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
