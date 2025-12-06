var ideasController = require('../controller/reactions/reactions.controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.get('/getAllReactions', validateUser, ideasController.GetAllReactions);
    app.post('/LikeIdea', validateUser, ideasController.ManageLikes);
    app.post('/ReplyComment', validateUser, ideasController.ReplyComment);
    app.post('/DeleteComment', validateUser, ideasController.DeleteComment);
    app.post('/CommentsIdea', validateUser, ideasController.AddComment);
    app.get('/getCommentsByIdeas/:id', validateUser, ideasController.GetCommentsByIdeasId);
    app.get('/getLikeByIdeas/:id', validateUser, ideasController.GetLikesByIdeasId);
};
