var newEventController = require('../controller/new-event/new-event-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageNewEvent', validateUser, newEventController.ManageNewEvent);
    app.get('/getAllNewEvent', validateUser, newEventController.GetAllNewEvent);
    app.get('/getNewEventById/:id', validateUser, newEventController.GetNewEventById);
    app.get('/getNewEventByEventDaysId/:id', validateUser, newEventController.GetNewEventByEventDaysId);
    app.get('/GetNewEventBookingInvoiceById/:id', validateUser, newEventController.GetNewEventBookingInvoiceById);
    app.get('/getPassesByNewEventUserBookingId/:id', validateUser, newEventController.GetPassesByNewEventUserBookingId);
    app.post('/ManageNewEventUserBooking', validateUser, newEventController.ManageNewEventUserBooking);
    app.get('/GetNewEventMyBooking', validateUser, newEventController.GetNewEventMyBooking);
    app.post('/cancelEventDays', validateUser, newEventController.CancelEventDays);
};
