var supportController = require('../controller/support/support-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageSupport', validateUser, supportController.ManageSupport);
    app.get('/getAllSupport', validateUser, supportController.GetAllSupport);
    app.post('/updateSupportStatus', validateUser, supportController.UpdateSupportStatus);
    app.get('/getSupportById/:id', validateUser, supportController.GetSupportById);
    app.put('/support/status', validateUser, supportController.UpdateSupportTicketStatus);
};
