var controller = require('../controller/bus-stops/bus-stops-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageBusStops', validateUser, authPermission([modules.transportation_stops_add, modules.transportation_stops_edit, modules.transportation_stops_delete]), controller.ManageBusStops);
    app.get('/getBusStopById/:Id', validateUser, authPermission([modules.transportation_stops_view]), controller.GetBusStopById);
    app.get('/getAllBusStops', validateUser, authPermission([modules.transportation_stops_view]), controller.GetAllBusStops);
    app.get('/getAllBusStopsName', validateUser, controller.GetAllBusStopsName);
    app.get('/downloadExcelBusStops', validateUser, controller.DownloadExcelBusStops);
    app.post('/bulkDeleteBusStops', validateUser, authPermission([modules.transportation_stops_delete]), controller.BulkDeleteBusStops);
};
