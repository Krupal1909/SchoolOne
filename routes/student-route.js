var studentController = require('../controller/student/student-controller');
const studentAssessmentController = require('../controller/student/student-assessment-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.get('/getNewRollNumber', validateUser, studentController.GetNewRollNumber);
    app.get('/studentByParent', validateUser, studentController.ParentByStudentDetails);
    app.post('/manageStudent', validateUser, authPermission([modules.users_students_add, modules.users_students_edit, modules.users_students_delete]), studentController.ManageStudent);
    app.post('/manageStudentAttendance', validateUser, studentController.ManageAttendance);
    app.post('/getAllStudent', validateUser, studentController.GetAllStudent);
    app.post('/getAllStudentName', validateUser, studentController.GetAllStudentName);
    // get student by filter
    app.post('/GetStudentsByFilter', validateUser, studentController.GetStudentsByFilter);
    app.post('/getStudentsByClassBoard', validateUser, studentController.GetStudentsByClassBoard);
    app.post('/getStudentsByFilterV2', validateUser, studentController.GetStudentsByFilterV2);

    app.get('/getStudentById/:id', validateUser, studentController.GetStudentById);
    app.get('/getStudentByUserId/:UserId', validateUser, studentController.GetStudentById);
    app.post('/bulkImportStudent', validateUser, authPermission([modules.users_students_add]), studentController.BulkImportStudent);
    app.post('/bulkDeleteStudent', validateUser, authPermission([modules.users_students_delete]), studentController.BulkDeleteStudent);
    app.post('/bulkAluminaStudent', validateUser, authPermission([modules.users_students_add]), studentController.BulkAluminaStudent);
    app.post('/moveStudentToNextAcademicYear', validateUser,authPermission([modules.academic_move_students_move_students]),studentController.MoveStudentToNextAcademicYear);
    app.post('/downloadExcelStudent', validateUser, authPermission([modules.users_students_add]), studentController.DownloadExcelStudent);
    app.post('/downloadExcelToUpdateStudent', validateUser, authPermission([modules.users_students_add, modules.users_students_edit, modules.users_students_delete]), studentController.DownloadExcelToUpdateStudent2);
    app.post('/bulkUpdateStudent', validateUser, authPermission([modules.users_students_add, modules.users_students_edit, modules.users_students_delete]), studentController.BulkUpdateStudent2);
    app.put('/student/status/:id', validateUser, studentController.UpdateStatusStudent);
    app.delete('/student/:id', validateUser, studentController.DeleteStudent);
    app.get('/getAcademicYearStudentWise', validateUser, studentController.GetAcademicYearStudentWise);
    app.get('/getStudentByAcademicYearId', validateUser, studentController.GetStudentByAcademicYearId);

    // Student Assessment
    app.post('/getAllStudentAssessment', validateUser, studentAssessmentController.GetAllStudentAssessment);
    app.post('/getIndividualStudentAssessment', validateUser, studentAssessmentController.GetIndividualStudentAssessment);

    // download student certificate
    app.get('/downloadStudentCertificate/:studentAcademicYearMappingId', validateUser, authPermission([modules.users_students_download_student_certification]), studentController.DownloadStudentCertificate);

    // student report
    app.get('/downloadStudentCasteWiseReport', validateUser, authPermission([modules.reports_student_individual_report_view]), studentController.DownloadStudentCasteWiseReport);

    app.post('/switchStudentProfile', validateUser, studentController.SwitchStudentProfile);

    // get all student by devExtreme
    app.post('/getAllStudentWithDevExtremeFilter', validateUser, studentController.GetAllStudentWithDevExtremeFilter);
};
