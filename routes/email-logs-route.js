var emailLogsController = require('../controller/email-log/email-log-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // EmailLogs
    app.get('/getAllEmailLogs', validateUser, emailLogsController.GetAllEmailLogs);
};
