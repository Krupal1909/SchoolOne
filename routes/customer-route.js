var customerController = require('../controller/customer/customer-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageCustomer', validateUser, customerController.ManageCustomer);
    app.get('/getAllCustomer', validateUser, customerController.GetAllCustomer);
    app.get('/getAllCustomerName', validateUser, customerController.GetAllCustomerName);
    app.get('/getCustomerById/:id', validateUser, customerController.GetIdeaCustomerById);
    app.get('/GetPaymentByCustomerId/:id', validateUser, customerController.GetPaymentByCustomerId);
};
