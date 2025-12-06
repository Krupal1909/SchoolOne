var translationManage = require('../controller/localization/translation.controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageTranslation', validateUser, translationManage.ManageTranslation);
    app.get('/getAllTranslation', validateUser, translationManage.GetAllTranslation);
    app.post('/getAllTranslationByType', validateUser, translationManage.GetAllTranslationByType);
    app.post('/bulkUpdateTranslationName', validateUser, translationManage.BulkUpdateTranslationName);
    app.get('/getTranslationById/:id', validateUser, translationManage.GetTranslationById);
    app.get('/getAllLanguageValue', translationManage.GetAllLanguageValue);
    app.post('/bulkImportTranslation', validateUser, translationManage.BulkImportTranslation);
    app.post('/bulkDeleteTranslation', validateUser, translationManage.BulkDeleteTranslation);
    app.get('/downloadExcelTranslation', validateUser, translationManage.DownloadExcelTranslation);
};
