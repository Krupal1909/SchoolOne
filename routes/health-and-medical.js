var controller = require('../controller/health-and-medical/health-medical-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/ManageHealthAndMedical', validateUser, authPermission([modules.utility_health_health_and_medical_add, modules.utility_health_health_and_medical_edit, modules.utility_health_health_and_medical_delete]), controller.ManageHealthAndMedical);
    // app.get('/GetAllHealthAndMedical', validateUser, controller.GetAllHealthAndMedical);
    app.post('/GetAllHealthAndMedical', validateUser, controller.GetAllHealthAndMedical);
    app.get('/GetHealthAndMedicalById/:id', validateUser, authPermission([modules.utility_health_health_and_medical_view]), controller.GetHealthAndMedicalById);
};
