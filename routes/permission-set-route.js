var rolesAndAccessController = require('../controller/roles-and-access/roles-and-access');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.get('/getAccessByUserRole/:userRole/app/:branchId', validateUser, rolesAndAccessController.getAccessByUserRole);
    app.post('/updateDefaultUserAccess', validateUser, rolesAndAccessController.updateDefaultAccess);
    app.post('/getAllPermissionSet', validateUser, rolesAndAccessController.getAllPermissionSet);
    app.get('/getPermissionSetById/:id', validateUser, rolesAndAccessController.getPermissionSetById);
    app.get('/getPermissionSetByRole/:roleId/app', validateUser, rolesAndAccessController.getPermissionSetByRole);
    app.get('/getPermissionSetByRole/:roleId/app/:branchId', validateUser, rolesAndAccessController.getPermissionSetByRole);
    app.delete('/deletePermissionSet/:id', validateUser, rolesAndAccessController.deletePermissionSet);
    app.post('/managePermissionSet', validateUser, rolesAndAccessController.managePermissionSet);

    // updated routes
    app.get('/getAllUserByPermissionSet/:permissionSetId', validateUser, rolesAndAccessController.GetAllUserByPermissionSet);
    app.get('/getAllUserToAssignPermission/:permissionSetId', validateUser, rolesAndAccessController.GetAllUserToAssignPermission);
    //  app.post('/assignUsersToPermissionSet', validateUser, rolesAndAccessController.AssignUsersToPermissionSet)


    //Permission Apis V2
    app.get('/getPermissionByToken', validateUser, rolesAndAccessController.findByToken);
    app.get('/getAllPermission', validateUser, rolesAndAccessController.GetAllPermission);
    app.get('/getPermissionByRoleId/:id', validateUser, rolesAndAccessController.GetPermissionByRoleId);
    app.get('/getPermissionSetByIdV2/:id', validateUser, rolesAndAccessController.GetPermissionSetByIdV2);

};
