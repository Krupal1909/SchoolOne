var controller = require('../controller/transport-fees/transport-fees-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/bulkAddTransportFees', validateUser, authPermission([modules.transportation_transportation_fee_add]), controller.BulkAddTransportFees);
    app.post('/getAllTransportFees', validateUser, authPermission([modules.transportation_transportation_fee_view]), controller.GetAllTransportFees);
    app.get('/getAllTransportFeesByStudent/:Id', validateUser, authPermission([modules.transportation_transportation_fee_view]), controller.GetAllTransportFeesByStudent);

    // Collect student transport fee
    app.post('/collectStudentTransportFees', validateUser, authPermission([modules.transportation_transportation_fee_add_fees_collect_fees]), controller.CollectStudentTransportFees);

    // cancel student transport fee
    app.post('/bulkCancelStudentTransportFees', validateUser, controller.BulkCancelStudentTransportFees);

    app.get('/getAllTransportFeesReceipt/:studentYearMappingId', validateUser, authPermission([modules.transportation_transportation_fee_add_fees_fees_receipt_view]), controller.GetAllTransportFeesReceipt);
    app.get('/downloadTransportFeesReceipt/:feesReceiptId', validateUser, authPermission([modules.transportation_transportation_fee_add_fees_fees_receipt_download]), controller.DownloadTransportFeesReceipt);
    app.post('/bulkCancelTransportFeesReceipt', validateUser, authPermission([modules.transportation_transportation_fee_add_fees_fees_receipt_cancel]), controller.BulkCancelTransportFeesReceipt);
    app.post('/bulkRevertCancelTransportFeesReceipt', validateUser, authPermission([modules.transportation_transportation_fee_add_fees_fees_receipt_revert]), controller.BulkRevertCancelTransportFeesReceipt);
    app.get('/getTransportFeesReceiptData/:receiptId', validateUser, authPermission([modules.transportation_transportation_fee_add_fees_fees_receipt_view_fees_invoice]), controller.GetTransportFeesReceiptData);

    // Transprort Fees Config
    app.post('/ManageTransportFeesReceiptConfig', validateUser, authPermission([modules.transportation_transportation_fee_receipt_config_manage]), controller.ManageTransportFeesReceiptConfig);
    app.get('/GetAllTransportFeesReceiptConfig', validateUser, authPermission([modules.transportation_transportation_fee_receipt_config_view]), controller.GetAllTransportFeesReceiptConfig);
    app.get('/GetTransportFeesReceiptConfigById/:id', validateUser, controller.GetTransportFeesReceiptConfigById);

    // transportation setting
    app.post('/ManageTransporterSetting', validateUser, authPermission([modules.transportation_transportation_fee_transportation_settings_manage]), controller.ManageTransporterSetting);
    app.get('/GetTransporterSetting', validateUser, authPermission([modules.transportation_transportation_fee_transportation_settings_view]), controller.GetTransporterSetting);
};
