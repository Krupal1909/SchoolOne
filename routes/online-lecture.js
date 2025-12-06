var onlineLectureCont = require('../controller/online-lecture/online-lecture-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageOnlineLecture', validateUser, onlineLectureCont.ManageOnlineLecture);
    app.get('/getOnlineLectureById/:id', validateUser, onlineLectureCont.GetOnlineLectureById);
    app.get('/getAllOnlineLecture', validateUser, onlineLectureCont.GetAllOnlineLecture);
};
