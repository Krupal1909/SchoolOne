var driverController = require('../controller/driver/driver-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Driver
    app.post('/manageDriver', validateUser, authPermission([modules.users_drivers_add, modules.users_drivers_edit, modules.users_drivers_delete]), driverController.ManageDriver);
    app.get('/getAllDriver', validateUser, driverController.GetAllDriver);
    app.get('/getDriverById/:id', validateUser, authPermission([modules.users_drivers_view, modules.users_drivers_edit]), driverController.GetDriverById);
    app.post('/bulkImportDriver', validateUser, authPermission([modules.users_drivers_add]), driverController.BulkImportDriver);
    app.post('/bulkDeleteDriver', validateUser, authPermission([modules.users_drivers_delete]), driverController.BulkDeleteDriver);
};
