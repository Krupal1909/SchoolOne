var mongoose = require('mongoose');

var UserGridFilterSchema = new mongoose.Schema({
    UserId: Number,
    StudentGrid: Object,
    PrincipalGrid: Object,
    AdminGrid: Object,
    FacultyGrid: Object,
    AssignmentGrid: Object,
    AttendanceGrid: Object,
    ExamGrid: Object,
    ExamMarkGrid: Object,
});

module.exports = mongoose.model('UserGridFilter', UserGridFilterSchema, 'UserGridFilter');
