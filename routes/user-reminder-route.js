var userReminderController = require('../controller/user-reminder/user-reminder-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageUserReminder', validateUser, userReminderController.ManageReminder);
    app.get('/getAllUserReminder', validateUser, userReminderController.GetAllUserReminder);
    app.get('/getUserReminderById/:id', validateUser, userReminderController.GetUserReminderById);
    app.post('/UserReminderCompleted/:id', validateUser, userReminderController.UserReminderCompleted);
};
