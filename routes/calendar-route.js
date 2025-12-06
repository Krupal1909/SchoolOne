var calendarCont = require('../controller/calendar/calendar-controller');
var calendarCategoryCont = require('../controller/calendar/calender-category-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageCalendar', validateUser, authPermission([modules.calendar_add, modules.calendar_view, modules.calendar_edit, modules.calendar_calendar_event_manage]), calendarCont.ManageCalendar);
    app.get('/calendarByUser', validateUser, authPermission([modules.calendar_view]), calendarCont.GetAllCalendarByUser);
    app.get('/calendarById/:id', validateUser, authPermission([modules.calendar_view, modules.calendar_edit]), calendarCont.GetCalendarById);
    // app.get('/calendarCategoryByUser', validateUser, calendarCont.GetAllCalendarCategoryByUser)
    // app.get('/calendarByCategory/:category', validateUser, calendarCont.GetAllCalendarByCategory)


    app.post('/manageCalendarCategory', validateUser, authPermission([modules.calendar_category_manage_category]), calendarCategoryCont.ManageCalendarCategory);
    app.get('/getAllCalendarCategory', validateUser, authPermission([modules.calendar_category_view_category]), calendarCategoryCont.GetAllCalendarCategory);
    app.get('/getAllCalendarCategoryName', validateUser, calendarCategoryCont.GetAllCalendarCategoryName);
    app.get('/getCalendarCategoryById/:id', validateUser,authPermission([modules.calendar_category_view_category, modules.calendar_category_manage_category]), calendarCategoryCont.GetCalendarCategoryById);
};
 