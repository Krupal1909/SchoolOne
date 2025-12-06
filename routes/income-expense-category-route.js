var incomeExpenseCategoryController = require('../controller/income-expense-category/income-expense-category-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageIncomeExpenseCategory', validateUser, incomeExpenseCategoryController.ManageIncomeExpenseCategory);
    app.get('/getAllIncomeExpenseCategory', validateUser, incomeExpenseCategoryController.GetAllIncomeExpenseCategory);
    app.get('/getAllIncomeExpenseCategoryName', validateUser, incomeExpenseCategoryController.GetAllIncomeExpenseCategoryName);
    app.get('/getIncomeExpenseCategoryById/:id', validateUser, incomeExpenseCategoryController.GetIncomeExpenseCategoryById);
};
