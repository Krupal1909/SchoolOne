var adminController = require('../controller/admin/admin-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageAdmin', validateUser, authPermission([modules.users_admin_and_management_add, modules.users_admin_and_management_edit, modules.users_admin_and_management_delete]), adminController.ManageAdmin);
    app.post('/getAllAdmin', validateUser, adminController.GetAllAdmin);
    app.get('/getAdminById/:id', validateUser, authPermission([modules.users_admin_and_management_view, modules.users_admin_and_management_edit]), adminController.GetAdminById);
    app.post('/bulkImportAdmin', validateUser, authPermission([modules.users_admin_and_management_add]), adminController.BulkImportAdmin);
    app.post('/bulkDeleteAdmin', validateUser, authPermission([modules.users_admin_and_management_delete]), adminController.BulkDeleteAdmin);
    app.put('/admin/status/:id', validateUser, adminController.UpdateStatusAdmin);
    app.delete('/admin/:id', validateUser, adminController.DeleteAdmin);

    // DepartmentalWork
    app.post('/manageDepartmentalWork', validateUser, authPermission([modules.users_admin_and_management_department_work_view, modules.users_admin_and_management_department_work_manage]), adminController.ManageDepartmentalWork);
    app.get('/getAllDepartmentalWork', validateUser, authPermission([modules.users_admin_and_management_department_work_view]), adminController.GetAllDepartmentalWork);
    app.get('/getDepartmentalWorkById/:id', validateUser, authPermission([modules.users_admin_and_management_department_work_view, modules.users_admin_and_management_department_work_manage]), adminController.GetDepartmentalWorkById);
};
