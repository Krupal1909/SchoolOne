const instituteController = require('../controller/inquiry-report/inquiry-report-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.get('/getInquiryData', validateUser, instituteController.GetInquiryReportData);
    app.post('/getConsolidateData', validateUser, instituteController.getAllConsolidateData);
};
