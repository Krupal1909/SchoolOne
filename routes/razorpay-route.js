const controller = require('../controller/webhooks/razorpay-controller');
const validateUser = require('../utilities/validate-user');

module.exports = (app) => {
    app.get('/razorpay/create-order/:id', validateUser, controller.createOrder);
    app.post('/razorpay/verify-payment', validateUser, controller.verifyPayment);
    app.post('/razorpay/webhook', controller.webhookHandler);

    app.post('/razorpay/canteen-verify-payment', validateUser, controller.CanteenVerifyPayment);
    app.get('/getAllPaymentTransaction', validateUser, controller.GetAllPaymentTransaction);
    app.post(
        '/razorpay/custom-webhooks',
        validateUser,
        controller.CustomWebhookHandler
    );

    // Get All Settlements
    app.post('/razorpay/getSettlementsRecon', validateUser, controller.GetSettlementRecon);
    app.get('/razorpay/getAllRefundRazorpay', validateUser, controller.GetAllRefundRazorpay);
    app.get('/getAllRazorpayCredentialsName', validateUser, controller.GetAllRazorpayCredentials);
    app.post('/razorpay/getSettlements', validateUser, controller.GetAllSettlements);
    app.post('/razorpay/getSettlementsBySettlementId', validateUser, controller.GetSettlementsBySettlementId);
};
