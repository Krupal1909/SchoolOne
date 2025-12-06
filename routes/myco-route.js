var myCoManage = require('../controller/myco/myco.controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.get('/MyCo-LBCA-Name', validateUser, myCoManage.GetAllMyCoLBCAttendanceName);
};
