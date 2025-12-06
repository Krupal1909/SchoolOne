var controller = require('../controller/course/course-FAQ-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/getAllCourseFAQ', validateUser, authPermission([modules.lms_course_faq_view]), controller.GetAllCourseFAQ);
    app.get('/getCourseFAQById/:id', validateUser, authPermission([modules.lms_course_faq_view, modules.lms_course_faq_edit]), controller.GetCourseFAQById);
    app.post('/manageCourseFAQ', validateUser, authPermission([modules.lms_course_faq_add, modules.lms_course_faq_edit, modules.lms_course_faq_delete]), controller.ManageCourseFAQ);
    app.post('/bulkDeleteCourseFAQ', validateUser, authPermission([modules.lms_course_faq_delete]), controller.BulkDeleteCourseFAQ);
};
