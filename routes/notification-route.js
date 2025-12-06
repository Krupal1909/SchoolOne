const notificationCont = require('../controller/notification/notification-controller');
const notificationConfigurationCont = require('../controller/notification/notification-configuration-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.get('/getPendingNotificationCount', validateUser, notificationCont.GetPendingNotificationCount);
    app.get('/getAllNotification', validateUser, notificationCont.GetAllNotificationByUser);
    app.post('/updateNotificationStatus', validateUser, notificationCont.UpdateNotificationStatus);

    // Notification configuration
    app.get('/getAllNotificationConfiguration', validateUser, notificationConfigurationCont.GetAllNotificationConfiguration);
    app.post('/updateNotificationConfiguration', validateUser, notificationConfigurationCont.UpdateNotificationConfiguration);
};
