var certificateCont = require('../controller/certificate-generate/certificate-generate-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/generateBonafideCertificate', validateUser,authPermission([modules.utility_certificates_certificate_generate_generate_academic_certificate_bonafide_certificate]), certificateCont.GenerateBonafideCertificate); 
    app.post('/generateFirstAttemptCertificate', validateUser,authPermission([modules.utility_certificates_certificate_generate_generate_academic_certificate_first_attempt_certificate]), certificateCont.GenerateFirstAttemptCertificate); 
    app.post('/generateSchoolLeavingCertificate', validateUser,authPermission([modules.utility_certificates_certificate_generate_generate_academic_certificate_school_leaving_certificate]), certificateCont.GenerateSchoolLeavingCertificate); 
    app.post('/generateTransferCertificate', validateUser,authPermission([modules.utility_certificates_certificate_generate_generate_academic_certificate_transfer_certificate]), certificateCont.GenerateTransferCertificate); 
    app.get('/getAllCertificateGenerateHistory', validateUser,authPermission([modules.utility_certificates_certificate_generate_history_view, modules.utility_certificates_certificate_generate_history]), certificateCont.GetAllCertificateGenerateHistory); 
    app.post('/getCertificateByStudent', validateUser,authPermission([modules.utility_certificates_certificate_generate_generate_academic_certificate]), certificateCont.GetCertificateByStudent); 
};

