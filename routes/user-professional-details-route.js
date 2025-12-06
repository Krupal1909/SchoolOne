var userProfessionalDetailsController = require('../controller/user-professional-details/user-professional-details.controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageUserProfessionalDetails', validateUser, userProfessionalDetailsController.ManageUserProfessionalDetails);
    app.get('/getAllUserProfessionalDetails', validateUser, userProfessionalDetailsController.GetAllUserProfessionalDetails);
    app.get('/getUserProfessionalDetailsById/:id', validateUser, userProfessionalDetailsController.GetUserProfessionalDetailsById);
};
