var galleryCategoryController = require('../controller/gallery-category/gallery-category-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageGalleryCategory', validateUser, authPermission([modules.gallery_photo_album_album_category_manage_album_category]), galleryCategoryController.ManageGalleryCategory);
    app.get('/getAllGalleryCategory', validateUser, authPermission([modules.gallery_photo_album_album_category_view_album_category]), galleryCategoryController.GetAllGalleryCategory);
    app.get('/getAllGalleryCategoryName', validateUser, galleryCategoryController.GetAllGalleryCategoryName);
    app.get('/getGalleryCategoryById/:id', validateUser, authPermission([modules.gallery_photo_album_album_category_view_album_category, modules.gallery_photo_album_album_category_manage_album_category]), galleryCategoryController.GetGalleryCategoryById);
    app.get('/GetAllGalleryCategoryFilter', validateUser, galleryCategoryController.GetAllGalleryCategoryFilter);
    app.get('/GetAllGalleryCategoryFilter/mobile', validateUser, galleryCategoryController.GetAllGalleryCategoryFilter);
};
