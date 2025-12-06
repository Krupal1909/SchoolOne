var studentLogsController = require('../controller/student-logs/student-logs-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageStudentLogs', validateUser, studentLogsController.ManageStudentLogs);
    app.get('/getAllStudentLogs/:id', validateUser, studentLogsController.GetAllStudentLogs);
    app.get('/getStudentLogsById/:id', validateUser, studentLogsController.GetStudentLogsById);
};
