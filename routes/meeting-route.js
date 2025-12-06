var meetingCrud = require('../controller/meeting/meeting-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/createMeeting', validateUser, authPermission([modules.utility_meetings_add]), meetingCrud.CreateMeeting);
    app.post('/updateMeeting', validateUser, authPermission([modules.utility_meetings_edit]), meetingCrud.UpdateMeeting);
    app.delete('/deleteMeeting/:id', validateUser, authPermission([modules.utility_meetings_delete]), meetingCrud.DeleteMeeting);
    app.post('/meetingListKendo', validateUser, authPermission([modules.utility_meetings_view]), meetingCrud.getAllMeetingsByBranchId);
    app.get('/meetingById/:meetingId', validateUser, authPermission([modules.utility_meetings_edit, modules.utility_meetings_view]), meetingCrud.getMeetingById);
};
