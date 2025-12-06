var controller = require('../controller/student-meal-count/student-meal-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/GetAllStudentMealCount', validateUser, controller.GetAllStudentMealCount);
};
