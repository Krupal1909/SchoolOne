var discussionForumController = require('../controller/discussion-forum/discussion-forum-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/manageDiscussionForum', validateUser, discussionForumController.ManageDiscussionForum);
    app.post('/addDiscussionForumComment', validateUser, discussionForumController.AddDiscussionForumComment);
    app.post('/replyDiscussionForumComment', validateUser, discussionForumController.ReplyDiscussionForumComment);
    app.post('/getAllDiscussionForum', validateUser, discussionForumController.GetAllDiscussionForum);
    // app.post('/getAllDiscussionForumList',validateUser, discussionForumController.GetAllDiscussionForumList)
    app.get('/getDiscussionForumById/:id', validateUser, discussionForumController.GetDiscussionForumById);
    app.delete('/deleteMyDiscussionForum/:id', validateUser, discussionForumController.DeleteMyDiscussionForum);
    app.get('/getCommentsByDiscussionForum/:id', validateUser, discussionForumController.GetCommentsByDiscussionForumId);
    app.post('/updateStatusDiscussionForum', validateUser, discussionForumController.UpdateStatusDiscussionForum);
};
