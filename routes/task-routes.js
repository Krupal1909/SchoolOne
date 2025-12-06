var taskTypeCont = require('../controller/task/task-type-controller');
var taskCont = require('../controller/task/task-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // task type
    app.post('/manageTaskType', validateUser, taskTypeCont.ManageTaskType);
    app.get('/getAllTaskType', validateUser, taskTypeCont.GetAllTaskType);
    app.get('/getTaskTypeById/:id', validateUser, taskTypeCont.GetTaskTypeById);

    // task
    app.post('/manageTask', validateUser, taskCont.ManageTask);
    app.post('/getAllTaskByUser', validateUser, taskCont.GetAllTaskByUser);
    app.post('/getAllTask', validateUser, taskCont.GetAllTask);
    app.get('/getTaskById/:id', validateUser, taskCont.GetTaskById);
};
