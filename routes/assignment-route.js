var assignmentTypeCont = require('../controller/assignment/assignment-type-controller');
var assignmentManage = require('../controller/assignment/assignment-controller');
var assignmentSubmission = require('../controller/assignment/assignment-submission-controller');
var assignmentReport = require('../controller/assignment/assignment-report-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Assignment Type
    app.post('/manageAssignmentType', validateUser, authPermission([modules.academic_assignments_assignment_type_manage_assignment_type]), assignmentTypeCont.ManageAssignmentType);
    app.post('/bulkDeleteAssignmentType', validateUser, authPermission([modules.academic_assignments_assignment_type_manage_assignment_type]), assignmentTypeCont.BulkDeleteAssignmentType);
    app.get('/getAllAssignmentType', validateUser, assignmentTypeCont.GetAllAssignmentType);
    app.get('/getAssignmentTypeById/:id', validateUser, authPermission([modules.academic_assignments_assignment_type_view_assignment_type, modules.academic_assignments_assignment_type_manage_assignment_type]), assignmentTypeCont.GetAssignmentTypeById);
    app.get('/getAllAssignmentTypeWithCount', validateUser, assignmentTypeCont.GetAllAssignmentTypeWithCount);

    // Assignment
    app.get('/getNewAssignmentNumber', validateUser, assignmentManage.GetNewAssignmentNumber);
    app.post('/getAllAssignmentName', validateUser, assignmentManage.GetAllAssignmentName);
    app.post('/getStudentsForAssignmentRemark', validateUser, assignmentManage.GetStudentsForAssignmentRemark);
    app.post('/manageAssignment', validateUser, authPermission([modules.academic_assignments_add, modules.academic_assignments_edit, modules.academic_assignments_delete]), assignmentManage.ManageAssignment);
    app.post('/getAllAssignment', validateUser, authPermission([modules.academic_assignments_view]), assignmentManage.GetAllAssignment);
    app.get('/getAssignmentById/:assignmentId', validateUser, authPermission([modules.academic_assignments_view, modules.academic_assignments_edit]), assignmentManage.GetAssignmentById); // for student upload assignment
    app.post('/bulkInsertAssignmentRemark', validateUser, authPermission([modules.academic_assignments_remarks_add]), assignmentManage.BulkInsertAssignmentRemark);
    app.post('/downloadExcelAssignment', validateUser, authPermission([modules.academic_assignments_add]), assignmentManage.DownloadExcelAssignment);
    app.post('/getAllAssignmentByAssignmentType/:assignmentTypeId', validateUser, assignmentManage.GetAllAssignmentByAssignmentType);

    // Assignment Submission
    app.post('/uploadAssignment', validateUser, assignmentSubmission.UploadAssignment);
    app.get('/getAllAssignmentHistory', validateUser, assignmentSubmission.GetAllAssignmentHistory);
    app.post('/reviewAssignment', validateUser, assignmentSubmission.ReviewAssignment);
    app.get('/getSubmissionsByAssignmentId/:assignmentId', validateUser, authPermission([modules.academic_assignments_view_submission]), assignmentSubmission.GetSubmissionsByAssignmentId);
    app.get('/viewSubmission/:submissionId', validateUser, assignmentSubmission.ViewSubmission);

    // Assignment Report
    app.post('/downloadImageAssignmentReport', validateUser, authPermission([modules.reports_assignments_report_view]), assignmentReport.DownloadImageAssignmentReport);
    app.post('/downloadExcelAssignmentReport', validateUser, authPermission([modules.reports_assignments_report_view]), assignmentReport.DownloadExcelAssignmentReport);
    app.post('/downloadImageAssignmentWeeklyReport', validateUser, authPermission([modules.reports_assignments_weekly_report_view]), assignmentReport.DownloadImageAssignmentWeeklyReport);
    app.post('/downloadExcelAssignmentWeeklyReport', validateUser, authPermission([modules.reports_assignments_weekly_report_view]), assignmentReport.DownloadExcelAssignmentWeeklyReport);
};
