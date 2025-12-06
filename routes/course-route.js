var controller = require('../controller/course/course-controller');
var courseStudyMaterial = require('../controller/course/course-study-material-controller');
var courseStudentController = require('../controller/course/course-student-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/getAllCourse', validateUser, authPermission([modules.lms_course_add_cource_topic_view, modules.lms_course_view]), controller.GetAllCourse);
    app.get('/getCourseById/:id', validateUser, authPermission([modules.lms_course_add_cource_topic_view, modules.lms_course_add_cource_topic_edit, modules.lms_course_view_course]), controller.GetCourseById);
    app.get('/getFullCourseById/:id', validateUser, controller.GetFullCourseById);
    app.post('/manageCourse', validateUser, authPermission([modules.lms_course_add_cource_topic_add, modules.lms_course_add_cource_topic_edit, modules.lms_course_add_cource_topic_delete]), controller.ManageCourse);
    app.post('/bulkDeleteCourse', validateUser, authPermission([modules.lms_course_add_cource_topic_delete]), controller.BulkDeleteCourse);
    app.get('/getCourseAnalyticsById/:id', validateUser, authPermission([modules.lms_course_course_analytics_view_course_analytics]), controller.GetCourseAnalyticsById);

    // Course Study Material
    app.post('/getAllCourseStudyMaterial', validateUser, authPermission([modules.lms_course_add_study_material_view_course_material]), courseStudyMaterial.GetAllCourseStudyMaterial);
    app.get('/getCourseStudyMaterialById/:id', validateUser, authPermission([modules.lms_course_add_study_material_view_course_material, modules.lms_course_add_study_material_edit_course_material]), courseStudyMaterial.GetCourseStudyMaterialById);
    app.post('/manageCourseStudyMaterial', validateUser, authPermission([modules.lms_course_add_study_material_upload_new_material, modules.lms_course_add_study_material_edit_course_material, modules.lms_course_add_study_material_delete_course_material]), courseStudyMaterial.ManageCourseStudyMaterial);

    // course student routes
    app.post('/enrollCourse', validateUser, courseStudentController.EnrollCourse);
    app.post('/courseProgress', validateUser, courseStudentController.CourseProgress);
    app.post('/getCourseProgress', validateUser, courseStudentController.GetCourseProgress);
    app.get('/studentMyCourses', validateUser, authPermission([modules.lms_my_course_view]), courseStudentController.StudentMyCourses);
};
