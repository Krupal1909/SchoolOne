var fileController = require('../controller/common-controller/file-controller');
// var zoomController = require('../controller/common-controller/zoom-controller');
var settingController = require('../controller/common-controller/setting-controller');
var whatsAppController = require('../controller/common-controller/whatsapp-controller');
var profileController = require('../controller/common-controller/profile-update-controller');
const validateUser = require('../utilities/validate-user');
const multer = require('multer');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 1024 * 1024 * 1024 }, // 1 GB
  });
  
module.exports = function (app) {
    // File Bulk Upload and Bulk Delete
    app.post('/fileBulkUpload', validateUser, fileController.FileBulkUpload);
    app.post('/fileBulkDelete', validateUser, fileController.FileBulkDelete);

    // Setting
    app.get('/getAllSetting', validateUser, settingController.GetAllSetting);
    app.post('/updateSetting', validateUser, settingController.UpdateSetting);

    // whatsapp
    app.post('/scheduleWhatsAppMessages', validateUser, whatsAppController.ScheduleWhatsAppMessages);

    // student profile image update
    app.post('/studentProfileUpdate', validateUser, upload.single('ZipFile'),profileController.StudentProfileUpdate);

    // Zoom API
    // app.get('/checkZoomUser/:email', zoomController.CheckZoomUser)
    // app.post('/createZoomUser', zoomController.CreateZoomUser)
};
