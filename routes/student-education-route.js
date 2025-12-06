var studentEducationController = require('../controller/student-education/student-education-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageStudentEducation', validateUser, studentEducationController.ManageStudentEducation);
    app.post('/getAllStudentEducation', validateUser, studentEducationController.GetAllStudentEducation);
    app.get('/getStudentEducationById/:id', validateUser, studentEducationController.GetStudentEducationById);
};
