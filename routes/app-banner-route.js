var appBannerManage = require('../controller/app-banner/app-banner-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageAppBanner', validateUser, authPermission([modules.gallery_app_banner_add, modules.gallery_app_banner_edit, modules.gallery_app_banner_delete]), appBannerManage.ManageAppBanner);
    app.get('/getAllAppBanner', validateUser, authPermission([modules.gallery_app_banner_view]),appBannerManage.GetAllAppBanner);
    app.get('/getAllAppBannerForMobile', validateUser, appBannerManage.GetAllAppBannerForMobile);
    app.get('/getAppBannerById/:id', validateUser, authPermission([modules.gallery_app_banner_view, modules.gallery_app_banner_edit]), appBannerManage.GetAppBannerById);
};
