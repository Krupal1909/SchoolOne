var auditLogs = require('../controller/audit-logs/audit-log-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.get('/auditLogsList', validateUser, authPermission([modules.utility_audit_logs_view]), auditLogs.getAllAuditLog);
    app.post('/getAllAuditLog', validateUser, authPermission([modules.utility_audit_logs_view]), auditLogs.GetAllAuditLog);
    // app.post('/addAuditLogs', validateUser, auditLogs.addAuditLogs);
    // app.post('/updateAuditLogs', auditLogs.update);
};
