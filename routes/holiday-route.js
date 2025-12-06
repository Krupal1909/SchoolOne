var holidayCont = require('../controller/holiday/holiday-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageHoliday', validateUser, authPermission([modules.attendance_holiday_add, modules.attendance_holiday_edit, modules.attendance_holiday_delete]), holidayCont.ManageHoliday);
    app.get('/getHolidayById/:id', validateUser, authPermission([modules.attendance_holiday_view, modules.attendance_holiday_edit]), holidayCont.GetHolidayById);
    app.get('/getAllHoliday', validateUser, authPermission([modules.attendance_holiday_view]), holidayCont.GetAllHoliday);
    app.get('/getAllHolidayName', validateUser, holidayCont.GetAllHolidayName);
    app.post('/bulkDeleteHoliday', validateUser, authPermission([modules.attendance_holiday_delete]), holidayCont.BulkDeleteHoliday);
};
