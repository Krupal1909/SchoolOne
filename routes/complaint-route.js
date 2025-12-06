const complaintCont = require('../controller/complaint/complaint-controller');
const complaintCommentCont = require('../controller/complaint/complaint-comment-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    // complaint
    app.post('/manageComplaint', validateUser, complaintCont.ManageComplaint);
    app.post('/updateComplaintStatus', validateUser, complaintCont.UpdateComplaintStatus);
    app.get('/getAllComplaintByUser', validateUser, complaintCont.GetAllComplaintByUser);
    app.post('/getAllComplaint', validateUser, complaintCont.GetAllComplaint);
    app.get('/getComplaintById/:id', validateUser, complaintCont.GetComplaintById);
    app.delete('/deleteComplaintComment/:id', validateUser, complaintCont.DeleteComplaintComment);

    // comment
    app.post('/manageComplaintComment', validateUser, complaintCommentCont.ManageComplaintComment);
    app.get('/getAllComplaintCommentByComplaintId/:complaintId', validateUser, complaintCommentCont.GetAllComplaintCommentByComplaintId);
    app.get('/getComplaintCommentById/:id', validateUser, complaintCommentCont.GetComplaintCommentById);
};
