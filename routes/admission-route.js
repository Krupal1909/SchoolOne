var admissionController = require('../controller/admission/admission-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageAdmission', validateUser, authPermission([modules.inquiry_admission_inquiry_add, modules.inquiry_admission_inquiry_edit, modules.inquiry_admission_inquiry_delete]), admissionController.ManageAdmission);
    app.post('/getAllAdmission', validateUser, authPermission([modules.inquiry_admission_inquiry_view]), admissionController.GetAllAdmission);
    app.get('/downloadExcelAdmissionInquiry', validateUser, authPermission([modules.inquiry_admission_inquiry_add]), admissionController.DownloadExcelAdmissionInquiry);
    app.post('/bulkDeleteInquiry', validateUser, authPermission([modules.inquiry_admission_inquiry_delete]), admissionController.BulkDeleteAdmissionInquiry);
    app.post('/GetAllAdmissionForPrint', validateUser, admissionController.GetAllAdmissionForPrint);
    app.get('/getNewFormNumber', validateUser, admissionController.GetNewFormNumber);
    app.get('/getAdmissionById/:Id', validateUser, authPermission([modules.inquiry_admission_inquiry_view, modules.inquiry_admission_inquiry_edit]), admissionController.GetAdmissionById);
    app.get('/getAdmissionPrintById/:Id', validateUser, authPermission([modules.inquiry_admission_inquiry_print]), admissionController.GetAdmissionPrintById);

    // admission form config APIs
    app.post('/manageAdmissionFormConfig', validateUser, authPermission([modules.inquiry_admission_inquiry_admission_from_config_manage_admission_from_config]), admissionController.ManageAdmissionFormConfig);
    app.get('/getAllAdmissionFormConfig', validateUser, authPermission([modules.inquiry_admission_inquiry_admission_from_config_view_admission_from_config]), admissionController.GetAllAdmissionFormConfig);
    app.get('/getAdmissionFormConfigById', validateUser, authPermission([modules.inquiry_admission_inquiry_admission_from_config_view_admission_from_config, modules.inquiry_admission_inquiry_admission_from_config_manage_admission_from_config]), admissionController.GetAdmissionFormConfigById);

    //DevExtreme ServerSide Rendering
    app.post('/getAllAdmissionDevExtreme', validateUser, authPermission([modules.inquiry_admission_inquiry_admission_from_config_manage_admission_from_config]), admissionController.GetAllAdmissionDevExtreme);

};
