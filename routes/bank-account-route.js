var bankAccountController = require('../controller/bank-account/bank-account-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageBankAccount', validateUser, bankAccountController.ManageBankAccount);
    app.get('/getAllBankAccount', validateUser, bankAccountController.GetAllBankAccount);
    app.get('/getAllBankAccountName', validateUser, bankAccountController.GetAllBankAccountName);
    app.get('/getBankAccountById/:id', validateUser, bankAccountController.GetBankAccountById);
};
