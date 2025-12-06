var gatePassCont = require('../controller/gate-pass/gate-pass-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.get('/getGatePassById/:id', validateUser, gatePassCont.GetGatePassById);
    app.post('/manageGatePass', validateUser, authPermission([modules.utility_gate_pass_add, modules.utility_gate_pass_delete, modules.utility_gate_pass_edit]), gatePassCont.ManageGatePass);
    app.post('/getAllGatePass', validateUser, authPermission([modules.utility_gate_pass_view]), gatePassCont.GetAllGatePass);
    app.post('/gatepass-generate', validateUser,authPermission([modules.utility_gate_pass_generate]), gatePassCont.GenerateQR);
    app.post('/gatepass-scan', validateUser,authPermission([modules.utility_gate_pass_scan]), gatePassCont.ScanQR);
};
