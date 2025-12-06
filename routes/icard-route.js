var icardCrud = require('../controller/icard/icard-controller');
var knpsIcardCrud = require('../controller/icard/knps-icard-controller');
var nlpIcardCrud = require('../controller/icard/nlp-icard-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.get('/getAllIdCard', validateUser, authPermission([modules.utility_id_cards_id_card_view]), icardCrud.GetAllIdCard);
    app.post('/generateIdCard', validateUser, icardCrud.GenerateIdCard);
    app.get('/downloadIdCard/:idCardHistoryId', validateUser, icardCrud.DownloadIdCard);
    // app.get('/downloadIdCardByUser/:UserId', validateUser, icardCrud.DownloadIdCardByUser);
    app.get('/getAllBackgroundImages', validateUser, icardCrud.GetAllBackgroundImages);
    app.post('/deleteIcard', validateUser, icardCrud.DeleteICard);
    app.post('/bulkDeleteIcard', validateUser, icardCrud.BulkDeleteIcard);

    //knps Icard Generate Routes
    app.post('/knpsGenerateIdCard', validateUser, authPermission([modules.utility_id_cards_generate_id_card_generate_id_cards]), knpsIcardCrud.KnpsGenerateIdCard);
    app.get('/downloadIdCardByUser/:UserId', validateUser, authPermission([modules.users_students_download_i_card]), knpsIcardCrud.DownloadIdCardByUser);

    //nlp Icard Generate Roulte
    app.post('/nlpGenerateIdCard', validateUser, nlpIcardCrud.NlpGenerateIdCard);

    //flag-api for vertical or horizontal i-card
    app.get('/getIcardDesignFlag', validateUser, icardCrud.GetInstituteForICardById);

};
