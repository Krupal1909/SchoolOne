var controller = require('../controller/food-menu/food-menu-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/ManageFoodMenu', validateUser, controller.ManageFoodMenu);
    app.get('/GetAllFoodMenu', validateUser, controller.GetAllFoodMenu);
    app.get('/GetFoodMenuById/:id', validateUser, controller.GetFoodMenuById);
    app.post('/BulkDeleteFoodMenu', validateUser, controller.BulkDeleteFoodMenu);
};
