var moduleController = require('../controller/module/module-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageModule', validateUser, moduleController.ManageModule);
    app.post('/changeModuleStatus', validateUser, moduleController.ChangeModuleStatus);
    app.get('/getAllModule', validateUser, moduleController.GetAllModule);
    app.get('/getAllActiveModule', validateUser, moduleController.GetAllActiveModule);
    app.get('/getModuleById/:id', validateUser, moduleController.GetModuleById);

    //Config
    app.post('/createModuleConfig', validateUser, moduleController.AddModuleConfig);

    //RoleModuleMapping
    app.get('/getAllModuleByRoleId/:roleId', validateUser, moduleController.GetAllModuleByRoleId);
};
