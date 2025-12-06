var gradeCont = require('../controller/grade/grade-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/createGradeSet', validateUser, authPermission([modules.academic_grades_add]), gradeCont.CreateGradeSet);
    app.post('/updateGradeSet', validateUser, authPermission([modules.academic_grades_edit]), gradeCont.UpdateGradeSet);
    app.delete('/deleteGradeSet/:id', validateUser, authPermission([modules.academic_grades_delete]), gradeCont.DeleteGradeSet);
    app.post('/getAllGradeSet', validateUser, authPermission([modules.academic_grades_view]), gradeCont.GetAllGradeSet);
    app.get('/getAllGradeSetName', validateUser, gradeCont.GetAllGradeSetName);
    app.get('/getAllGradeSetByBranchId/:branchId', validateUser, gradeCont.GetAllGradeSetList);
    app.post('/createGradeRange', validateUser, authPermission([modules.academic_grades_redirect_to_grade_range_manage]), gradeCont.CreateGradeRange);
    app.post('/updateGradeRange', validateUser, authPermission([modules.academic_grades_redirect_to_grade_range_manage]), gradeCont.UpdateGradeRange);
    app.delete('/deleteGradeRange/:id', validateUser, authPermission([modules.academic_grades_redirect_to_grade_range_manage]), gradeCont.DeleteGradeRange);
    app.post('/getAllGradeRange', validateUser, authPermission([modules.academic_grades_redirect_to_grade_range_view]), gradeCont.GetAllGradeRange);
};
