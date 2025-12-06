var emergencyNumberController = require('../controller/emergency-number/emergency-number-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageEmergencyNumber', validateUser, authPermission([modules.academic_emergency_number_add, modules.academic_emergency_number_edit, modules.academic_emergency_number_delete]), emergencyNumberController.ManageEmergencyNumber);
    app.post('/managePersonalEmergencyNumber', validateUser, authPermission([modules.academic_emergency_number_add, modules.academic_emergency_number_edit, modules.academic_emergency_number_delete]), emergencyNumberController.ManageEmergencyNumber);
    app.get('/getAllEmergencyNumber', validateUser, authPermission([modules.academic_emergency_number_view]), emergencyNumberController.GetAllEmergencyNumber);
    app.get('/getAllEmergencyNumberName', validateUser, emergencyNumberController.GetAllEmergencyNumberName);
    app.get('/getEmergencyNumberById/:id', validateUser, authPermission([modules.academic_emergency_number_view, modules.academic_emergency_number_edit]), emergencyNumberController.GetEmergencyNumberById);
};
