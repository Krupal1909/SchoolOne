var academicYearController = require('../controller/academic-year/academic-year-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageAcademicYear', validateUser, authPermission([modules.academic_academic_year_add, modules.academic_academic_year_edit, modules.academic_academic_year_delete]),  academicYearController.ManageAcademicYear);
    app.get('/getAllAcademicYear', validateUser, academicYearController.GetAllAcademicYear);
    app.get('/getAllAcademicYearName', validateUser, academicYearController.GetAllAcademicYearName);
    app.get('/getAcademicYearById/:id', validateUser, authPermission([modules.academic_academic_year_view, modules.academic_academic_year_edit]), academicYearController.GetAcademicYearById);
    app.post('/priorityAcademicYear', validateUser, authPermission([modules.academic_academic_year_add]), academicYearController.setPriorityAcademicYear);
};
