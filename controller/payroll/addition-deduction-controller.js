var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const additionDeductionModel = {
    AdditionDeductionSetId: 'required',
    Name: 'required',
    Amount: 'required',
    IsAddition: 'required',
    CanChangeAmount: 'required',
};

//Manage Addition Deduction
exports.ManageAdditionDeduction = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, additionDeductionModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(
            req,
            constants.TABLE_AdditionDeduction,
            ['Name'],
            { AdditionDeductionSetId: req.body.AdditionDeductionSetId, IsAddition: req.body.IsAddition },
            false,
            false
        );
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        let objToManage = new Object({
            AdditionDeductionSetId: req.body.AdditionDeductionSetId,
            Name: req.body.Name,
            Amount: req.body.Amount,
            IsAddition: req.body.IsAddition,
            CanChangeAmount: req.body.CanChangeAmount,
        });
        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();

            await db.AdditionDeduction.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = enums.AuditAction.Updated.key;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();

            await db.AdditionDeduction.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.AddDed,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: req.body.Id ? constants.SUCCESS_UPDATE_ADDITION_DEDUCTION : constants.SUCCESS_CREATE_ADDITION_DEDUCTION,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get All Addition Deduction By Set Id
exports.GetAllAdditionDeductionBySetId = async function (req, res) {
    try {
        let responseData = await db.AdditionDeduction.findAll({
            where: {
                AdditionDeductionSetId: parseInt(req.params.additionDeductionSetId),
            },
        });
        auditLog.addAuditLogs(
            AuditModules.AddDed,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_GET_ADDITION_DEDUCTION_BY_SET_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Delete Addition Deduction By Id
exports.DeleteAdditionDeductionById = async function (req, res) {
    try {
        // eslint-disable-next-line no-unused-vars
        let responseData = await db.AdditionDeduction.destroy({
            where: {
                Id: parseInt(req.params.id),
            },
        });
        auditLog.addAuditLogs(
            AuditModules.AddDed,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );

        return res.status(HttpStatusCode.OK).json({
            data: constants.SUCCESS_DELETE_ADDITION_DEDUCTION,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
