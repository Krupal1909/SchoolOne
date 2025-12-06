var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const additionDeductionSetModel = {
    Name: 'required',
};

//Manage Addition Deduction Set
exports.ManageAdditionDeductionSet = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, additionDeductionSetModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_AdditionDeductionSet, ['Name']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        let objToManage = new Object({
            Name: req.body.Name,
            UserRoleId: req.body.UserRoleId,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted) resMes = constants.SUCCESS_DELETE_ADDITION_DEDUCTION_SET;
            else resMes = constants.SUCCESS_UPDATE_ADDITION_DEDUCTION_SET;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.AdditionDeductionSet.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.SUCCESS_CREATE_ADDITION_DEDUCTION_SET;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            await db.AdditionDeductionSet.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.AddDedSet,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get All Addition Deduction Set
exports.GetAllAdditionDeductionSet = async function (req, res) {
    try {
        let responseData = await db.AdditionDeductionSet.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });
        auditLog.addAuditLogs(
            AuditModules.AddDedSet,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_GET_ADDITION_DEDUCTION_SET,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get All Addition Deduction Set
exports.GetAllAdditionDeductionSetByUserRole = async function (req, res) {
    try {
        let responseData = await db.AdditionDeductionSet.findAll({
            where: {
                IsDeleted: false,
                UserRoleId: Number(req.params.userRole),
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_GET_ADDITION_DEDUCTION_SET,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
