var controller = require('../controller/contentReport/content-report.controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/createContentReport', validateUser, controller.CreateContentReport);
    app.get('/getAllContentReportTypeName', validateUser, controller.GetAllContentReportTypeName);
};
