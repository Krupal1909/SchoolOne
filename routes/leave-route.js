const leaveTypeCont = require('../controller/leave/leave-type-controller');
const leaveCont = require('../controller/leave/leave-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // leave type
    app.post('/manageLeaveType', validateUser, authPermission([modules.attendance_my_leaves_leave_type_manage]), leaveTypeCont.ManageLeaveType);
    app.get('/getAllLeaveType', validateUser, leaveTypeCont.GetAllLeaveType);
    app.get('/getAllLeaveTypeName', validateUser, leaveTypeCont.GetAllLeaveTypeName);
    app.get('/getLeaveTypeById/:id', validateUser, authPermission([modules.attendance_my_leaves_leave_type_view ,modules.attendance_my_leaves_leave_type_manage]), leaveTypeCont.GetLeaveTypeById);
    app.post('/bulkDeleteLeaveType', validateUser, authPermission([modules.attendance_my_leaves_leave_type_manage]), leaveTypeCont.BulkDeleteLeaveType);

    // leave
    app.post('/manageLeave', validateUser, authPermission([modules.attendance_my_leaves_add, modules.attendance_my_leaves_edit, modules.attendance_my_leaves_delete, modules.attendance_leave_approval_approval_and_reject]), leaveCont.ManageLeave);
    app.get('/getAllLeaveByUser', validateUser, leaveCont.GetAllLeaveByUser);
    app.post('/getAllLeave', validateUser,  leaveCont.GetAllLeave);
    app.get('/getLeaveById/:id', validateUser, authPermission([modules.attendance_my_leaves_view, modules.attendance_my_leaves_edit]), leaveCont.GetLeaveById);
};
