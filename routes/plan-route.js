var planController = require('../controller/plan/plan-controller');
var planPurchaseController = require('../controller/plan/plan-purchase-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // plan
    app.post('/managePlan', validateUser, planController.ManagePlan);
    app.get('/getAllPlanForWebsite', validateUser, planController.GetAllPlanForWebsite);
    app.get('/getAllPlan', validateUser, planController.GetAllPlan);
    app.get('/getAllDefaultPlan', validateUser, planController.GetAllDefaultPlan);
    app.get('/getPlanById/:id', validateUser, planController.GetPlanById);

    // plan purchase
    app.post('/purchaseFreePlan', validateUser, planPurchaseController.PurchaseFreePlan);
    app.post('/planRazorpayCreateOrder', validateUser, planPurchaseController.PlanRazorpayCreateOrder);
    app.post('/planRazorpayOrderSuccess', validateUser, planPurchaseController.PlanRazorpayOrderSuccess);
    app.post('/planRazorpayOrderFailed', validateUser, planPurchaseController.PlanRazorpayOrderFailed);
    app.get('/getAllPlanPurchaseHistory', validateUser, planPurchaseController.GetAllPlanPurchaseHistory);
    app.get('/getUpgradePlanCalculation', validateUser, planPurchaseController.GetUpgradePlanCalculation);
    app.post('/upgradePlanRazorpayCreateOrder', validateUser, planPurchaseController.UpgradePlanRazorpayCreateOrder);
    app.post('/upgradePlanRazorpayOrderSuccess', validateUser, planPurchaseController.UpgradePlanRazorpayOrderSuccess);
    app.post('/upgradePlanRazorpayOrderFailed', validateUser, planPurchaseController.UpgradePlanRazorpayOrderFailed);

    // Open api
    app.get('/openGetAllPlan', planController.GetAllPlan);
};
