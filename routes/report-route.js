var reportController = require('../controller/report/report-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/getAllReport', validateUser, reportController.GetAllReport);

    //Library Report
    app.post('/getAllLibraryReportData', validateUser, reportController.GetAllLibraryReportData);

    app.post('/getAllRteStudent', validateUser,reportController.getAllRteStudent);
    app.post('/getAllNewAdmission', validateUser, reportController.getAllNewAdmission);
    app.post('/getAllSiblingReport', validateUser, reportController.getAllSiblingReport);
    app.post('/getAllInactiveStudents', validateUser, reportController.getAllInactiveStudents);
    app.post('/getAllMonthlyBirthdays', validateUser, reportController.getAllMonthlyBirthdays)
    app.post('/getAllPromotedStudentReport', validateUser, reportController.GetAllPromotedStudentReport)

    //Class wise student-count And Student Details
    app.post('/getClassWiseStudentCount', validateUser, reportController.GetClassWiseStudentCount)
    app.post('/getClassWiseStudentDetails', validateUser, reportController.GetClassWiseStudentDetails)

    //Get Book Issue And Return Report Data
    app.post('/getAllBookIssueAndReturnReportData', validateUser, reportController.GetAllBookIssueAndReturnReportData)
    app.post('/getOverdueBookReportData', validateUser, reportController.GetOverdueBookReportData)

    // Get gate-pass data
    app.post('/getAllGatePassReportData', validateUser, reportController.GetAllGatePassReportData);
    app.post('/getAllICardGeneratedReportData', validateUser, reportController.GetAllICardGeneratedReportData);
    app.post('/getAllCertificateGeneratedReportData', validateUser, reportController.GetAllCertificateGeneratedReportData);

};
