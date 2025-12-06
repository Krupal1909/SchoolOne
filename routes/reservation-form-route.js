var reservationFormController = require('../controller/reservation-form-setting/reservation-from-setting-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // Reservation Form Setting
    app.post('/manageReservationFormSetting', validateUser, reservationFormController.ManageReservationFormSetting);
    app.get('/getReservationFormSetting', validateUser, reservationFormController.GetReservationFormSetting);

    // student Reservation Form
    app.post('/manageStudentReservationForm', validateUser, reservationFormController.ManageStudentReservationForm);
    app.post('/getAllStudentReservationForm', validateUser, reservationFormController.GetAllStudentReservationForm);
    app.get('/getStudentReservationFormById/:id', validateUser, reservationFormController.GetStudentReservationFormById);
    app.post('/BulkDeleteStudentReservationForm', validateUser, reservationFormController.BulkDeleteReservationForm);
};
