var labelManage = require('../controller/localization/label.controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageLabel', validateUser, labelManage.ManageLabel);
    app.get('/getAllLabel', validateUser, labelManage.GetAllLabel);
    app.get('/getLabelName', validateUser, labelManage.GetAllLabelName);
    app.get('/getLabelById/:id', validateUser, labelManage.GetLabelById);
    app.post('/bulkDeleteLabel', validateUser, labelManage.BulkDeleteLabel);
    app.get('/downloadExcelLabel', validateUser, labelManage.DownloadExcelLabel);
    app.post('/bulkImportLabel', validateUser, labelManage.BulkImportLabel);
};
