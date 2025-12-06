var classRoomController = require('../controller/class-room/class-room-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageClassRoom', validateUser, authPermission([modules.academic_class_rooms_add, modules.academic_class_rooms_edit, modules.academic_class_rooms_delete]), classRoomController.ManageClassRoom);
    app.get('/getAllClassRoom', validateUser, classRoomController.GetAllClassRoom);
    app.get('/getAllClassRoomName', validateUser, classRoomController.GetAllClassRoomName);
    app.get('/getClassRoomById/:id', validateUser, authPermission([modules.academic_class_rooms_view, modules.academic_class_rooms_edit]), classRoomController.GetClassRoomById);
    app.post('/bulkDeleteClassRoom', validateUser, authPermission([modules.academic_class_rooms_delete]), classRoomController.BulkDeleteClassRoom);
    app.post('/bulkImportClassRoom', validateUser, authPermission([modules.academic_class_rooms_add]), classRoomController.BulkImportClassRoom);
};
