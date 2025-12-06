var syllabusController = require('../controller/syllabus/syllabus-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageSyllabus', validateUser, authPermission([modules.academic_syllabus_add, modules.academic_syllabus_delete, modules.academic_syllabus_chapters_manage_chapters, modules.academic_syllabus_upload, modules.academic_syllabus_upload_edit, modules.academic_syllabus_upload_delete, modules.academic_syllabus_upload_upload]), syllabusController.ManageSyllabus);
    app.get('/getAllSyllabus', validateUser, authPermission([modules.academic_syllabus_view, modules.academic_syllabus_chapters_view_chapters, modules.academic_syllabus_upload_view_attachment]), syllabusController.GetAllSyllabus);
    app.get('/getSyllabusById/:id', validateUser, authPermission([modules.academic_syllabus_view, modules.academic_syllabus_chapters_view_chapters, modules.academic_syllabus_chapters_manage_chapters]), syllabusController.GetSyllabusById);
    app.post('/bulkImportSyllabus', validateUser, authPermission([modules.academic_syllabus_add]), syllabusController.BulkImportSyllabus);
    app.post('/bulkDeleteSyllabus', validateUser, syllabusController.BulkDeleteSyllabus);
    app.post('/updateSyllabusStatus', validateUser, authPermission([modules.academic_syllabus_chapters_manage_chapters]), syllabusController.UpdateSyllabusStatus);
};
