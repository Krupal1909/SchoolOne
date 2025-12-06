var houseCont = require('../controller/houses/house-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageHouse', validateUser, authPermission([modules.academic_house_add, modules.academic_house_edit, modules.academic_house_delete]), houseCont.ManageHouse);
    app.get('/getHouseById/:id', validateUser,  authPermission([modules.academic_house_view, modules.academic_house_edit]), houseCont.GetHouseById);
    app.get('/getAllHouse', validateUser, houseCont.GetAllHouse);
    app.post('/bulkImportHouse', validateUser, authPermission([modules.academic_house_add]), houseCont.BulkImportHouse);
    app.post('/getHouseCountByClass', validateUser, houseCont.GetHouseCountByClass);
    app.post('/getAllHouseName', validateUser, houseCont.GetAllHouseName);
    app.post('/BulkDeleteHouse', validateUser, authPermission([modules.academic_house_delete]), houseCont.BulkDeleteHouse);
};
