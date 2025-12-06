var mongoose = require('mongoose');

var WhatsAppQueueSchema = new mongoose.Schema({
    ToWhatsAppNumbers: [String],
    Body: String,
});

module.exports = mongoose.model('WhatsAppQueue', WhatsAppQueueSchema, 'WhatsAppQueue');
