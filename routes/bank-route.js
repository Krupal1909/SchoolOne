const bankController = require('../controller/bank/bank-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageBank', validateUser, authPermission([modules.fees_banks_add, modules.fees_banks_edit, modules.fees_banks_delete]), bankController.ManageBank);
    app.get('/getBankById/:id', validateUser, authPermission([modules.fees_banks_view]), bankController.GetBankById);
    app.get('/getAllBank', validateUser, authPermission([modules.fees_banks_view]), bankController.GetAllBank);
    app.get('/getAllBankName', validateUser, bankController.GetAllBankName);
    app.post('/bulkDeleteBank', validateUser, authPermission([modules.fees_banks_delete]), bankController.BulkDeleteBank);
};
