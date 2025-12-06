var mongoose = require('mongoose');

var EmailQueueSchema = new mongoose.Schema({
    FromEmailId: String,
    ToEmailIds: [String],
    EmailTemplate: String,
    Replacements: Object,
    Subject: String,
    Body: String,
    Status: String,
});

module.exports = mongoose.model('EmailQueue', EmailQueueSchema, 'EmailQueue');
