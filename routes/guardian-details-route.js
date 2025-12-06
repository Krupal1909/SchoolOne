var guardianDetailsController = require('../controller/guardian-details/guardian-details-controller');

const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Health details
    app.post('/manageGuardianDetails', validateUser, guardianDetailsController.ManageGuardianDetails);
    app.post('/getAllGuardianDetail', validateUser, guardianDetailsController.GetAllGuardianDetail);
    app.get('/getGuardianDetailById/:id', validateUser, guardianDetailsController.GetGuardianDetailById);
    app.get('/getAllRelationName', validateUser, guardianDetailsController.GetAllRelationName);
};
