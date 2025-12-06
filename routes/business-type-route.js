var businessTypeController = require('../controller/business-type/business-type-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageBusinessType', validateUser, businessTypeController.ManageBusinessType);
    app.get('/getAllBusinessType', validateUser, businessTypeController.GetAllBusinessType);
    app.get('/getBusinessTypeById/:id', validateUser, businessTypeController.GetBusinessTypeById);
};
