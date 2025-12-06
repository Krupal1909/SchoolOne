var additionDeductionSetCrud = require('../controller/payroll/addition-deduction-set-controller');
var additionDeductionCrud = require('../controller/payroll/addition-deduction-controller');
var payslipCrud = require('../controller/payroll/payslip-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Addition Deduction Set
    app.post('/manageAdditionDeductionSet', validateUser, authPermission([modules.payroll_addition_deduction_add, modules.payroll_addition_deduction_edit, modules.payroll_addition_deduction_delete]), additionDeductionSetCrud.ManageAdditionDeductionSet);
    app.get('/getAllAdditionDeductionSet', validateUser, authPermission([modules.payroll_addition_deduction_view]), additionDeductionSetCrud.GetAllAdditionDeductionSet);
    app.get('/getAllAdditionDeductionSetByUserRole/:userRole', additionDeductionSetCrud.GetAllAdditionDeductionSetByUserRole);

    // Addition Deduction
    app.post('/manageAdditionDeduction', validateUser, additionDeductionCrud.ManageAdditionDeduction);
    app.get('/getAllAdditionDeductionBySet/:additionDeductionSetId', validateUser, authPermission([modules.payroll_addition_deduction_redirect_to_addition_deduction, module.payroll_addition_deduction_redirect_to_addition_deduction_manage]), additionDeductionCrud.GetAllAdditionDeductionBySetId);
    app.delete('/deleteAdditionDeduction/:id', validateUser, additionDeductionCrud.DeleteAdditionDeductionById);

    // Payslip
    app.post('/generatePayslip', validateUser, authPermission([modules.payroll_payslips_download_payslips]), payslipCrud.GeneratePayslip);
    app.post('/getAllPayslip', validateUser, authPermission([modules.payroll_payslips_view_]), payslipCrud.GetAllPayslip);
};
