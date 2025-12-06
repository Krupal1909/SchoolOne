var controller = require('../controller/other-inquiry/other-inquiry-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageOtherInquiry', validateUser, authPermission([modules.inquiry_other_inquiry_add, modules.inquiry_other_inquiry_edit, modules.inquiry_other_inquiry_delete]), controller.ManageOtherInquiry);
    app.post('/getAllOtherInquiry', validateUser, authPermission([modules.inquiry_other_inquiry_view]), controller.GetAllOtherInquiry);
    app.get('/downloadExcelOtherInquiry', validateUser, authPermission([modules.inquiry_other_inquiry_add]), controller.DownloadExcelOtherInquiry);
    app.post('/bulkDeleteOtherInquiry', validateUser, authPermission([modules.inquiry_other_inquiry_delete]), controller.BulkDeleteOtherInquiry);

    app.post('/getAllOtherInquiryDevExtreme', validateUser, authPermission([modules.inquiry_other_inquiry_view]), controller.GetAllOtherInquiryDevExtreme);
};
