var hallTicketCrud = require('../controller/hall-ticket/hall-ticket-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/generateHallTicket', validateUser, authPermission([modules.academic_admit_card_view]), hallTicketCrud.GenerateHallTicket);
    app.get('/getAllHallTicket', validateUser, authPermission([modules.academic_admit_card_add, modules.academic_admit_card_view]), hallTicketCrud.GetAllHallTicket);
    app.get('/downloadHallTicket/:hallTicketHistoryId', validateUser, hallTicketCrud.DownloadHallTicket);
    app.get('/downloadHallTicketByUser/:hallTicketHistoryId', validateUser, hallTicketCrud.DownloadHallTicketByUser);
};
