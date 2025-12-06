var mongoose = require('mongoose');

var ChatGroupMessageStatusSchema = new mongoose.Schema({
    ChatGroupMessageId: { type: mongoose.Schema.Types.ObjectId, ref: 'ChatGroupMessage' },
    UserId: { type: Number, index: true },
    Status: Number,
    CreatedOn: { type: Date, default: Date.now },
    UpdatedOn: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ChatGroupMessageStatus', ChatGroupMessageStatusSchema, 'ChatGroupMessageStatus');
