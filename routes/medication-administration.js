var controller = require('../controller/medication-administration/medication-administration-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageMedicationAdministration', validateUser,authPermission([modules.utility_health_medical_administration_add]), controller.ManageMedicationAdministration);
    app.post('/getAllMedicationAdministration', validateUser, authPermission([modules.utility_health_medical_administration_view]), controller.GetAllMedicationAdministration);
    app.get('getMedicationAdministrationById/:id', validateUser, authPermission([modules.utility_health_medical_administration_view]), controller.GetMedicationAdministrationById);
    app.post('/BulkDeleteMedicalAdministration', validateUser, authPermission([modules.utility_health_medical_administration_delete]), controller.BulkDeleteMedicalAdministration);
};
