var loginController = require('../controller/user/login-controller');
var userController = require('../controller/user/user-controller');
var userProfileController = require('../controller/user/user-profile-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // login
    app.post('/login', loginController.Login);
    app.post('/email-login', loginController.LoginEmail);
    app.post('/refresh-token/academic-year', validateUser, loginController.RefreshTokenAcademicYear);
    app.post('/refresh-token/branch', validateUser, loginController.RefreshTokenBranch);
    app.post('/resetPasswordBySuperAdmin', validateUser, loginController.ResetPasswordBySuperAdmin);
    app.post('/resetPasswordAfterFirstLogin', validateUser, loginController.ResetPasswordAfterFirstLogin);
    // used in forgot password and change password after login
    app.post('/resetPassword', loginController.ResetPassword);
    // for forgot password
    app.post('/sendVerificationCode', loginController.SendVerificationCode);
    app.post('/verifyVerificationCode', loginController.VerifyVerificationCode);
    // // for update username
    // app.post('/verifyVerificationCodeAndUpdateUsername', loginController.VerifyVerificationCodeAndUpdateUsername)
    // send mail credential student
    app.post('/bulkSendCredentials', validateUser, loginController.BulkSendCredentials);
    //Change Password
    app.post('/changePassword', validateUser, loginController.ChangePassword)

    // user
    app.post('/manageUserSocialMedia', validateUser, userController.ManageUserSocialMedia);
    app.post('/updateUserModuleTour', validateUser, userController.UpdateUserModuleTour);
    app.post('/getAllUserByBranch', validateUser, userController.GetAllUserByBranch);
    app.post('/sendBirthdayWishes', validateUser, userController.SendBirthdayWishes);
    app.get('/getAllBirthdayLists', validateUser, userController.GetAllBirthdayLists);

    // user profile
    app.get('/getUserProfileDetails', validateUser, userProfileController.getUserProfileDetails);
    app.get('/getUserProfile', validateUser, userProfileController.GetUserProfile);
    app.get('/GetUserProfileForVCard', validateUser, userProfileController.GetUserProfileForVCard);
    app.get('/getUserProfileById/:id', validateUser, userProfileController.GetUserProfileById);
    app.post('/updateUserProfile', validateUser, userProfileController.UpdateUserProfile);
    app.post('/uploadProfilePicture', validateUser, userProfileController.UploadProfilePicture);

    // Refer and Earn
    app.post('/applyReferralCode', validateUser, userProfileController.ApplyReferralCode);

    app.get('/getUserData', validateUser, userProfileController.GetUserRefreshToken);

    app.get('/getUserProfilePercentage', validateUser, userProfileController.GetUserProfilePercentage);
    // User Setting
    app.get('/getUserSetting', validateUser, userController.GetUserSetting);
    app.post('/ManageUserSetting', validateUser, userController.ManageUserSetting);
    app.post('/UserRestore', validateUser, userController.UserRestore);


    app.post('/public/mockLogin', loginController.MockUserLogin);

    app.get('/verifyToken', validateUser, loginController.VerifyToken);

    app.post('/send-otp', loginController.sendOTP);

    app.post('/verify-otp', loginController.verifyOTP);

    app.post('/resend-otp', loginController.resendOTP);

    app.post('/GetMultipleUserProfile', loginController.GetMultipleUserProfile);

    app.post('/SwitchProfile', validateUser, userProfileController.SwitchProfile);

    app.get('/logout', validateUser, loginController.Logout);

    // session
    app.post('/GetUserSessions', validateUser,authPermission([modules.utility_user_session_logs_view]), userController.GetUserSessions);
    app.post('/BulkDeleteUserSessions', validateUser,authPermission([modules.utility_user_session_logs_delete]), userController.BulkDeleteUserSessions);
    app.delete('/AllDeleteUserSessions', validateUser,authPermission([modules.utility_user_session_logs_delete]),  userController.AllDeleteUserSessions);

};
