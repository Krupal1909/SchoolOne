var galleryController = require('../controller/gallery/gallery-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageGallery', validateUser, authPermission([modules.gallery_photo_album_add, modules.gallery_photo_album_edit, modules.gallery_photo_album_delete]), galleryController.ManageGallery);
    app.get('/getAllGallery', validateUser, galleryController.GetAllGallery);
    app.get('/getGalleryById/:id', validateUser, galleryController.GetGalleryById);
    app.get('/GetGalleryByCategoryId/:GalleryCategoryId', validateUser, galleryController.GetGalleryByCategoryId);
};
