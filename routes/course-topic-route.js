var controller = require('../controller/course/course-topic-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/getAllCourseTopic/:CourseId', validateUser, authPermission([modules.lms_course_add_cource_topic_view]), controller.GetAllCourseTopic);
    app.get('/getCourseTopicById/:id', validateUser, authPermission([modules.lms_course_add_cource_topic_view, modules.lms_course_add_cource_topic_edit]),  controller.GetCourseTopicById);
    app.post('/manageCourseTopic', validateUser, authPermission([modules.lms_course_add_cource_topic_add, modules.lms_course_add_cource_topic_edit, modules.lms_course_add_cource_topic_delete]), controller.ManageCourseTopic);
    app.post('/bulkDeleteCourseTopic', validateUser, authPermission([modules.lms_course_add_cource_topic_delete]), controller.BulkDeleteCourseTopic);
    app.post('/priorityCourseTopic', validateUser, authPermission([modules.lms_course_add_cource_topic_add, modules.lms_course_add_cource_topic_edit, modules.lms_course_add_cource_topic_delete]), controller.setPriority);
};
