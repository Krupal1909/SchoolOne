var siblingDetailsController = require('../controller/sibling-details/sibling-details-controller');

const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Sibling details
    app.post('/manageSiblingDetails', validateUser, authPermission([modules.users_students_guardian_manage]), siblingDetailsController.ManageSiblingDetails);
    app.post('/getAllSiblingDetail', validateUser, authPermission([modules.users_students_guardian]), siblingDetailsController.GetAllSiblingDetails);
    app.get('/getSiblingDetailById/:id', validateUser, siblingDetailsController.GetSiblingDetailsById);
};
