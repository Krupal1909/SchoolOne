var locationController = require('../controller/location/location-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageLocation', validateUser, authPermission([modules.academic_location_add, modules.academic_location_edit, modules.academic_location_delete]), locationController.ManageLocation);
    app.get('/getAllLocation', validateUser, locationController.GetAllLocation);
    app.get('/getAllLocationName', validateUser, locationController.GetAllLocationName);
    app.get('/getLocationById/:id', validateUser, authPermission([modules.academic_location_view, modules.academic_location_edit]), locationController.GetLocationById);
    app.post('/bulkDeleteLocation', validateUser, authPermission([modules.academic_location_delete]), locationController.BulkDeleteLocation);
    app.get('/downloadExcelLocation', validateUser, authPermission([modules.academic_location_add]), locationController.DownloadExcelLocation);
    app.post('/bulkImportLocation', validateUser,authPermission([modules.academic_location_add]), locationController.BulkImportLocation);
};
