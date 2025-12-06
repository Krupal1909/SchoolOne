var noticeBoardCont = require('../controller/notice-board/notice-board-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageNoticeBoard', validateUser, authPermission([modules.utility_circular_add, modules.utility_circular_edit, modules.utility_circular_delete]), noticeBoardCont.ManageNoticeBoard);
    app.get('/getAllNoticeBoard', validateUser, authPermission([modules.utility_circular_view, modules.utility_circular_view_circular]), noticeBoardCont.GetAllNoticeBoard);
    app.get('/getNoticeBoardById/:id', validateUser, noticeBoardCont.GetNoticeBoardById);
    app.post('/manageNoticeBoardStatus', validateUser, authPermission([modules.utility_circular_approve_circular, modules.utility_circular_reject_circular]), noticeBoardCont.manageNoticeBoardStatus);
    app.get('/GetAllNoticeReadUserList/:id', validateUser, authPermission([modules.utility_circular_read_users]), noticeBoardCont.GetAllNoticeReadUserList);
    app.get('/getNoticeBoardReading/:id', validateUser, noticeBoardCont.NoticeBoardReading);

    // Notice Setting
    app.post('/manageNoticeSetting', validateUser, authPermission([modules.utility_circular_circular_setting_manage]), noticeBoardCont.ManageNoticeSetting);
    app.get('/getNoticeSetting', validateUser, authPermission([modules.utility_circular_circular_setting_view]), noticeBoardCont.GetNoticeSetting);
};
