var examTypeCont = require('../controller/exam/exam-type-controller');
var examCont = require('../controller/exam/exam-controller');
var examQuestionPaper = require('../controller/exam/exam-question-paper');
var examMarkCont = require('../controller/exam/exam-mark-controller');
var examReport = require('../controller/exam/exam-report-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Exam Type
    app.post('/manageExamType', validateUser, authPermission([modules.academic_exams_exam_type_manage_exam_type]), examTypeCont.ManageExamType);
    app.post('/bulkDeleteExamType', validateUser, authPermission([modules.academic_exams_exam_type_manage_exam_type]), examTypeCont.BulkDeleteExamType);
    app.get('/getAllExamType', validateUser, examTypeCont.GetAllExamType);
    app.get('/getAllExamTypeName', validateUser, examTypeCont.GetAllExamTypeName);
    app.get('/getExamTypeById/:id', validateUser, authPermission([modules.academic_exams_exam_type_view_exam_type, modules.academic_exams_exam_type_manage_exam_type]), examTypeCont.GetExamTypeById);
    app.post('/createDefualtExamType', validateUser, authPermission([modules.academic_exams_exam_type_manage_exam_type]), examTypeCont.createDefualtExamType);

    // Exam
    app.post('/getAllExamNamesByFilter', validateUser, examCont.GetAllExamNamesByFilter);
    app.post('/manageExam', validateUser, authPermission([modules.academic_exams_add, modules.academic_exams_edit, modules.academic_exams_delete]), examCont.ManageExam);
    app.post('/bulkUpdateExamStatus', validateUser, authPermission([modules.academic_exams_edit, modules.academic_exams_live_exam]), examCont.BulkUpdateExamStatus);
    app.post('/bulkDeleteExam', validateUser, authPermission([modules.academic_exams_delete]), examCont.BulkDeleteExam);
    app.post('/bulkImportExam', validateUser, authPermission([modules.academic_exams_add, modules.academic_exams_on_screen_menage_on_screen]), examCont.BulkImportExam);
    app.post('/getAllExam', validateUser, examCont.GetAllExam);
    app.get('/getAllExamForStudent', validateUser, examCont.GetAllExamForStudent);
    app.get('/getExamById/:id', validateUser, authPermission([modules.academic_exams_view, modules.academic_exams_edit]), examCont.GetExamById);
    app.get('/checkStudentEligibilityForExam/:examId', validateUser, examCont.CheckStudentEligibilityForExam);
    app.get('/downloadExcelExam', validateUser, authPermission([modules.academic_exams_add]), examCont.DownloadExcelExam);

    // Exam Question Paper
    app.get('/examQuestionList/:examId', validateUser, authPermission([modules.academic_exams_redirect_to_exam_paper_view]), examQuestionPaper.GetAllQuestionByExamId);
    app.post('/importQuestions', validateUser, authPermission([modules.academic_exams_redirect_to_exam_paper_manage]), examQuestionPaper.ImportQuestions);
    app.get('/getQuestionPaperForStudent/:examId', validateUser, examQuestionPaper.GetQuestionPaperForStudent);
    app.post('/manageQuestion', validateUser, authPermission([modules.academic_exams_redirect_to_exam_paper_manage]), examQuestionPaper.ManageQuestion);
    app.post('/submitExamPaper', validateUser, authPermission([modules.academic_exams_redirect_to_exam_paper_manage]), examQuestionPaper.SubmitExamPaper);

    // Marks
    app.post('/updateExamMarkAttachment', validateUser, examMarkCont.UpdateExamMarkAttachment);
    app.post('/getStudentsToInsertMark', validateUser, examMarkCont.GetStudentsToInsertMark);
    app.post('/insertMarkForOfflineExam', validateUser, authPermission([modules.academic_marks_add]), examMarkCont.InsertMarkForOfflineExam);
    app.post('/getAllExamMark', validateUser, authPermission([modules.academic_marks_view]), examMarkCont.GetAllExamMark);
    app.post('/getAnswerPaperToCheck', validateUser, authPermission([modules.academic_marks_check_paper]), examMarkCont.GetAnswerPaperToCheck);
    app.post('/submitCheckedPaperByFaculty', validateUser, examMarkCont.SubmitCheckedPaperByFaculty);
    app.post('/downloadExcelExamMark', validateUser, authPermission([modules.academic_marks_add]), examMarkCont.DownloadExcelExamMark);

    // Exam Report
    app.post('/downloadImageExamSetWeeklyReport', validateUser, authPermission([modules.reports_exam_report_view]), examReport.DownloadImageExamSetWeeklyReport);
    app.post('/downloadExcelExamSetWeeklyReport', validateUser, authPermission([modules.reports_exam_report_view]), examReport.DownloadExcelExamSetWeeklyReport);
    app.post('/getAllToppersData', validateUser, examReport.GetAllToppersData);
};
