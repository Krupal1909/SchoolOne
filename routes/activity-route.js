const activityController = require('../controller/activity/activity-controller');
const activityTypeCont = require('../controller/activity/activity-type-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // activity type
    app.post('/manageActivityType', validateUser, authPermission([modules.activities_activity_function_activity_types_manage]), activityTypeCont.ManageActivityType);
    app.get('/getAllActivityType', validateUser, authPermission([modules.activities_activity_function_activity_types_view]), activityTypeCont.GetAllActivityType);
    app.get('/getAllActivityTypeName', validateUser, activityTypeCont.GetAllActivityTypeName);
    app.get('/getActivityTypeById/:id', validateUser, authPermission([modules.activities_activity_function_activity_types_view]), activityTypeCont.GetActivityTypeById);
    app.post('/bulkDeleteActivityType', validateUser, authPermission([modules.activities_activity_function_activity_types_manage]), activityTypeCont.BulkDeleteActivityType);

    // activity
    app.post('/manageActivity', validateUser, authPermission([modules.activities_activity_function_add, modules.activities_activity_function_edit, modules.activities_activity_function_delete]), activityController.ManageActivity);
    app.get('/getActivityById/:id', validateUser, authPermission([modules.activities_activity_function_view]), activityController.GetActivityById);
    app.post('/getAllActivity', validateUser, authPermission([modules.activities_activity_function_view]), activityController.GetAllActivity);
    app.post('/manageActivityStatus', validateUser, authPermission([modules.activities_activity_function_approval_and_reject]), activityController.ManageActivityStatus);
    app.post('/manageActivityDocument', validateUser, authPermission([modules.activities_activity_function_upload_image_report]), activityController.ManageActivityDocument);
    app.post('/manageActivityCompleted', validateUser, activityController.ManageActivityCompleted);
    // app.post('/bulkDeleteActivity', validateUser, activityController.BulkDeleteActivity)
};
