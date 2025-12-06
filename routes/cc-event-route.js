var eventCrud = require('../controller/cc-event/cc-event-controller');
var certificateCont = require('../controller/cc-event/certificate-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageCoCurricularEvent', validateUser, eventCrud.ManageEvent);
    app.get('/getAllEvent', validateUser, eventCrud.GetAllEvent);
    app.get('/getEventById/:id', validateUser, eventCrud.GetEventById);
    app.post('/manageEventStatus', validateUser, eventCrud.ManageEventStatus);
    app.post('/manageEventDocument', validateUser, eventCrud.manageEventDocument);
    app.post('/manageEventCompleted', validateUser, eventCrud.ManageEventCompleted);

    // Certificates
    app.get('/getAllCertificate', validateUser, certificateCont.GetAllCertificate);
    app.get('/getAllCertificateBackgroundImages', validateUser, certificateCont.GetAllCertificateBackgroundImages);
    app.post('/generateCertificate', validateUser, certificateCont.GenerateCertificate);
    app.get('/downloadCertificate/:certificateHistoryId', validateUser, certificateCont.DownloadCertificate);
};
