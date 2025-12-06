const casteCategoryController = require('../controller/caste-category/caste-category-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageCasteCategory', validateUser, casteCategoryController.ManageCasteCategory);
    app.get('/getCasteCategoryById/:id', validateUser, casteCategoryController.GetCasteCategoryById);
    app.get('/getAllCasteCategory', validateUser, casteCategoryController.GetAllCasteCategory);
    app.get('/getAllCasteCategoryName', validateUser, casteCategoryController.GetAllCasteCategoryName);
    app.post('/bulkDeleteCasteCategory', validateUser, casteCategoryController.BulkDeleteCasteCategory);
    app.post('/bulkImportCasteCategory', validateUser, casteCategoryController.BulkImportCasteCategory);


};
