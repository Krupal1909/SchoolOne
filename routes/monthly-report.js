var controller = require('../controller/student-reports/study-controller');
var healthReportController = require('../controller/student-reports/health-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Study Report
    app.post('/getUsersForMonthlyStudyReport', validateUser, authPermission([modules.reports_monthly_study_report_add, modules.reports_monthly_study_report_view]), controller.GetUsersForMonthlyStudyReport);
    app.post('/insertStudyReport', validateUser, authPermission([modules.reports_monthly_study_report_add]), controller.InsertStudyReport);
    app.post('/updateStudyReportFeedback/:id', validateUser, controller.UpdateFeedback);
    app.post('/GetAllStudyReport', validateUser, authPermission([modules.reports_monthly_study_report_view]), controller.GetAllStudyReport);
    app.post('/UpdateStudyReport', validateUser, authPermission([modules.reports_monthly_study_report_edit]), controller.UpdateStudyReport);
    app.post('/BulkDeleteStudyReport', validateUser, authPermission([modules.reports_monthly_study_report_delete]), controller.BulkDeleteStudyReport);

    // Health Report
    app.post('/getUsersForMonthlyHealthReport', validateUser, authPermission([modules.utility_health_monthly_health_report_view]), healthReportController.GetUsersForMonthlyHealthReport);
    app.post('/insertHealthReport', validateUser, authPermission([modules.utility_health_monthly_health_report_add]), healthReportController.InsertHealthReport);
    app.post('/GetAllHealthReport', validateUser, authPermission([modules.utility_health_monthly_health_report_view]), healthReportController.GetAllHealthReport);
    app.post('/UpdateHealthReport', validateUser, healthReportController.UpdateHealthReport);
    app.post('/BulkDeleteHealthReport', validateUser, authPermission([modules.utility_health_monthly_health_report_delete]), healthReportController.BulkDeleteHealthReport);
};
