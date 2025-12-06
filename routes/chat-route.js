var chatController = require('../controller/chat/chat-controller');
var groupController = require('../controller/chat/chat-group-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // chat
    app.get('/getAllChatList', validateUser, authPermission([modules.chat_view]), chatController.GetAllChatList);
    app.post('/getAllChatMessage', validateUser, authPermission([modules.chat_view]), chatController.GetAllChatMessage);
    app.post('/createChatMessage', validateUser, authPermission([modules.chat_new_chat]), chatController.CreateChatMessage);
    app.get('/getGroupMessageUserStatus/:groupMessageId', validateUser, authPermission([modules.chat_group_chat]), chatController.GetGroupMessageUserStatus);
    app.post('/deleteChatMessage', validateUser, authPermission([modules.chat_new_chat]), chatController.DeleteChatMessage);
    app.post('/bulkForwardChatMessage', validateUser, authPermission([modules.chat_new_chat]), chatController.BulkForwardChatMessage);
    // app.post('/readMessageByUser', validateUser, chatController.ReadMessageByUser)
    // app.get('/downloadChatMessages', chatController.DownloadChatMessages)

    // // archive chat
    // app.post('/archiveChat', validateUser, chatController.ArchiveChat)
    // app.post('/unArchiveChat', validateUser, chatController.UnArchiveChat)

    // // custom group
    app.post('/manageChatGroup', validateUser, authPermission([modules.chat_group_chat]), groupController.ManageChatGroup);
    app.get('/getChatGroupById/:id', validateUser, authPermission([modules.chat_view]), groupController.GetChatGroupById);
    app.post('/manageChatGroupMember', validateUser, authPermission([modules.chat_group_chat]), groupController.ManageChatGroupMemberV2);
    app.post('/getAllUserForChat', validateUser, groupController.GetAllUserForChat);

    app.post('/deleteChat', validateUser, authPermission([modules.chat_new_chat]), chatController.DeleteChat);
    app.post('/deleteChatGroup', validateUser, authPermission([modules.chat_group_chat]), chatController.DeleteChatGroup);
    app.post('/exitGroup', validateUser, authPermission([modules.chat_group_chat]), chatController.ExitGroup);
    app.post('/CreateChat', validateUser, authPermission([modules.chat_new_chat]), chatController.CreateChat);
    app.post('/pinMessage', validateUser, authPermission([modules.chat_view]), chatController.PinMessage);
    app.post('/unpinMessage', validateUser, authPermission([modules.chat_view]), chatController.UnpinMessage);
    app.post('/getPinMessage', validateUser, authPermission([modules.chat_view]), chatController.getPinMessage);
};
