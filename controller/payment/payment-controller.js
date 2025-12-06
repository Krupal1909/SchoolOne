const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');

const paymentModel = {
    CustomerId: 'required',
    Amount: 'required',
};

// Manage Payment
exports.ManagePayment = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, paymentModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            CustomerId: req.body.CustomerId,
            Remark: req.body.Remark,
            Amount: req.body.Amount,
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            Type: req.body.Type == enums.PaymentType.Credit.value ? enums.PaymentType.Credit.value : enums.PaymentType.Debit.value,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Payment.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.PAYMENT_DELETED : con.PAYMENT_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.PAYMENT_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.Payment.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.Payment,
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

//Get all Payment
exports.GetAllPayment = async function (req, res) {
    try {
        let responseData = await db.Payment.findAndCountAll({
            where: { AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId), IsDeleted: false },
            order: [['CreatedOn', 'DESC']],
            include: [
                {
                    model: db.Customer,
                    as: 'Customer',
                    attributes: ['Id', 'Name'],
                    where: {
                        IsDeleted: false,
                    },
                },
            ],
        });

        responseData.rows.forEach((data) => {
            data.Attachment = JSON.parse(data.Attachment);
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.Payment,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Payment By Id
exports.GetPaymentById = async function (req, res) {
    try {
        const responseData = await db.Payment.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            raw: true,
        });

        responseData.Attachment = JSON.parse(responseData.Attachment);

        auditLog.addAuditLogs(
            AuditModules.Payment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.UpdateCustomerDueDate = async function (req, res) {
    try {
        const { id } = req.params;

        if (!req.body.DueDate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                message: 'DueDate is required',
            });
        }

        const DueDateData = await db.Customer.update(
            { DueDate: new Date(req.body.DueDate) },
            {
                where: { Id: id },
            }
        );

        if (DueDateData[0] === 0) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                message: 'Customer not Found',
            });
        }

        const customerEntry = await db.Customer.findOne({
            where: { Id: id },
            raw: true,
        });

        // Log the audit
        auditLog.addAuditLogs(
            AuditModules.Customer,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            // req.token.BranchId,
            `${req.token.FirstName} ${req.token.LastName}`,
            customerEntry,
            customerEntry.Name,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            message: 'Due date updated successfully',
            data: customerEntry,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
