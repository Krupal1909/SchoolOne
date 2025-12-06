var studentAchievementController = require('../controller/student-achievement/student-achievement-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageStudentAchievement', validateUser, studentAchievementController.ManageStudentAchievement);
    app.post('/getAllStudentAchievement', validateUser, studentAchievementController.GetAllStudentAchievement);
    app.get('/getAllStudentAchievementName', validateUser, studentAchievementController.GetAllStudentAchievementName);
    app.get('/getStudentAchievementById/:id', validateUser, studentAchievementController.GetStudentAchievementById);
};
