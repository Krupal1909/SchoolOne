var subjectController = require('../controller/subject/subject-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageSubject', validateUser, authPermission([modules.academic_subjects_add, modules.academic_subjects_edit, modules.academic_subjects_delete]), subjectController.ManageSubject);
    app.get('/getAllSubject', validateUser, subjectController.GetAllSubject);
    app.get('/getSubjectById/:id', validateUser, authPermission([modules.academic_subjects_view, modules.academic_subjects_edit]), subjectController.GetSubjectById);
    app.post('/bulkImportSubject', validateUser, authPermission([modules.academic_subjects_add]), subjectController.BulkImportSubject);
    app.post('/bulkDeleteSubject', validateUser, authPermission([modules.academic_subjects_delete]), subjectController.BulkDeleteSubject);
};
