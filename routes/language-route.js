var languageManage = require('../controller/localization/language.controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageLanguage', validateUser, languageManage.ManageLanguage);
    app.get('/getAllLanguage', validateUser, languageManage.GetAllLanguage);
    app.get('/getLanguageName', languageManage.GetAllLanguageName);
    app.get('/getLanguageById/:id', validateUser, languageManage.GetLanguageById);
};
