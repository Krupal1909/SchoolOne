var paymentController = require('../controller/payment/payment-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/managePayment', validateUser, paymentController.ManagePayment);
    app.get('/getAllPayment', validateUser, paymentController.GetAllPayment);
    app.get('/getPaymentById/:id', validateUser, paymentController.GetPaymentById);
    app.post('/managePaymentDueDate/:id', validateUser, paymentController.UpdateCustomerDueDate);
};
