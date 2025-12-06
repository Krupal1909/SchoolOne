var balanceSheetController = require('../controller/balance-sheet/balance-sheet-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageBalanceSheet', validateUser, balanceSheetController.ManageBalanceSheet);
    app.post('/manageBalanceSheetTransaction', validateUser, balanceSheetController.ManageBalanceSheetTransaction);
    app.get('/getAllBalanceSheet', validateUser, balanceSheetController.GetAllBalanceSheet);
    app.get('/getAllBalanceSheetName', validateUser, balanceSheetController.GetAllBalanceSheetName);
    app.get('/getAllGstType', validateUser, balanceSheetController.GetAllGstType);
    app.get('/getAllTaxValue', validateUser, balanceSheetController.GetAllTaxValue);
    app.get('/getBalanceSheetById/:id', validateUser, balanceSheetController.GetBalanceSheetById);
    app.post('/getBalanceSheetReport', validateUser, balanceSheetController.GetBalanceSheetReport);
};
