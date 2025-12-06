const feesController = require('../controller/fees/fees-controller');
const feesStudentController = require('../controller/fees/fees-student-controller');
const feesReportController = require('../controller/fees/fees-report-controller');
const validateUser = require('../utilities/validate-user');
const { validationRules } = require('../controller/fees/validation');
const { expressValidate } = require('../utilities/common-function');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Fees
    app.post('/getAllFeesName', validateUser, feesController.GetAllFeesName);
    app.post('/manageFees', validateUser, authPermission([modules.fees_fees_add, modules.fees_fees_delete]), feesController.ManageFees);
    app.post('/bulkAddPreviousFees', validateUser, authPermission([modules.fees_fees_add_previous_year_due_fee]), validationRules(), expressValidate, feesController.BulkAddPreviousFees);
    app.post('/getAllFees', validateUser, authPermission([modules.fees_fees_view]), feesController.GetAllFees);
    app.get('/getFeesById/:id', validateUser, authPermission([modules.fees_fees_view]), feesController.GetFeesById);

    // Fees Config
    app.post('/ManageFeesConfig', validateUser, authPermission([modules.fees_fees_receipt_fees_config_manage]), feesController.ManageFeesConfig);
    app.get('/GetAllFeesConfig', validateUser, authPermission([modules.fees_fees_receipt_fees_config_view_]), feesController.GetAllFeesConfig);
    app.get('/GetFeesConfigById/:id', validateUser, authPermission([modules.fees_fees_receipt_fees_config_view_]), feesController.GetFeesConfigById);


    // Late Fees config
    app.post('/ManageLateFeesConfig', validateUser, authPermission([modules.fees_fees_late_fees_config_manage]), feesController.ManageLateFeesConfig);
    // app.get('/GetAllLateFeesConfig', validateUser, authPermission([modules.fees_fees_late_fees_config_view]), feesController.GetAllLateFeesConfig);
    app.get('/GetAllLateFeesConfig', validateUser, feesController.GetAllLateFeesConfig);

    app.get('/GetLateFeesConfigById/:id', validateUser, authPermission([modules.fees_fees_late_fees_config_view]), feesController.GetLateFeesConfig);


    // Fees Payment
    app.get('/getAllFeesByStudent/:studentAcademicYearMappingId', validateUser, authPermission([modules.users_students_fee_collection]), feesStudentController.GetAllFeesByStudent);
    app.get('/getStudentFeesById/:id', validateUser, feesStudentController.GetStudentFeesById);
    app.get('/getAllFeesPaymentForStudent', validateUser, authPermission([modules.fees_pay_fees_view]), feesStudentController.getAllFeesPaymentForStudent);
    app.post('/collectStudentFees', validateUser, feesStudentController.CollectStudentFees);
    app.post('/bulkCancelStudentFees', validateUser, feesStudentController.BulkCancelStudentFees);
    app.post('/convertStudentFees/:id', validateUser, authPermission([modules.fees_fees_collection_view_fees_convert_to_manual_fee,modules.fees_pay_fees_convert_to_manual_fees]), feesStudentController.ConvertStudentFees);
    app.post('/updateFeesInvoiceDate', validateUser, feesStudentController.UpdateFeesInvoiceDate);
    app.post('/updateFeesReceiptDate', validateUser, feesStudentController.UpdateFeesReceiptDate);

    app.get('/getAllFeesReceipt/:studentYearMappingId', validateUser, feesStudentController.GetAllFeesReceipt);
    app.get('/downloadFeesReceipt/:feesReceiptId', validateUser, feesStudentController.DownloadFeesReceipt);
    app.get('/getFeesReceiptData/:receiptId', validateUser, authPermission([modules.fees_fees_collection_view_fees_view_fees_receipt_view_fees_invoice]), feesStudentController.GetFeesReceiptData);
    app.post('/bulkCancelFeesReceipt', validateUser, feesStudentController.BulkCancelFeesReceipt);
    app.post('/bulkRevertCancelFeesReceipt', validateUser, feesStudentController.BulkRevertCancelFeesReceipt);
    app.get('/downloadFeesPaymentInvoice/:feesStudentMappingId', validateUser, feesStudentController.DownloadFeesPaymentInvoice);
    app.get('/getFeesPaymentInvoiceData/:feesStudentMappingId', validateUser, feesStudentController.GetFeesPaymentInvoiceData);
    app.get(
        '/downloadFeesChallanByStudent/:feesId/:studentAcademicYearMappingId',
        validateUser,
        authPermission([modules.fees_fees_challan_download_fees_challan]),
        feesStudentController.DownloadFeesChallanByStudent
    );
    app.post('/downloadExcelToImportStudentFeesPayment', validateUser, feesStudentController.DownloadExcelToImportStudentFeesPayment);
    app.post('/bulkUpdateStudentFeesPayment', validateUser, feesStudentController.BulkUpdateStudentFeesPayment);
    app.get('/getAllFeesTransaction/:id', validateUser, feesStudentController.GetAllFeesTransaction);
    app.get('/getAllFeesTransactionForStudent', validateUser, feesStudentController.GetAllFeesTransactionForStudent);

    app.post('/addAdditionalDiscount', validateUser, authPermission([modules.users_students_fee_collection_addition_deduction, modules.fees_fees_collection_view_fees_additional_discount]), feesStudentController.AddAdditionalDiscount);

    // report
    app.get('/downloadExcelFeesReport', validateUser, feesReportController.DownloadExcelFeesReport);
    app.post('/downloadFeesPaymentReportPDF', validateUser, authPermission([modules.reports_fees_report_view]), feesReportController.DownloadFeesPaymentReportPDF);
    app.post('/downloadFeesPaymentReportExcel', validateUser, authPermission([modules.reports_fees_report_view]), feesReportController.DownloadFeesPaymentReportExcel);
    app.get('/sendDuePdcDateEmailToAdmin', validateUser, feesReportController.SendDuePdcDateEmailToAdmin);
    app.get('/downloadStudentFeesLedger/:Id', validateUser, authPermission([modules.fees_fees_collection_download_ledger]), feesStudentController.DownloadStudentFeesLedger);

    // Student wise report
    app.post('/downloadFeesReportStudentWisePDF', validateUser, authPermission([modules.reports_fees_report_view]), feesReportController.DownloadFeesReportStudentWisePDF);
    app.post('/downloadFeesReportStudentWiseExcel', validateUser, authPermission([modules.reports_fees_report_view]), feesReportController.DownloadFeesReportStudentWiseExcel);

    // Class wise report
    app.post('/downloadFeesReportClassWisePDF', validateUser, feesReportController.DownloadFeesReportClassWisePDF);
    app.post('/downloadFeesReportClassWiseExcel', validateUser, feesReportController.DownloadFeesReportClassWiseExcel);

    // Cron config
    app.post('/manageBranchCronConfig', validateUser, feesReportController.ManageBranchCronConfig);
    app.get('/getBranchCronConfig', validateUser, feesReportController.GetBranchCronConfig);

    //New Fees Changes Apis
    app.get('/showStudentFeesLedger/:Id', validateUser, feesStudentController.ShowStudentFeesLedger);
    app.post('/getAllStudentListByStatusAndYear', validateUser, feesStudentController.GetAllStudentListByStatusAndYear);
    app.get('/getAllPaidFeesByStudent/:studentAcademicYearMappingId', validateUser, authPermission([modules.fees_fees_collection_view_fees]), feesStudentController.GetAllPaidFeesByStudent);
    app.post('/getAllUnpaidFeesByStudent', validateUser, authPermission([modules.fees_fees_collection_view_fees]), feesStudentController.GetAllUnpaidFeesByStudent);


    // new paid-pending-discount fees report
    app.post('/getAllPaidFeesReport', validateUser, feesReportController.GetAllPaidFeesPaymentReport);
    app.post('/getAllPendingFeesReport', validateUser, feesReportController.GetAllPendingFeesPaymentReport);
    app.post('/downloadFeesPaymentReportPDFV2', validateUser, feesReportController.DownloadFeesPaymentReportPDFV2);
    app.post('/downloadFeesPaymentReportExcelV2', validateUser, feesReportController.DownloadFeesPaymentReportExcelV2);
    app.post('/getAllDiscountFeesReport', validateUser, feesReportController.GetAllDiscountFeesPaymentReport);

    // Fees Collection Report
    app.post('/getAllPaymentForFeesCollectionReport', validateUser, feesReportController.GetAllPaymentForFeeCollectionReport);
    app.post('/downloadPaymentForFeesCollectionReportPDF', validateUser, feesReportController.DownloadPaymentForFeeCollectionReportPDF);
    app.post('/downloadPaymentForFeesCollectionReportExcel', validateUser, feesReportController.DownloadPaymentForFeesCollectionReportExcel);

    // Published Fees Report
    app.post('/getAllPublishedFeesReport', validateUser, feesReportController.GetAllDataForPublishedFeeReport);
    app.post('/downloadPublishedFeesReportPDF', validateUser, feesReportController.DownloadPublishedFeesReportReportPDF);
    app.post('/downloadPublishedFeesReportExcel', validateUser, feesReportController.DownloadPublishedFeesReportExcel);

    // Get Fees Data Student-Wise And Class-Wise
    app.post('/getFeesStudentWiseData', validateUser, feesReportController.GetFeesStudentWiseData)
    app.post('/getFeesClassWiseData', validateUser, feesReportController.GetFeesClassWiseData)

    // Student wise report
    app.post('/downloadFeesReportStudentWisePDFV2', validateUser, feesReportController.DownloadFeesReportStudentWisePDFV2);
    app.post('/downloadFeesReportStudentWiseExcelV2', validateUser, feesReportController.DownloadFeesReportStudentWiseExcelV2);

    // Class wise report
    app.post('/downloadFeesReportClassWisePDFV2', validateUser, feesReportController.DownloadFeesReportClassWisePDFV2);
    app.post('/downloadFeesReportClassWiseExcelV2', validateUser, feesReportController.DownloadFeesReportClassWiseExcelV2);

};
