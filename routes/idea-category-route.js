var ideaCategoryController = require('../controller/idea-category/idea-category-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageIdeaCategory', validateUser, authPermission([modules.utility_idea_box_idea_category_manage]), ideaCategoryController.ManageIdeaCategory);
    app.get('/getAllIdeaCategory', validateUser, authPermission([modules.utility_idea_box_idea_category_view]), ideaCategoryController.GetAllIdeaCategory);
    app.get('/getAllIdeaCategoryName', validateUser, ideaCategoryController.GetAllIdeaCategoryName);
    app.get('/getIdeaCategoryById/:id', validateUser, authPermission([modules.utility_idea_box_idea_category_view]), ideaCategoryController.GetIdeaCategoryById);
};
