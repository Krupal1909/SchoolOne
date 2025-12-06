var templateCategoryController = require('../controller/image-template/template-category-controller');
var imageTemplateController = require('../controller/image-template/image-template-controller');

const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageTemplateCategory', validateUser, authPermission([modules.gallery_image_template_template_category_manage]), templateCategoryController.ManageTemplateCategory);
    app.get('/getAllTemplateCategory', validateUser, authPermission([modules.gallery_image_template_template_category_view]), templateCategoryController.GetAllTemplateCategory);
    app.get('/getAllTemplateCategoryName', validateUser, templateCategoryController.GetAllTemplateCategoryName);
    app.get('/getTemplateCategoryById/:id', validateUser, authPermission([modules.gallery_image_template_template_category_view, modules.gallery_image_template_template_category_manage]), templateCategoryController.GetTemplateCategoryById);

    // image template
    app.post('/manageImageTemplate', validateUser, authPermission([modules.gallery_image_template_add, modules.gallery_image_template_edit, modules.gallery_image_template_delete]), imageTemplateController.ManageImageTemplate);
    app.get('/getAllImageTemplate', validateUser, imageTemplateController.GetAllImageTemplate);
    app.get('/getImageTemplateById/:id', validateUser, authPermission([modules.gallery_image_template_view, modules.gallery_image_template_edit]), imageTemplateController.GetImageTemplateById);
};
