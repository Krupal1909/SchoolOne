var dashboardController = require('../controller/dashboard/dashboard-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // DashboardConfig
    app.get('/getDashboard', validateUser, dashboardController.GetDashboard);
    app.get('/getUpcomingBirthdays', validateUser, dashboardController.GetUpcomingBirthdays);
    app.get('/getDashboardConfig', validateUser, dashboardController.GetDashboardConfig);
    app.post('/manageDashboardConfig', validateUser, dashboardController.ManageDashboardConfig);

    app.get('/getTotalFeesDashboard', validateUser, dashboardController.GetTotalFeesDashboard);
};
