var emailTemplateCont = require('../controller/email-template/email-template-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/updateEmailTemplate', validateUser, emailTemplateCont.UpdateEmailTemplate);
    app.get('/getAllEmailTemplate', validateUser, emailTemplateCont.GetAllEmailTemplates);
    app.get('/getEmailTemplateById/:id', validateUser, emailTemplateCont.GetEmailTemplateById);
    app.get('/resetEmailTemplateById/:id', validateUser, emailTemplateCont.ResetEmailTemplateById);
    app.get('/getDefaultEmailHeaderFooter', validateUser, emailTemplateCont.GetDefaultEmailHeaderFooter);
};
