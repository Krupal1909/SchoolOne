var lostAndFoundController = require('../controller/lost-and-found/lost-and-found.controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageLostAndFound', validateUser, lostAndFoundController.ManageLostAndFound);
    app.get('/getAllLostAndFound', validateUser, lostAndFoundController.GetAllLostAndFound);
    app.get('/getAllLostAndFoundName', validateUser, lostAndFoundController.GetAllLostAndFoundName);
    app.get('/getLostAndFoundById/:id', validateUser, lostAndFoundController.GetLostAndFoundById);
};
