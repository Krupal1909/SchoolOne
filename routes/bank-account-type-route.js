var bankAccountTypeController = require('../controller/bank-account-type/bank-account-type-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // app.post('/manageBankAccountType', validateUser, bankAccountTypeController.ManageBankAccountType);
    app.get('/getAllBankAccountType', validateUser, bankAccountTypeController.GetAllBankAccountType);
    app.get('/getAllBankAccountTypeName', validateUser, bankAccountTypeController.GetAllBankAccountTypeName);
    // app.get('/getBankAccountTypeById/:id', validateUser, bankAccountTypeController.GetBankAccountTypeById);
};
