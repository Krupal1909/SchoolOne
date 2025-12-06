var branchController = require('../controller/branch/branch-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageBranch', validateUser, branchController.ManageBranch);
    app.get('/getAllBranch', validateUser, branchController.GetAllBranch);
    app.get('/getBranchById/:id', validateUser, branchController.GetBranchById);
    app.post('/updateDefaultBranch', validateUser, branchController.UpdateDefaultBranch);

    app.post('/updateSetupAssistant', validateUser, branchController.UpdateSetupAssistant);
    app.get('/getSetupAssistantData', validateUser, branchController.GetSetupAssistantData);
};
