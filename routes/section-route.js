var sectionController = require('../controller/section/section-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageSection', validateUser, authPermission([modules.academic_section_add, modules.academic_section_edit, modules.academic_section_delete]), sectionController.ManageSection);
    app.get('/getAllSection', validateUser, sectionController.GetAllSection);
    app.get('/getSectionById/:id', validateUser, authPermission([modules.academic_section_view, modules.academic_section_edit]), sectionController.GetSectionById);
    app.post('/bulkImportSection', validateUser, authPermission([modules.academic_section_add]), sectionController.BulkImportSection);
    app.post('/bulkDeleteSection', validateUser, authPermission([modules.academic_section_delete]), sectionController.BulkDeleteSection);
};
