var opinionPollCrud = require('../controller/opinion-poll/opinion-poll-controller');
var userOpinionCrud = require('../controller/opinion-poll/user-opinion-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Opinion Poll
    app.post('/manageOpinionPoll', validateUser, authPermission([modules.utility_opinion_polls_manage_opinion_polls_add, modules.utility_opinion_polls_manage_opinion_polls_edit, modules.utility_opinion_polls_manage_opinion_polls_delete]), opinionPollCrud.ManageOpinionPoll);
    app.get('/getAllOpinionPoll', validateUser, authPermission([modules.utility_opinion_polls_manage_opinion_polls_view,modules.utility_opinion_polls_manage_opinion_polls_view_chart]), opinionPollCrud.GetAllOpinionPoll);
    app.get('/getOpinionPollById/:id', validateUser, authPermission([modules.utility_opinion_polls_manage_opinion_polls_view]), opinionPollCrud.GetOpinionPollById);

    // User Opinion
    app.get('/getAllOpinionPollForUser', validateUser, userOpinionCrud.GetAllOpinionPollForUser);
    app.post('/giveOpinionByUser', validateUser, authPermission([modules.utility_opinion_polls_answer_opinion_polls_answer_poll]), userOpinionCrud.GiveOpinionByUser);
    app.get('/getAllUserOpinionByPollId/:opinionPollId', validateUser, userOpinionCrud.GetAllUserOpinionByPollId);
};
