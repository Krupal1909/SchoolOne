var reportCardCont = require('../controller/report-card/report-card-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.get('/getAllReportCardConfig', validateUser, authPermission([modules.academic_report_card_view]), reportCardCont.GetAllReportCardConfig);

    app.post('/manageReportCardConfigStep1', validateUser, authPermission([modules.academic_report_card_add, modules.academic_report_card_edit, modules.academic_report_card_delete]), reportCardCont.ManageReportCardConfigStep1);
    app.get('/getReportCardConfigStep1ById/:id', validateUser, authPermission([modules.academic_report_card_view, modules.academic_report_card_edit]), reportCardCont.GetReportCardConfigStep1ById);

    app.post('/manageReportCardConfigStep2', validateUser, authPermission([modules.academic_report_card_add, modules.academic_report_card_edit, modules.academic_report_card_delete]), reportCardCont.ManageReportCardConfigStep2);
    app.post('/getReportCardConfigStep2', validateUser, authPermission([modules.academic_report_card_add, modules.academic_report_card_edit, modules.academic_report_card_delete]), reportCardCont.GetReportCardConfigStep2ById);

    app.get('/getAllReportCardConfigExamTypes/:reportConfigId', validateUser, reportCardCont.GetAllReportCardConfigExamTypes);
    app.post('/manageReportCardConfigStep3', validateUser, authPermission([modules.academic_report_card_add, modules.academic_report_card_edit, modules.academic_report_card_delete]), reportCardCont.ManageReportCardConfigStep3);
    app.get('/getReportCardConfigStep3/:reportConfigId', validateUser, authPermission([modules.academic_report_card_view, modules.academic_report_card_add, modules.academic_report_card_edit, modules.academic_report_card_delete]), reportCardCont.GetReportCardConfigStep3);

    // app.get('/getReportCardConfigStep3/:reportConfigId',validateUser, reportCardCont.GetReportCardConfigStep3)
    app.get('/generateReportCard/:reportConfigId', validateUser, authPermission([modules.academic_report_card_add, modules.academic_report_card_edit, modules.academic_report_card_delete]), reportCardCont.GenerateReportCard);
    app.get('/getAllReportCard', validateUser, reportCardCont.GetAllReportCard);
    app.get('/downloadReportCard/:reportCardHistoryId', validateUser, authPermission([modules.academic_report_card_history_view]), reportCardCont.DownloadReportCard);
    app.post('/deleteReportCardConfig', validateUser, authPermission([modules.academic_report_card_delete]), reportCardCont.DeleteReportCardConfig);
    app.get('/getReportCardConfigAllBackgroundImages', validateUser, reportCardCont.GetReportCardConfigAllBackgroundImages);
};
