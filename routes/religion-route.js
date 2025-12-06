const religionController = require('../controller/religion/religion-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageReligion', validateUser, religionController.ManageReligion);
    app.get('/getReligionById/:id', validateUser, religionController.GetReligionById);
    app.get('/getAllReligion', validateUser, religionController.GetAllReligion);
    app.get('/getAllReligionName', validateUser, religionController.GetAllReligionName);
    app.post('/bulkDeleteReligion', validateUser, religionController.BulkDeleteReligion);
    app.post('/bulkImportReligion', validateUser, religionController.BulkImportReligion);
};
