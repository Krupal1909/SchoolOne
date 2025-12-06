/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const { createRazorpayOrder } = require('../webhooks/razorpay-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const newEventUserBookingModel = {
    Amount: 'required',
    AdultCount: 'required',
    ChildCount: 'required',
    GuestCount: 'required',
    NewEventDaysId: 'required',
    NewEventId: 'required',
};

// Manage NewEventUserBooking
exports.ManageNewEventUserBooking = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let { isValidate, validationError } = await validator(req.body, newEventUserBookingModel);
        // if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // }

        // eslint-disable-next-line no-unreachable
        await createRazorpayOrder(req, req.body.Amount, null, transaction);

        // Calculate 3% charges
        const baseAmount = Number(req.body.Amount);
        const amountPayableWithFees = (baseAmount * 3) / 100;
        const amountPayable = baseAmount + amountPayableWithFees;

        let objToManage = new Object({
            UserId: req.token.UserId,
            AdultCount: req.body.AdultCount,
            ChildCount: req.body.ChildCount,
            GuestCount: req.body.GuestCount,
            Notes: req.body.Notes,
            NewEventDaysId: req.body.NewEventDaysId,
            BaseAmount: baseAmount,
            AmountPayableWithFees: amountPayableWithFees,
            AmountPayable: amountPayable,
            BookingStatus: enums.EventBookingStatus.Unpaid.value,
            RazorPayPaymentId: dbRazorPayPayment.Id,
            NewEventId: req.body.NewEventId,
            BranchId: Number(req.token.BranchId),
        });

        objToManage.CreatedBy = req.token.UserId;
        objToManage.CreatedOn = moment().format();
        objToManage.IsDeleted = false;

        const NewEventUserBookingData = await db.NewEventUserBooking.create(objToManage, { transaction });
        await transaction.commit();

        return res.status(HttpStatusCode.OK).json({ status: HttpStatusCode.OK, data: PaymentOrder });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

//Get all NewEvent User Booking
exports.GetAllNewEventUserBooking = async function (req, res) {
    try {
        let responseData = await db.NewEventUserBooking.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.IdeaCategory,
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

//Get NewEventUserBooking By Id
exports.GetNewEventUserBookingById = async function (req, res) {
    try {
        const responseData = await db.NewEventUserBooking.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.IdeaCategory,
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

exports.ManageOfflineNewEventUserBooking = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let { isValidate, validationError } = await validator(req.body, newEventUserBookingModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const newEvent = await db.NewEvent.findOne({
            where: { Id: req.body.NewEventId },
            attributes: ['Title'],
            transaction,
        });

        const objToManage = {
            UserId: req.body.UserId,
            AdultCount: req.body.AdultCount,
            ChildCount: req.body.ChildCount,
            GuestCount: req.body.GuestCount,
            Notes: req.body.Notes,
            NewEventDaysId: req.body.NewEventDaysId,
            AmountPayable: req.body.AmountPayable,
            AmountPayableWithFees: req.body.AmountPayableWithFees,
            BookingStatus: req.body.BookingStatus,
            PaymentType: req.body.PaymentType,
            NewEventId: req.body.NewEventId,
            ReferenceNumber: req.body.ReferenceNumber,
            BankName: req.body.BankName,
            BranchId: Number(req.token.BranchId),
        };

        let resMes = '';
        let auditAction = '';

        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted ? true : false;

            await db.NewEventUserBooking.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                },
                transaction,
            });

            resMes = objToManage.IsDeleted ? con.IDEA_CATEGORY_DELETED : con.IDEA_CATEGORY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.IDEA_CATEGORY_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.NewEventUserBooking.create(objToManage, { transaction });
            auditAction = enums.AuditAction.Created.key;

            const balanceSheetTransaction = {
                Title: newEvent.Title,
                Type: 4,
                Amount: req.body.Amount,
                FinalAmount: req.body.FinalAmount,
                BalanceSheetId: req.body.FinalAmount,
                Date: moment().format(),
            };

            await db.BalanceSheetTransaction.create(balanceSheetTransaction, { transaction });
        }

        auditLog.addAuditLogs(
            AuditModules.IdeaCategory,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
