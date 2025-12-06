var feesCategoryController = require('../controller/fees/fees-category-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageFeesCategory', validateUser, authPermission([modules.fees_fees_fees_category_manage]) ,feesCategoryController.ManageFeesCategory);
    app.get('/getAllFeesCategory', validateUser, authPermission([modules.fees_fees_fees_category_view]),feesCategoryController.GetAllFeesCategory);
    app.get('/getAllFeesCategoryName', validateUser, feesCategoryController.GetAllFeesCategoryName);
    app.get('/getFeesCategoryById/:id', validateUser, feesCategoryController.GetFeesCategoryById);
};
