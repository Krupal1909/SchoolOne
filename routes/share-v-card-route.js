var shareVCardController = require('../controller/share-v-card/share-v-card-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageShareVCard', validateUser, shareVCardController.ManageShareVCard);
    app.get('/getAllShareVCard', validateUser, shareVCardController.GetAllShareVCard);
    app.get('/getShareVCardById/:id', validateUser, shareVCardController.GetShareVCardById);
};
