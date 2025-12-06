var studentPastExperienceController = require('../controller/student-past-experience/student-past-experience-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageStudentPastExperience', validateUser, studentPastExperienceController.ManageStudentPastExperience);
    app.post('/getAllStudentPastExperience', validateUser, studentPastExperienceController.GetAllStudentPastExperience);
    app.get('/getStudentPastExperienceById/:id', validateUser, studentPastExperienceController.GetStudentPastExperienceById);
};
