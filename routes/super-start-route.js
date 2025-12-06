var controller = require('../controller/super-star/super-start-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageSuperStar', validateUser, authPermission([modules.academic_super_star_add, modules.academic_super_star_edit, modules.academic_super_star_delete]), controller.ManageSuperStar);
    app.post('/GetAllSuperStar', validateUser, authPermission([modules.academic_super_star_view]), controller.GetAllSuperStar);
    app.post('/BulkDeleteSuperStar', validateUser, authPermission([modules.academic_super_star_delete]), controller.BulkDeleteSuperStar);
};
