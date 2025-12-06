var mongoose = require('mongoose');

var NotificationSchema = new mongoose.Schema({
    Title: String,
    Description: String,
    Module: String,
    Payload: Object,
    EntityId: Number,
    CreatedOn: Date,
    CreatedTime: String,
    UserIds: [Number],
    ReadByUserIds: [Number],
    OpenByUserIds: [Number],
    BranchId: Number,
    AcademicYearId: Number,
    UpdatedOn: Date,
});

module.exports = mongoose.model('Notification', NotificationSchema, 'Notification');
