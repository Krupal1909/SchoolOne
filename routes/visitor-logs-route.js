var logCrud = require('../controller/visitor-logs/visitor-log-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageVisitorLogs', validateUser, authPermission([modules.utility_visitor_logs_add, modules.utility_visitor_logs_edit, modules.utility_visitor_logs_delete]), logCrud.ManageVisitorLogs);
    app.post('/getAllVisitorLogs', validateUser, authPermission([modules.utility_visitor_logs_view]), logCrud.GetAllVisitorLogs);
};
