var complaintCategoryController = require('../controller/complaint-category/complaint-category-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageComplaintCategory', validateUser, complaintCategoryController.ManageComplaintCategory);
    app.get('/getAllComplaintCategory', validateUser, complaintCategoryController.GetAllComplaintCategory);
    app.get('/getAllComplaintCategoryName', validateUser, complaintCategoryController.GetAllComplaintCategoryName);
    app.get('/getComplaintCategoryById/:id', validateUser, complaintCategoryController.GetComplaintCategoryById);
};
