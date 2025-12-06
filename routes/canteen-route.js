var controller = require('../controller/canteen/canteen-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {

    // Manage Menu
    app.post('/manageCanteenMenu', validateUser, authPermission([modules.canteen_menu_add, modules.canteen_menu_edit, modules.canteen_menu_delete]), controller.ManageCanteenMenu);

    // Get All Menu
    app.get('/getAllCanteenMenu', validateUser, controller.GetAllCanteenMenu);

    // Get Menu ById
    app.get('/getCanteenMenuById/:id', validateUser,  controller.GetCanteenMenuById);

    // Get Menu Name 
    app.get('/getAllMenuName', validateUser, controller.GetAllMenuName)

    // Get All Menu By StartDate and EndDate
    app.post('/getCanteenMenuByStartDateAndEndDate', validateUser, controller.GetAllCanteenMenuByStartDateAndEndDate);

    // Canteen Order
    app.post('/placeCanteenOrder', validateUser, controller.PlaceCanteenOrder)

    //Get All Orders
    app.get('/getAllOrders', validateUser, controller.GetAllOrders)

    //Get Menu For Place Order
    app.get('/getCanteenMenuForPlaceOrderById/:id', validateUser, controller.GetCanteenMenuForPlaceOrderById)

    //Get Orders In CanteenOrder
    app.get('/getAllCanteenOrders', validateUser, controller.GetAllCanteenOrders)

    //Update Attendance Canteen Orders
    app.post('/updateAttendanceStatus', validateUser, authPermission([modules.canteen_canteen_orders_attendance]), controller.UpdateAttendanceStatus)

    //Display User Paid Orders
    app.get('/getAllConfirmOrders', validateUser, controller.GetAllConfirmOrders)

    //DevExtreme Server Side Filtering

    app.post('/getAllCanteenMenuDevExtreme', validateUser, authPermission([modules.canteen_menu_view]), controller.GetAllCanteenMenuDevExtreme)

    app.post('/getAllOrdersDevExtreme', validateUser, controller.GetAllOrdersDevExtreme)

    app.post('/getAllCanteenOrdersDevExtreme', validateUser, controller.GetAllCanteenOrdersDevExtreme);


    app.post('/cancelOrder', validateUser, controller.CancelOrders);
};