var schoolAuthoritiesController = require('../controller/school-authorities/school-authorities-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageSchoolAuthorities', validateUser, schoolAuthoritiesController.ManageSchoolAuthorities);
    app.get('/getAllSchoolAuthorities', validateUser, schoolAuthoritiesController.GetAllSchoolAuthorities);
    app.get('/getSchoolAuthoritiesById/:id', validateUser, schoolAuthoritiesController.GetSchoolAuthoritiesById);
};
