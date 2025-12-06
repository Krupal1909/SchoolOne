var parentController = require('../controller/parent/parent-controller');
const validateUser = require('../utilities/validate-user');

module.exports =  function (app) {
app.post('/getAllParent', validateUser, parentController.GetAllParent);
};