var FeedbackCrud = require('../controller/feedback/feedback-controller');
var userFeedbackCrud = require('../controller/feedback/user-feedback-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // Feedback
    app.post('/manageFeedback', validateUser, FeedbackCrud.ManageFeedback);
    app.post('/manageFeedbackQuestion', validateUser, FeedbackCrud.ManageFeedbackQuestion);
    app.post('/manageFeedbackQuestionOption', validateUser, FeedbackCrud.ManageFeedbackQuestionOption);
    app.post('/manageFeedbackAnswer', validateUser, FeedbackCrud.ManageFeedbackAnswer);
    app.get('/getAllFeedback', validateUser, FeedbackCrud.GetAllFeedback);
    app.get('/getFeedbackById/:id', validateUser, FeedbackCrud.GetFeedbackById);
    app.get('/getFeedbackQuestionById/:id', validateUser, FeedbackCrud.GetFeedbackQuestionById);

    // User Feedback
    app.get('/getAllFeedbackForUser', validateUser, userFeedbackCrud.GetAllFeedbackForUser);
    app.post('/giveFeedbackByUser', validateUser, userFeedbackCrud.GiveFeedbackByUser);
    app.get('/getAllUserFeedbackByFeedbackId/:feedbackId', validateUser, userFeedbackCrud.GetAllUserFeedbackByFeedbackId);
    app.post('/GiveMassFeedbackAnswerByUser', validateUser, userFeedbackCrud.GiveMassFeedbackAnswerByUser);
};
