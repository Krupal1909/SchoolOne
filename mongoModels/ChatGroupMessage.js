var mongoose = require('mongoose');

var ChatGroupMessageSchema = new mongoose.Schema({
    SenderId: { type: Number, index: true },
    ChatGroupId: { type: Number, index: true },
    Message: String,
    Audio: String,
    Attachment: [Object],
    IsForwarded: { type: Boolean, default: false },
    IsDeleted: { type: Boolean, default: false },
    DeletedForUserIds: [Number],
    CreatedOn: { type: Date, default: Date.now },
    UpdatedBy: Number,
    UpdatedOn: { type: Date },
});

module.exports = mongoose.model('ChatGroupMessage', ChatGroupMessageSchema, 'ChatGroupMessage');
