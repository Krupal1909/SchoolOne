var mongoose = require('mongoose');

var AuditLogSchema = new mongoose.Schema({
    BranchId: Number,
    UserId: Number,
    UserName: String,
    IsActivity: { type: Boolean, default: true },
    Action: String,
    ActionMessage: String,
    Module: String,
    EntityData: Object,
    EntityName: String,
    CreatedOn: { type: Date, default: Date.now },
});

module.exports = mongoose.model('AuditLogs', AuditLogSchema);
