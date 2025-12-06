var timingController = require('../controller/timetable/timing-controller');
var timetableController = require('../controller/timetable/timetable-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Timings
    app.get('/getAllTimingSetName', validateUser, timingController.GetAllTimingSetName);
    app.post('/manageTimingSet', validateUser, authPermission([modules.academic_timetable_timing_set_add, modules.academic_timetable_timing_set_edit, modules.academic_timetable_timing_set_delete]), timingController.ManageTimingSet);
    app.get('/getAllTimingSet', validateUser, authPermission([modules.academic_timetable_timing_set_view]), timingController.GetAllTimingSet);
    app.get('/getTimingSetById/:id', validateUser, authPermission([modules.academic_timetable_timing_set_view, modules.academic_timetable_timing_set_edit]), timingController.GetTimingSetById);
    app.post('/manageTimingSlot', validateUser, timingController.ManageTimingSlot);
    app.get('/getAllTimingSlotByTimingSet/:timingSetId', validateUser, authPermission([modules.academic_timetable_timing_set_redirect_to_timing_slot]), timingController.GetAllTimingSlotByTimingSet);
    app.get('/getTimingSlotById/:id', validateUser, timingController.GetTimingSlotById);

    // Timetable
    app.post('/manageClassRoomTimingSetAllocation', validateUser, authPermission([modules.academic_timetable_timetable_add, modules.academic_timetable_timetable_edit, modules.academic_timetable_timetable_delete]), timetableController.ManageClassRoomTimingSetAllocation);
    app.get('/getTimingSetAllocationByClassRoom/:classRoomId', validateUser, authPermission([modules.academic_timetable_timing_set_view, modules.academic_timetable_timing_set_edit]), timetableController.GetTimingSetAllocationByClassRoom);
    // app.get('/getAllClassSection', validateUser, timetableController.GetAllClassSection)
    // app.post('/manageTimingSetAllocation', validateUser, timetableController.ManageTimingSetAllocation)
    // app.get('/getTimingSetAllocationBySection/:id', validateUser, timetableController.GetTimingSetAllocationBySection)
    app.post('/updateTimetable', validateUser, timetableController.UpdateTimetable);
    app.post('/createZoomLectureInTimetable', validateUser, timetableController.CreateZoomLectureInTimetable);
    app.post('/deleteZoomLectureInTimetable', validateUser, timetableController.DeleteZoomLectureInTimetable);
    app.get('/getTimetable', validateUser, authPermission([modules.academic_timetable_timetable_view, modules.academic_timetable_view_timetable_view, modules.academic_timetable_timetable_faculty_view_view, modules.academic_timetable_timetable_faculty_view_edit_time_table_faculty_view_, modules.academic_timetable_timetable_add, modules.academic_timetable_timetable_edit]), timetableController.GetTimetable);
    app.post('/deleteTimetable', validateUser, authPermission([modules.academic_timetable_timetable_delete]), timetableController.DeleteTimetable);
    app.post('/clearTimetable', validateUser, authPermission([modules.academic_timetable_timetable_edit]), timetableController.ClearTimetable);
};
