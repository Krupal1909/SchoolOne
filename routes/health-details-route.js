var healthDetailsController = require('../controller/health-details/health-details-controller');

const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // Health details
    app.post('/healthDetails', validateUser, healthDetailsController.ManageHealthDetails);
    app.post('/getAllHealthDetails', validateUser, healthDetailsController.GetAllHealthDetails);
    app.get('/getHealthDetailsById/:id', validateUser, healthDetailsController.GetHealthDetailsById);
};
