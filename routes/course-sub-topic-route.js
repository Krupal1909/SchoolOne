var controller = require('../controller/course/course-sub-topic-controller');
const validateUser = require('../utilities/validate-user');

module.exports = function (app) {
    app.post('/getAllCourseSubTopic', validateUser, controller.GetAllCourseSubTopic);
    app.get('/getCourseSubTopicById/:id', validateUser, controller.GetCourseSubTopicById);
    app.get('/getNextCourseSubTopicById/:id', validateUser, controller.GetNextCourseSubTopicById);
    app.post('/manageCourseSubTopic', validateUser, controller.ManageCourseSubTopic);
    app.post('/bulkDeleteCourseSubTopic', validateUser, controller.BulkDeleteCourseSubTopic);
    app.post('/priorityCourseSubtopic', validateUser, controller.setPriority);
};
