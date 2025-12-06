var agentController = require('../controller/agent/agent-controller');
var agentCategoryController = require('../controller/agent/agent-category-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Agent
    app.post('/manageAgent', validateUser, authPermission([modules.users_agents_add, modules.users_agents_edit, modules.users_agents_delete]), agentController.ManageAgent);
    app.get('/getAllAgent', validateUser, authPermission([modules.users_agents_view]), agentController.GetAllAgent);
    app.get('/getAgentById/:id', validateUser, authPermission([modules.users_agents_view, modules.users_agents_edit]), agentController.GetAgentById);
    app.post('/bulkDeleteAgent', validateUser, authPermission([modules.users_agents_delete]), agentController.BulkDeleteAgent);

    // AgentCategory
    app.post('/manageAgentCategory', validateUser, authPermission([modules.users_agents_agent_category_manage]), agentCategoryController.ManageAgentCategory);
    app.get('/getAllAgentCategory', validateUser, agentCategoryController.GetAllAgentCategory);
    app.get('/getAgentCategoryById/:id', validateUser, agentCategoryController.GetAgentCategoryById);
};
