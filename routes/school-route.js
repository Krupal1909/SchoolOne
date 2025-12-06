const schoolController = require('../controller/school/school-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageSchool', validateUser, authPermission([modules.academic_schools_add, modules.academic_schools_edit, modules.academic_schools_delete]), schoolController.ManageSchool);
    app.post('/bulkImportSchool', validateUser, authPermission([modules.academic_schools_add]), schoolController.BulkImportSchool);
    app.get('/getSchoolById/:id', validateUser, authPermission([modules.academic_schools_view, modules.academic_schools_edit]), schoolController.GetSchoolById);
    app.get('/getAllSchool', validateUser, schoolController.GetAllSchool);
    app.get('/getAllSchoolName', validateUser, schoolController.GetAllSchoolName);
    app.post('/bulkDeleteSchool', validateUser, authPermission([modules.academic_schools_delete]), schoolController.BulkDeleteSchool);
};
