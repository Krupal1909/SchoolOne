var studyMaterialManage = require('../controller/study-material/study-material-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageStudyMaterial', validateUser, authPermission([modules.academic_study_material_add, modules.academic_study_material_edit, modules.academic_study_material_delete]), studyMaterialManage.ManageStudyMaterial);
    app.get('/getAllStudyMaterial', validateUser, authPermission([modules.academic_study_material]), studyMaterialManage.GetAllStudyMaterial);
    app.get('/getStudyMaterialById/:studyMaterialId', validateUser, studyMaterialManage.GetStudyMaterialById);
};
