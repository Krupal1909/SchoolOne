var principalController = require('../controller/principal/principal-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/managePrincipal', validateUser, authPermission([modules.users_principals_add, modules.users_principals_edit, modules.users_principals_delete]), principalController.ManagePrincipal);
    app.post('/getAllPrincipal', validateUser, principalController.GetAllPrincipal);
    app.get('/getAllPrincipalForInstituteDetails', validateUser, principalController.GetAllPrincipalForInstituteDetails);
    app.get('/getPrincipalById/:id', validateUser, authPermission([modules.users_principals_view, modules.users_principals_edit]), principalController.GetPrincipalById);
    app.put('/principal/status/:id', validateUser, principalController.UpdateStatusPrincipal);
    app.delete('/principal/:id', validateUser, authPermission([modules.users_principals_delete]), principalController.DeletePrincipal);

    // Qualification
    app.post('/manageQualification', validateUser, authPermission([modules.users_principals_qualification_manage]), principalController.ManageQualification);
    app.get('/getAllQualification', validateUser, principalController.GetAllQualification);
    app.get('/getQualificationById/:id', validateUser, authPermission([modules.users_principals_qualification_view, modules.users_principals_qualification_manage]), principalController.GetQualificationById);

    // member Count api
    app.get('/getAllUserCount', validateUser, principalController.getAllUserCount);
};
