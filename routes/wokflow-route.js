var workFlowController = require('../controller/workflow/workflow-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // File Bulk Upload and Bulk Delete
    app.get('/getWorkFlowStatusByEntity/:entityName', validateUser, workFlowController.GetWorkFlowStatusByEntity);
};
