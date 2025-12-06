var academicBranchController = require('../controller/academic-branch/academic-branch-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageAcademicBranch', validateUser, academicBranchController.ManageAcademicBranch);
    app.get('/getAllAcademicBranch', validateUser, academicBranchController.GetAllAcademicBranch);
    app.get('/getAllAcademicBranchList', validateUser, academicBranchController.GetAllAcademicBranchList);
    app.post('/bulkDeleteAcademicBranch', validateUser, academicBranchController.BulkDeleteAcademicBranch);
    app.get('/getAllAcademicBranchName', validateUser, academicBranchController.GetAllAcademicBranchName);
    app.get('/getAcademicBranchById/:id', validateUser, academicBranchController.GetAcademicBranchById);
    app.get('/getAcademicBranchByLocationId/:id', validateUser, academicBranchController.GetAcademicBranchByLocationId);
};
