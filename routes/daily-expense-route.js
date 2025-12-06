var dailyExpenseCrud = require('../controller/daily-expense/daily-expense-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageDailyExpense', validateUser, authPermission([modules.transaction_expenses_add, modules.transaction_expenses_edit, modules.transaction_expenses_delete]), dailyExpenseCrud.ManageDailyExpense);
    app.get('/getAllDailyExpense', validateUser, authPermission([modules.transaction_expenses_view]), dailyExpenseCrud.GetAllDailyExpense);
    app.get('/getDailyExpenseById/:id', validateUser, authPermission([modules.transaction_expenses_view]), dailyExpenseCrud.GetDailyExpenseById);
};
