const facultyController = require('../controller/faculty/faculty-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/getAllFacultyName', validateUser, facultyController.GetAllFacultyName);
    app.post('/manageFaculty', validateUser, authPermission([modules.users_faculties_add, modules.users_faculties_edit, modules.users_faculties_delete]), facultyController.ManageFaculty);
    app.post('/getAllFaculty', validateUser, facultyController.GetAllFaculty);
    app.get('/getFacultyById/:id', validateUser, authPermission([modules.users_faculties_view, modules.users_faculties_edit]), facultyController.GetFacultyById);
    app.post('/bulkImportFaculty', validateUser, authPermission([modules.users_faculties_add]), facultyController.BulkImportFaculty);
    app.post('/bulkDeleteFaculty', validateUser, authPermission([modules.users_faculties_delete]), facultyController.BulkDeleteFaculty);
    app.get('/downloadExcelFaculty', validateUser, authPermission([modules.users_faculties_add]), facultyController.DownloadExcelFaculty);
    app.put('/faculty/status/:id', validateUser, facultyController.UpdateStatusFaculty);
    app.delete('/faculty/:id', validateUser, facultyController.DeleteFaculty);

    app.post('/getAllFacultyDevExtreme', validateUser, facultyController.GetAllFacultyDevExtreme);

};
