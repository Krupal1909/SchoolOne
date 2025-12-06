var controller = require('../controller/buses/buses-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageBus', validateUser, authPermission([modules.transportation_buses_add, modules.transportation_buses_edit, modules.transportation_buses_delete]), controller.ManageBuses);
    app.get('/getAllBus', validateUser, authPermission([modules.transportation_buses_view]), controller.GetAllBuses);
    app.get('/getBusById/:Id', validateUser, authPermission([modules.transportation_buses_view]), controller.GetBusById);
    app.get('/getAllBusName', validateUser, controller.GetAllBusesName);
    app.get('/downloadExcelBus', validateUser, controller.DownloadExcelBuses);
    app.post('/bulkDeleteBus', validateUser, authPermission([modules.transportation_buses_delete]), controller.BulkDeleteBuses);
};
