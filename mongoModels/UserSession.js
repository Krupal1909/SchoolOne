var mongoose = require('mongoose');

var UserSessionSchema = new mongoose.Schema({
    UserId: { type: Number, index: true },
    DeviceName: String,
    DeviceId: String,
    Os: String,
    Ip: String,
    Location: String,
    UserAgent: String,
    TimeZone: String,
    Browser: String,
    LogoutTime: Date,
    ExpireTime: Date,
    ActiveDate: Date,
    IsMockLogin: Boolean,
    FcmToken: String,
    GoogleAccessToken: String,
    MockedByUserId: { type: Number, index: true },
    MockedByUserSessionId: { type: Number, index: true },
    CreatedOn: Date,
    UpdatedOn: Date,
    DeletedOn: Date,
});

module.exports = mongoose.model('UserSession', UserSessionSchema, 'UserSession');
