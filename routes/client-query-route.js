var clientQueryController = require('../controller/client-query/client-query-controller');
const validateUser = require('../utilities/validate-user');
module.exports = function (app) {
    // CRM Query
    app.post('/manageClientQuery', validateUser, clientQueryController.ManageClientQuery);
    app.get('/getAllClientQuery', validateUser, clientQueryController.GetAllClientQuery);
    app.get('/getClientQueryById/:id', validateUser, clientQueryController.GetClientQueryById);
};
