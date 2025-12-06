var resultConfig = require('../controller/result-generation/result-configuration-controller');
var resultGeneration = require('../controller/result-generation/result-generation-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // result configuration
    app.get('/getAllResultConfigurationName', validateUser, resultConfig.GetAllResultConfigurationName);
    app.post('/manageResultConfiguration', validateUser, resultConfig.ManageResultConfiguration);
    app.get('/getAllResultConfiguration', validateUser, resultConfig.GetAllResultConfiguration);
    app.get('/getResultConfigurationById/:id', validateUser, resultConfig.GetResultConfigurationById);

    // result generation
    app.post('/generateResult', validateUser, resultGeneration.GenerateResult);
    app.get('/downloadResult/:resultHistoryId', validateUser, resultGeneration.DownloadResult);
    app.get('/checkResultFileExistence/:resultHistoryId', validateUser, resultGeneration.CheckResultFile);
    app.post('/getResultsForStudent', validateUser, resultGeneration.GetResultsForStudent);
    app.post('/getAllResultHistory', validateUser, resultGeneration.GetAllResultHistory);
};
