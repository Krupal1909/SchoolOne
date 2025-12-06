var ptmCont = require('../controller/ptm/ptm-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/managePtm', validateUser, authPermission([modules.activities_ptm_add, modules.activities_ptm_edit, modules.activities_ptm_delete]), ptmCont.ManagePtm);
    app.post('/getAllPtm', validateUser, authPermission([modules.activities_ptm_view]), ptmCont.GetAllPtm);
    app.get('/getAllMyPtm', validateUser, authPermission([modules.activities_ptm_view]), ptmCont.getMyPTM);
    app.get('/getPtmById/:id', validateUser, authPermission([modules.activities_ptm_view]), ptmCont.GetPtmById);
};
