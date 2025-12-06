var dailyIncomeCrud = require('../controller/daily-income/daily-income-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageDailyIncome', validateUser, authPermission([modules.transaction_income_add, modules.transaction_income_edit, modules.transaction_income_delete]), dailyIncomeCrud.ManageDailyIncome);
    app.get('/getAllDailyIncome', validateUser, authPermission([modules.transaction_income_view]), dailyIncomeCrud.GetAllDailyIncome);
    app.get('/getDailyIncomeById/:id', validateUser, authPermission([modules.transaction_income_view]), dailyIncomeCrud.GetDailyIncomeById);
};
