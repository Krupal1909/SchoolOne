var mongoose = require('mongoose');

var UserSessionDataSchema = new mongoose.Schema({
    UserId: Number,
    PermissionSetId: Number,
    IsWhatsAppNotification: Boolean,
    AccessJson: [Object],
    PlanId: Number,
    PlanData: Object,
    PlanExpireOn: Date,
    BranchId: Number,
    InstituteId: Number,
    PlanPriceId: Number,
    PlanPriceData: Object,
    CreatedOn: Date,
});

module.exports = mongoose.model('UserSessionData', UserSessionDataSchema, 'UserSessionData');
