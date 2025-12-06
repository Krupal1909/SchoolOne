var instituteController = require('../controller/institute/institute-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageInstitute', validateUser, instituteController.ManageInstitute);
    app.get('/getAllInstitute', validateUser, instituteController.GetAllInstitute);
    app.get('/getInstituteById/:id', validateUser, instituteController.GetInstituteById);
    app.get('/getInstitutePlan/:id', validateUser, instituteController.GetInstitutePlan);
    // app.post('/createInstitute', validateUser, instituteController.CreateInstitute);
    app.get('/downloadInstituteInvoice/:id', validateUser, instituteController.DownloadInstituteInvoice);
    app.post('/manageRazorPayCredentials', validateUser, instituteController.ManageRazorPayCredentials);
    app.get('/getRazorPayCredentials', validateUser, instituteController.GetRazorPayCredential);
    app.get('/getRazorPayCredentialsForInstitute', validateUser, instituteController.GetRazorPayCredentialsForInstitute);
    app.get('/isOnlineFeesEnabled', validateUser, instituteController.IsOnlineFeesEnabled);

    // Open apis
    app.get('/public/getAllInstitute', instituteController.GetAllInstitute);
    app.post('/public/manageInstitute', instituteController.ManageInstitute);
    app.post('/public/manageInstituteV2', instituteController.ManageInstitute);
    app.get('/public/getInstituteById/:id', instituteController.GetInstituteById);
    app.delete('/public/deleteInstitute/:id', instituteController.PublicDeleteInstitute);

    // updating and connecting existing institute with global admin.
    app.post('/public/ConnectExistingInstitute', instituteController.PublicConnectExistingInstitute);

    //bulk updating and connecting existing institute with global admin
    app.post('/public/bulkUpdateConnectExistingInstitute', instituteController.BulkUpdateConnectExistingInstitute);
    // app.get('/openGetAllInstitute', instituteController.GetAllInstitute);
    // app.get('/openGetInstituteById/:id', instituteController.GetInstituteById)
};
