var classController = require('../controller/class/class-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageClass', validateUser, authPermission([modules.academic_classes_add, modules.academic_classes_edit, modules.academic_classes_delete]), classController.ManageClass);
    app.get('/getClassById/:id', validateUser,authPermission([modules.academic_classes_view, modules.academic_classes_edit]), classController.GetClassById);
    app.get('/getAllClassName', validateUser, classController.GetAllClassName);
    app.get('/getAllClassNameList', validateUser, classController.getAllClassNameList);
    app.post('/getAllClass', validateUser, classController.GetAllClass);
    app.post('/bulkImportClass', validateUser, authPermission([modules.academic_classes_add]), classController.BulkImportClass);
    app.post('/bulkDeleteClass', validateUser, authPermission([modules.academic_classes_delete]), classController.BulkDeleteClass);
};
