const controller = require('../controller/expense-category/expense-category-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageDailyExpenseCategory', validateUser, authPermission([modules.transaction_expenses_category_manage]), controller.ManageExpenseCategory);
    app.get('/getAllDailyExpenseCategory', validateUser, authPermission([modules.transaction_expenses_category_view]), controller.GetAllExpenseCategory);
    app.get('/getAllExpensesCategoryName', validateUser, controller.GetAllExpenseCategoryName);
};
