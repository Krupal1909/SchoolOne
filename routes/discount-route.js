var discountController = require('../controller/discount/discount-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    app.post('/manageDiscount', validateUser, authPermission([modules.fees_discounts_add, modules.fees_discounts_edit, modules.fees_discounts_delete]), discountController.ManageDiscount);
    app.get('/getAllDiscount', validateUser, authPermission([modules.fees_discounts_view]), discountController.GetAllDiscount);
    app.get('/getDiscountById/:id', validateUser, authPermission([modules.fees_discounts_view]), discountController.GetDiscountById);
    app.post('/bulkDeleteDiscount', validateUser, discountController.BulkDeleteDiscount);
    app.post('/checkDiscountCouponCode', validateUser, discountController.CheckCouponCode);

    app.post('/assignDiscountToStudent', validateUser, discountController.AssignDiscountToStudent);
    app.get('/getAllAssignedStudentToDiscount/:discountId', validateUser, discountController.GetAllAssignedStudentToDiscount);
    app.get('/getAllAssignedDiscountToStudent/:studentId', validateUser, discountController.GetAllAssignedDiscountToStudent);
};
