var postManage = require('../controller/post/post-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/managePost', validateUser, postManage.ManagePost);
    app.delete('/DeleteMyPost/:id', validateUser, postManage.DeleteMyPost);
    app.post('/getAllPost', validateUser, postManage.GetAllPost);
    app.get('/getPostById/:id', validateUser, postManage.GetPostById);
    app.post('/getMyPost', validateUser, postManage.GetMyPost);
    app.post('/GetPostByUser/:userId', validateUser, postManage.GetPostByUser);

    // post comment
    app.get('/getAllPostComment/:postId', validateUser, postManage.GetAllPostComments);
    app.post('/createPostComment', validateUser, postManage.CreatePostComments);
    app.post('/deletePostComment/:id', validateUser, postManage.DeletePostComments);

    // Post likes
    app.post('/managePostLikes', validateUser, postManage.ManagePostLikes);
    app.get('/getAllPostLikes/:postId', validateUser, postManage.GetAllPostLikes);

    // saved post
    app.post('/manageSavedPost', validateUser, postManage.ManageSavedPost);
    app.post('/GetMySavedPost', validateUser, postManage.GetMySavedPost);
};
