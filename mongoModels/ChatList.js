var mongoose = require('mongoose');

var ChatListSchema = new mongoose.Schema({
    UserId: { type: Number, index: true },
    ChatUserId: Number,
    ChatGroupId: Number,
    Message: String,
    Audio: String,
    Attachment: [{ type: mongoose.Schema.Types.Mixed }],
    TotalUnread: Number,
    Status: { type: Number, default: 0 },
    UpdatedOn: { type: Date },
    IsDeleted: { type: Boolean, default: false },
    IsExited: { type: Boolean, default: false },
});

module.exports = mongoose.model('ChatList', ChatListSchema, 'ChatList');
