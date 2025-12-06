var timetableUploadController = require('../controller/timetale-upload/timetable-upload-controller');

const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');
 

module.exports = function (app) {
    // Timetable Upload
    app.post('/manageTimetableUpload', validateUser, authPermission([modules.academic_timetable_timetable_upload_add, modules.academic_timetable_timetable_upload_edit, modules.academic_timetable_timetable_upload_delete]), timetableUploadController.ManageTimetableUpload);
    app.get('/getAllTimetableUpload', validateUser, authPermission([modules.academic_timetable_timetable_upload_view]), timetableUploadController.GetAllTimetableUpload);
    app.get('/getTimetableUploadById/:id', validateUser, timetableUploadController.GetTimetableUploadById);
};
