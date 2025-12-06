var syllabusController = require('../controller/syllabus/syllabus-upload-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageSyllabusUpload', validateUser, syllabusController.ManageSyllabusUpload);
    app.get('/getAllSyllabusUpload', validateUser, syllabusController.GetAllSyllabusUpload);
    app.get('/getSyllabusUploadById/:id', validateUser, syllabusController.GetSyllabusUploadById);
};
