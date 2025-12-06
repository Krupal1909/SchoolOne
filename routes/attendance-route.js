var attendanceCont = require('../controller/attendance/attendance-controller');
var attendanceReportCont = require('../controller/attendance/attendance-report-controller');
var attendanceStatusCont = require('../controller/attendance/attendance-status-controller');
var beaconListKendo = require('../controller/attendance/beacon-attendance-controller');
var beaconAttendanceCont = require('../controller/attendance/beacon-attendance-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Manual Attendance
    app.post('/getUsersForAttendance', validateUser, attendanceCont.GetUsersForAttendance);
    app.post('/getTimingSlotsForAttendance', validateUser, attendanceCont.GetTimingSlotsForAttendance);
    app.post('/insertAttendance', validateUser, authPermission([modules.attendance_manual_attendance_add, modules.attendance_manual_attendance_edit, modules.attendance_manual_attendance_delete]), attendanceCont.InsertAttendance);
    app.post('/getAllAttendance', validateUser, attendanceCont.GetAllAttendance);
    app.get('/getAttendanceById/:id', validateUser, attendanceCont.GetAttendanceById);
    app.post('/bulkDeleteAttendance', validateUser, attendanceCont.BulkDeleteAttendance);
    app.post('/manageAttendance', validateUser, authPermission([modules.attendance_manual_attendance_add, modules.attendance_manual_attendance_edit, modules.attendance_manual_attendance_delete]), attendanceCont.ManageAttendance);
    app.post('/downloadExcelAttendance', validateUser, authPermission([modules.attendance_manual_attendance_add]), attendanceCont.DownloadExcelAttendance);

    // get all attendance by devExtreme
    app.post('/getAllAttendanceDevExtreme', validateUser, attendanceCont.GetAllAttendanceByDevExtreme);


    // Beacon Attendance
    app.post('/beaconListKendo', validateUser, beaconListKendo.getAllBeaconData);
    app.post('/newBeaconDataBulkCreate', validateUser, beaconAttendanceCont.createOrUpdate);
    app.post('/manageBeaconGateway', validateUser, beaconAttendanceCont.ManageBeaconGateway);
    app.post('/getAllBeaconGateway', validateUser, beaconAttendanceCont.GetAllBeaconGateway);

    // report
    app.post('/downloadImageAttendanceWeeklyReport', validateUser, authPermission([modules.reports_attendance_weekly_report_view]), attendanceReportCont.DownloadImageAttendanceWeeklyReport);
    app.post('/downloadExcelAttendanceWeeklyReport', validateUser, authPermission([modules.reports_attendance_weekly_report_view]), attendanceReportCont.DownloadExcelAttendanceWeeklyReport);

    // attendance status
    app.post('/manageAttendanceStatus', validateUser, authPermission([modules.attendance_manual_attendance_attendance_status_manage]), attendanceStatusCont.ManageAttendanceStatus);
    app.post('/bulkDeleteAttendanceStatus', validateUser, authPermission([modules.attendance_manual_attendance_attendance_status_manage]), attendanceStatusCont.BulkDeleteAttendanceStatus);
    app.get('/getAllAttendanceStatus', validateUser, attendanceStatusCont.GetAllAttendanceStatus);
    app.get('/getAllAttendanceStatusName', validateUser, attendanceStatusCont.GetAllAttendanceStatusName);
    app.get('/getAttendanceStatusById/:id', validateUser, attendanceStatusCont.GetAttendanceStatusById);
    app.post('/createDefualtAttendanceStatus', validateUser, attendanceStatusCont.CreateDefualtAttendanceStatus);

    // attendance config
    app.post('/manageAttendanceConfig', validateUser, authPermission([modules.attendance_manual_attendance_setting]), attendanceCont.ManageAttendanceConfig);
    app.get('/getAttendanceConfig', validateUser, attendanceCont.GetAttendanceConfig);
};
