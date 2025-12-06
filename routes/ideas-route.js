var ideasController = require('../controller/ideas/ideas.controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageIdeas', validateUser, authPermission([modules.utility_idea_box_add_, modules.utility_idea_box_edit, modules.utility_idea_box_delete]), ideasController.ManageIdeas);
    app.post('/manageStatusUpdate', validateUser, authPermission([modules.utility_idea_box_edit_status,modules.utility_idea_box_view_status]), ideasController.ManageStatusUpdate);
    app.get('/getAllIdeas', validateUser, authPermission([modules.utility_idea_box_view]), ideasController.GetAllIdeas);
    app.get('/getAllIdeasName', validateUser, ideasController.GetAllIdeasName);
    app.get('/getIdeasById/:id', validateUser, ideasController.GetIdeasById);
    app.get('/getMyIdeas', validateUser, ideasController.GetMyIdeas);
};
