var mongoose = require('mongoose');

var CalendarSchema = new mongoose.Schema({
    Title: String,
    Description: String,
    StartDate: String,
    StartTime: String,
    EndDate: String,
    EndTime: String,
    IsAllDay: Boolean,
    Category: String,
    BranchId: Number,
    UserId: Number,
    IsDeleted: Boolean,
    CreatedBy: Number,
    CreatedOn: String,
    UpdatedBy: Number,
    UpdatedOn: String,
});

module.exports = mongoose.model('Calendar', CalendarSchema, 'Calendar');
