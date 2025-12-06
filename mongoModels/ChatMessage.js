var mongoose = require('mongoose');

var ChatMessageSchema = new mongoose.Schema({
    SenderId: { type: Number, index: true },
    ReceiverId: { type: Number, index: true },
    Message: String,
    // Attachment: [Object],
    Attachment: [{ type: mongoose.Schema.Types.Mixed }], // <- arbitrary array of objects
    Audio: String,
    Status: Number,
    IsForwarded: { type: Boolean, default: false },
    IsDeleted: { type: Boolean, default: false },
    DeletedForUserIds: [Number],
    CreatedOn: { type: Date, default: Date.now },
    UpdatedBy: Number,
    UpdatedOn: { type: Date },
});

module.exports = mongoose.model('ChatMessage', ChatMessageSchema, 'ChatMessage');
