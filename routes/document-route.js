var documentManage = require('../controller/document/document-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // Document Type
    app.post('/manageUserDocumentType', validateUser, documentManage.ManageUserDocumentType);
    app.get('/getAllUserDocumentType', validateUser, documentManage.GetAllUserDocumentType);
    app.get('/getAllUserDocumentTypeName', validateUser, documentManage.GetAllUserDocumentTypeName);
    app.get('/getUserDocumentTypeById/:id', validateUser, documentManage.GetUserDocumentTypeById);
    app.get('/getAllUserDocumentTypeNameForMobile', validateUser, documentManage.GetAllUserDocumentTypeName);

    // Document
    app.post('/manageUserDocument', validateUser, documentManage.ManageUserDocument);
    app.post('/getAllUserDocument', validateUser, documentManage.GetAllUserDocument);
    app.get('/getUserDocumentById/:id', validateUser, documentManage.GetUserDocumentById);
    app.get('/getAllDocumentByUser/:userId', validateUser, documentManage.GetAllDocumentByUser);
    app.get('/getUserDocumentByCategoryId/:DocumentCategoryId', validateUser, documentManage.GetUserDocumentByCategoryId);

    // Document Category
    app.post('/manageDocumentCategory', validateUser, documentManage.ManageDocumentCategory);
    app.get('/getAllDocumentCategory', validateUser, documentManage.GetAllDocumentCategory);
    app.get('/getAllDocumentCategoryWithCount', validateUser, documentManage.GetAllDocumentCategoryWithCount);
    app.get('/getDocumentCategoryName', validateUser, documentManage.GetAllDocumentCategoryName);
    app.get('/getAllCategoryById/:id', validateUser, documentManage.GetDocumentCategoryById);

    // my Document
    app.post('/manageMyDocument', validateUser, documentManage.ManageMyDocument);
    app.get('/getAllDocumentCategoryList', validateUser, documentManage.GetDocumentByCategoryList);
};
