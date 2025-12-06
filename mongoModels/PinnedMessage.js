var mongoose = require('mongoose');

var PinnedMessageSchema = new mongoose.Schema({
    ChatMessageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ChatMessage',
    },
    ChatGroupMessageId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ChatGroupMessage',
    },
    PinnedBy: { type: Number },
    PinnedOn: { type: Date },
    UnpinnedBy: { type: Number },
    UnpinnedOn: { type: Date },
});

module.exports = mongoose.model('PinnedMessage', PinnedMessageSchema, 'PinnedMessage');
