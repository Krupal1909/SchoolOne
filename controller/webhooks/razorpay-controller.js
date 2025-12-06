/* eslint-disable no-console */
const { validateWebhookSignature } = require('razorpay/dist/utils/razorpay-utils');
const db = require('../../models');
const config = require('../../config.json');
var HttpStatusCode = require('http-status-codes');
const enums = require('../../enum');
const common = require('../../utilities/common-function.js');
const CryptoJS = require('crypto-js');
const Razorpay = require('razorpay');
const feesController = require('./lib/fees-controller.js');
const razorpayController = require('./lib/razorpay-payment.controller.js');
const con = require('../../constant.js');
const _ = require('lodash');
const axios = require('axios');
const Sequelize = require('sequelize');
const { Op } = require('sequelize');

// webhooks
exports.webhookHandler = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        if (!req.body?.payload?.payment?.entity?.order_id) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.OK).json({ message: 'order_id is required.' });
        }

        const configResponse = await getConfigByOrder(req.body?.payload?.payment?.entity?.order_id || null);

        if (configResponse.status != HttpStatusCode.OK) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.OK).json({
                message: configResponse.message,
            });
        }

        const RazorpayConfig = configResponse.data;

        const validateRequest = validateWebhookSignature(
            JSON.stringify(req.body),
            req.headers['x-razorpay-signature'],
            RazorpayConfig.WebhookSecret
        );

        if (!validateRequest) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.OK).json({ message: 'Invalid Request.' });
        }

        const Entity = req.body?.payload?.payment?.entity;
        const OrderType = configResponse.OrderType;

        console.log('OrderId:', Entity?.order_id, 'Event:', req.body.event);

        var response = null;

        const PaymentOrder = await findOrder(Entity?.order_id, req.body.event, OrderType, transaction);

        if (!PaymentOrder) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.OK).json({ message: 'Order not found.' });
        }

        // Handle the event
        switch (req.body.event) {
            case 'payment.authorized':
                response = await paymentAuthorized(req, Entity, OrderType, PaymentOrder, transaction);

                break;
            case 'payment.failed':
                response = await paymentFailed(req, Entity, OrderType, PaymentOrder, transaction);

                break;
            case 'payment.captured':
                response = await paymentCaptured(req, Entity, OrderType, PaymentOrder, transaction);

                break;
            // case 'refund.processed':
            //     console.log('Event:', req.body.event);
            //     break;
            default:
                console.log(`Unhandled event type ${req.body.event}`);
        }

        console.log(
            'OrderId:',
            req.body?.payload?.payment?.entity?.order_id,
            '-->',
            'Event:',
            req.body.event,
            '-->',
            'Response:',
            response?.message || 'Webhook Success.'
        );

        await transaction.commit();
        // Return a res to acknowledge receipt of the event
        return res.status(HttpStatusCode.OK).json({ message: response?.message || 'Webhook Success.' });
    } catch (err) {
        await common.rollbackTransaction(transaction);
        return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
            message: `Webhook Error: ${err?.message}.`,
        });
    }
};

async function getConfigByOrder(OrderId) {
    const FeesPaymentOrder = await db.FeesTransaction.findOne({
        attributes: ['Id', 'OrderId', 'PaymentId', 'Signature', 'BranchId', 'Status', 'RazorPayCredentialsId', 'MerchantId'],
        where: {
            OrderId: OrderId,
            IsDeleted: false,
        },
        raw: true,
    });

    const RazorPaymentOrder = await db.RazorPayPayment.findOne({
        // attributes: ['Id', 'OrderId', 'PaymentId', 'Signature', 'BranchId', 'Status', 'RazorPayCredentialsId', 'MerchantId'],
        where: {
            OrderId: OrderId,
            IsDeleted: false,
        },
        raw: true,
    });

    if (!FeesPaymentOrder && !RazorPaymentOrder) {
        return {
            status: HttpStatusCode.NOT_FOUND,
            message: 'Order not found.',
        };
    }

    const MerchantId = FeesPaymentOrder?.MerchantId || RazorPaymentOrder?.MerchantId;
    const RazorPayCredentialsId = FeesPaymentOrder?.RazorPayCredentialsId || RazorPaymentOrder?.RazorPayCredentialsId;

    const dbRazorPayCredentials = await db.RazorPayCredentials.findOne({
        where: {
            IsDeleted: false,
            MerchantId: MerchantId,
            $or: [
                {
                    Id: RazorPayCredentialsId,
                },
                // {
                //     IsDefault: true,
                // },
            ],
        },
        raw: true,
    });

    if (!dbRazorPayCredentials) {
        return {
            status: HttpStatusCode.NOT_FOUND,
            message: 'RazorPay Credentials not found.',
        };
    }

    var OrderType = enums.PaymentOrderType.FeesTransaction;

    if (RazorPaymentOrder) OrderType = enums.PaymentOrderType.RazorPayPayment;

    return { status: HttpStatusCode.OK, data: dbRazorPayCredentials, OrderType: OrderType };
}

async function findOrder(OrderId, Event, OrderType, transaction) {
    var response;
    switch (OrderType) {
        case enums.PaymentOrderType.FeesTransaction:
            response = await feesController.findOrder(OrderId, Event, transaction);
            break;
        case enums.PaymentOrderType.RazorPayPayment:
            response = await razorpayController.findOrder(OrderId, Event, transaction);
            break;
        default:
            response = await feesController.findOrder(OrderId, Event, transaction);
            break;
    }

    return response;
}

async function paymentAuthorized(req, Entity, OrderType, PaymentOrder, transaction) {
    var response;

    switch (OrderType) {
        case enums.PaymentOrderType.FeesTransaction:
            response = await feesController.paymentAuthorized(req, Entity, PaymentOrder, transaction);
            break;
        case enums.PaymentOrderType.RazorPayPayment:
            response = await razorpayController.paymentAuthorized(req, Entity, PaymentOrder, transaction);
            break;
        default:
            response = await feesController.paymentAuthorized(req, Entity, PaymentOrder, transaction);
            break;
    }
    return response;
}

async function paymentCaptured(req, Entity, OrderType, PaymentOrder, transaction) {
    var response;
    switch (OrderType) {
        case enums.PaymentOrderType.FeesTransaction:
            response = await feesController.paymentCaptured(req, Entity, PaymentOrder, transaction);
            break;
        case enums.PaymentOrderType.RazorPayPayment:
            response = await razorpayController.paymentCaptured(req, Entity, PaymentOrder, transaction);
            break;
        default:
            response = await feesController.paymentCaptured(req, Entity, PaymentOrder, transaction);
            break;
    }
    return response;
}

async function paymentFailed(req, Entity, OrderType, PaymentOrder, transaction) {
    var response;

    switch (OrderType) {
        case enums.PaymentOrderType.FeesTransaction:
            response = await feesController.paymentFailed(req, Entity, PaymentOrder, transaction);
            break;
        case enums.PaymentOrderType.RazorPayPayment:
            response = await razorpayController.paymentFailed(req, Entity, PaymentOrder, transaction);
            break;
        default:
            response = await feesController.paymentFailed(req, Entity, PaymentOrder, transaction);
            break;
    }
    return response;
}

async function getRazorpayInstance(APIKey, APISecret) {
    return new Razorpay({ key_id: APIKey, key_secret: APISecret });
}

// create order
exports.createOrder = async (req, res) => {
    try {
        if (req.token.UserRoleId != enums.UserRole.Student.value) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Only student can create payment PaymentOrder.',
            });
        }

        const studentFee = await db.FeesStudentMapping.findOne({
            attributes: {
                include: [
                    [
                        db.Sequelize.fn(
                            'CONCAT',
                            db.Sequelize.col('StudentAcademicYearMapping.Student.FirstName'),
                            ' ',
                            db.Sequelize.col('StudentAcademicYearMapping.Student.LastName')
                        ),
                        'StudentName',
                    ],
                    [db.Sequelize.col('Fee.Title'), 'FeesTitle']
                ],
            },
            where: {
                Id: req.params.id,
                Status: enums.FeesPaymentStatus.Pending.value,
                BranchId: req.token.BranchId,
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                PayableAmount: { $gt: 0 },
                IsDeleted: false,
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Fees,
                    as: 'Fee',
                    attributes: [],
                },
            ],
            raw: true,
        });

        if (!studentFee) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Fees not found.',
            });
        }
        const pendingFees = await db.FeesStudentMapping.findAll({
            where: {
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                BranchId: req.token.BranchId,
                Status: enums.FeesPaymentStatus.Pending.value,
                PayableAmount: { $gt: 0 },
                IsDeleted: false,
                FeesType: enums.FeesType.OnlineMode.value,
            },
            include: [
                {
                    model: db.Fees,
                    attributes: ['Title'],
                },
            ],
            order: [['DueDate', 'ASC']],
            raw: true,
            nest: true,
        });

        // Check if any older fees are still unpaid
        const unpaidEarlierFee = pendingFees.find((fee) => new Date(fee.DueDate) < new Date(studentFee.DueDate) && fee.Id != studentFee.Id);

        if (unpaidEarlierFee) {
            const feeTitle = unpaidEarlierFee?.Fee?.Title || unpaidEarlierFee?.Title || 'previous unpaid fee'; // default fallback
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: `You must pay "${feeTitle}" before proceeding with this fee.`,
            });
        }

        const LateFeesConfig = await db.LateFeesConfig.findOne({
            where: {
                IsDeleted: false,
                InstituteId: Number(req.token.InstituteId),
            },
            raw: true,
        });

        var TotalLateCharges = 0;
        const PayableLateFees = {};
        if (studentFee?.DueDate) {
            if (new Date() > new Date(studentFee?.DueDate)) {
                const Charges = await GetLateCharges(LateFeesConfig, studentFee);
                if (Charges > 0) {
                    PayableLateFees[studentFee.Id] = {
                        Id: studentFee.Id,
                        Charges,
                    };
                    TotalLateCharges += Charges;
                }
            }
        }

        const RazorpayConfig = await common.getRazorPayCredentials(req.token.InstituteId, {
            RazorPayCredentialType: enums.RazorPayCredentialType.Institute,
        });

        if (!RazorpayConfig) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Payment Gateway not configuration.',
            });
        }
        const razorpayInstance = await getRazorpayInstance(RazorpayConfig.APIKey, RazorpayConfig.APISecret);

        // find Branch for current user
        const dbBranch = await db.Branch.findOne({
            where: {
                Id: Number(req.token.BranchId),
            },
            include: [
                {
                    model: db.Institute,
                },
            ],
            raw: true,
            nest: true,
        });

        const totalAmount = Number(studentFee.PayableAmount) + TotalLateCharges;

        // RazorPay order options
        //* RazorPay accepts amount in smallest currency unit therefore multiplying by 100. Since Rs. 1 = Paisa. 100
        //TODO: Need to add 3% to total amount payable, to adjust the transaction charges by payment gateway (2% + 18%(of 2%) GST).
        var options = {
            // amount: Number(studentFee.PayableAmount) * 100,
            amount: totalAmount * 100,
            currency: config.RAZORPAY_CURRENCY_INR,
            payment: {
                capture: 'automatic',
                capture_options: {
                    automatic_expiry_period: 12,
                    manual_expiry_period: 7200,
                    refund_speed: 'optimum',
                },
            },
            notes: {
                Branch: dbBranch.Name,
                BranchId: dbBranch.Id,
                Institute: dbBranch.Institute.Name,
                InstituteId: dbBranch.InstituteId,
                StudentName: studentFee.StudentName,
                FeesTitle: studentFee?.FeesTitle || studentFee?.Title
            },
        };

        // generating order
        const PaymentOrder = await razorpayInstance.orders.create(options).catch((err) => {
            console.log('Razorpay Error:', err);
        });

        if (!PaymentOrder) {
            return res.status(HttpStatusCode.BAD_GATEWAY).json({
                status: HttpStatusCode.BAD_GATEWAY,
                data: 'Failed to create order!',
            });
        }

        const txnObj = {
            FeesStudentMappingId: studentFee.Id,
            OrderId: PaymentOrder.id,
            Amount: totalAmount,
            Currency: PaymentOrder.currency,
            Status: enums.FeesRazorpayStatus.Created.value,
            CreatedBy: req.token.UserId,
            CreatedOn: await common.getDate(),
            BranchId: Number(req.token.BranchId),
            MerchantId: RazorpayConfig.MerchantId,
            RazorPayCredentialsId: RazorpayConfig.Id,
            LateFeesCharge: TotalLateCharges,
        };

        // Store OrderId
        await db.FeesTransaction.create(txnObj);

        await db.FeesStudentMapping.update(
            { LateFeesCharge: TotalLateCharges },
            {
                where: {
                    Id: req.params.id,
                },
            }
        );

        var UserDetailsObj = {
            Email: req?.token?.Email ? req?.token?.Email : null,
            ContactNumber: req?.token?.ContactNumber ? req.token.ContactNumber : null,
            StudentName: studentFee?.StudentName ? studentFee?.StudentName : null,
        };
        return res.status(HttpStatusCode.OK).json({ status: HttpStatusCode.OK, data: PaymentOrder, userDetails: UserDetailsObj });
    } catch (error) {
        console.error('Error in Create Order: ', error);
        common.throwException(error, res);

        // return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
        //     status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        //     data: 'Something went wrong while creating order!',
        // });
    }
};

async function GetLateCharges(ChargeConfig, Fees) {
    if (!ChargeConfig || !ChargeConfig?.Charge) {
        return 0;
    }
    var totalCharges = ChargeConfig.Charge;

    var dayMultiplier = 1;
    const currentDate = await common.getDate();
    if (ChargeConfig.IsPerDay) {
        dayMultiplier = common.getDaysBetweenDates(new Date(Fees.DueDate), currentDate);
    }
    if (ChargeConfig.ChargeType === enums.LateChargeType.Percentage) {
        totalCharges = (Fees.PayableAmount * ChargeConfig.Charge) / 100;
    }
    totalCharges = totalCharges * dayMultiplier;
    return totalCharges;
}

// order verification
exports.verifyPayment = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        if (req.token.UserRoleId != enums.UserRole.Student.value) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Only student can use this API.',
            });
        }

        const PaymentOrder = await db.FeesTransaction.findOne({
            where: {
                OrderId: req.body.OrderId,
            },
            include: [
                {
                    model: db.FeesStudentMapping,
                    where: {
                        IsDeleted: false,
                        StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });

        if (!PaymentOrder) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({
                message: 'Payment Order Does not exist!',
            });
        }

        const RazorpayConfig = await common.getRazorPayCredentials(req.token.InstituteId, {
            RazorPayCredentialType: enums.RazorPayCredentialType.Institute,
        });

        // generating signature string from orderId and paymentId
        let rpString = req.body.OrderId + '|' + req.body.PaymentId;
        let expectedSignature = CryptoJS.HmacSHA256(rpString, RazorpayConfig.APISecret).toString();

        let responseObj = {};

        if (expectedSignature === req.body.Signature) {
            responseObj.Status = PaymentOrder.Status = enums.FeesRazorpayStatus.Authorized.value;
            // responseObj.Status = PaymentOrder.IsCaptured == true ? enums.FeesRazorpayStatus.Captured : enums.FeesRazorpayStatus.Authorized;
            responseObj.Message = 'Payment Successful';
            responseObj.OrderId = PaymentOrder.OrderId;
            responseObj.Amount = PaymentOrder.Amount;

            // Store Signature in DB
            await db.FeesStudentMapping.update(
                {
                    Status: enums.FeesPaymentStatus.Processing.value,
                },
                {
                    where: {
                        Id: PaymentOrder.FeesStudentMappingId,
                        Status: enums.FeesPaymentStatus.Pending.value,
                    },
                    transaction,
                }
            );

            await db.FeesTransaction.update(
                {
                    Status: enums.FeesRazorpayStatus.Authorized.value,
                    Signature: req.body.Signature,
                },
                {
                    where: {
                        Id: PaymentOrder.Id,
                        Status: enums.FeesRazorpayStatus.Created.value,
                    },
                    transaction,
                }
            )
        } else {
            await db.FeesStudentMapping.update(
                {
                    Status: enums.FeesRazorpayStatus.Failed.value,
                },
                {
                    where: {
                        Id: PaymentOrder.FeesStudentMappingId,
                        Status: enums.FeesRazorpayStatus.Created.value,
                    },
                    transaction,
                }
            );
            responseObj.Status = enums.FeesRazorpayStatus.Failed;
            responseObj.ErrorDescription = 'Invalid Signature!';
            responseObj.Message = 'Payment Failed';
        }

        //* Note: We are not updating in DB here as it will be auto updated using webhook.
        //* If this API is called with incorrect detail, status from Payment Gateway and our DB will mismatch.
        await transaction.commit();
        return res.status(HttpStatusCode.OK).json({ status: HttpStatusCode.OK, data: responseObj });
    } catch (err) {
        console.error(err);
        await common.rollbackTransaction(transaction);
        return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
            status: HttpStatusCode.INTERNAL_SERVER_ERROR,
            data: 'Something went wrong while checking payment!',
        });
    }
};

//Canteen Verify Payment
exports.CanteenVerifyPayment = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        const PaymentOrder = await db.RazorPayPayment.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
                OrderId: req.body.OrderId,
            },
        });

        if (!PaymentOrder) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({
                message: 'Payment Order Does not exist!',
            });
        }

        const RazorpayConfig = await common.getRazorPayCredentials(req.token.InstituteId, {
            RazorPayCredentialType: enums.RazorPayCredentialType.Canteen,
        });

        // generating signature string from orderId and paymentId
        let rpString = req.body.OrderId + '|' + req.body.PaymentId;
        let expectedSignature = CryptoJS.HmacSHA256(rpString, RazorpayConfig.APISecret).toString();
        let responseObj = {};

        if (expectedSignature === req.body.Signature) {
            responseObj.Status = PaymentOrder.Status = enums.FeesRazorpayStatus.Authorized.value;
            responseObj.Message = 'Payment Successful';
            responseObj.OrderId = req.body.OrderId;
            responseObj.Amount = PaymentOrder.Amount;

            // Update Fee Payment Status
            // PaymentOrder.set({
            //     Signature: req.body.Signature,
            // });
            // await PaymentOrder.save({
            //     transaction,
            // });

            await db.RazorPayPayment.update(
                {
                    Status: enums.FeesRazorpayStatus.Authorized.value,
                    Signature: req.body.Signature,
                },
                {
                    where: {
                        Id: PaymentOrder.Id,
                        Status: enums.FeesRazorpayStatus.Created.value,
                    },
                    transaction,
                }
            )
            await db.CanteenOrder.update(
                {
                    Status: enums.CanteenPaymentStatus.Processing.value,
                },
                {
                    where: {
                        RazorPayPaymentId: PaymentOrder.Id,
                        Status: enums.CanteenPaymentStatus.Pending.value,
                    },
                    transaction,
                }
            );
        } else {
            await db.CanteenOrder.update(
                {
                    Status: enums.CanteenPaymentStatus.Failed.value,
                },
                {
                    where: {
                        RazorPayPaymentId: PaymentOrder.Id,
                        Status: enums.CanteenPaymentStatus.Pending.value,
                    },
                    transaction,
                }
            );
            responseObj.Status = enums.CanteenPaymentStatus.Failed.value;
            responseObj.ErrorDescription = 'Invalid Signature!';
            responseObj.Message = 'Payment Failed';
        }

        //* Note: We are not updating in DB here as it will be auto updated using webhook.
        //* If this API is called with incorrect detail, status from Payment Gateway and our DB will mismatch.
        await transaction.commit();
        return res.status(HttpStatusCode.OK).json({ status: HttpStatusCode.OK, data: responseObj });
    } catch (err) {
        console.error(err);
        await common.rollbackTransaction(transaction);
        return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
            status: HttpStatusCode.INTERNAL_SERVER_ERROR,
            data: 'Something went wrong while checking payment!',
        });
    }
};

// order verification
exports.VerifyPayment = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        // if (req.token.UserRoleId != enums.UserRole.Student.value) {
        //     await common.rollbackTransaction(transaction);
        //     return res.status(HttpStatusCode.BAD_REQUEST).json({
        //         status: HttpStatusCode.BAD_REQUEST,
        //         data: 'Only student can use this API.',
        //     });
        // }

        const PaymentOrder = await db.RazorPayPayment.findOne({
            where: {
                OrderId: req.body.OrderId,
            },
            include: [
                {
                    model: db.RazorPayCredentials,
                    as: 'RazorPayCredentials',
                    attributes: ['id', 'key', 'secret', 'webhooksSecret'],
                },
            ],
        });

        if (!PaymentOrder) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({
                message: 'Payment Order Does not exist!',
            });
        }

        const RazorpayConfig = PaymentOrder.RazorPayCredentials;

        // generating signature string from orderId and paymentId
        let rpString = req.body.OrderId + '|' + req.body.PaymentId;
        let expectedSignature = CryptoJS.HmacSHA256(rpString, RazorpayConfig.APISecret).toString();

        if (expectedSignature !== req.body?.signature) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({ status: HttpStatusCode.BAD_REQUEST, data: 'Payment Failed' });
        }

        let formData = {
            signature: req.body?.signature,
        };

        PaymentOrder.set(formData);
        await PaymentOrder.save({ transaction });

        await transaction.commit();
        return res.status(HttpStatusCode.OK).json({ status: HttpStatusCode.OK, data: 'Payment successful.' });
    } catch (err) {
        await common.rollbackTransaction(transaction);
        return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
            status: HttpStatusCode.INTERNAL_SERVER_ERROR,
            data: 'Something went wrong while checking payment!',
        });
    }
};

// create order
exports.createRazorpayOrder = async function (
    req,
    amount,
    OrderType = enums.RazorpayOrderType.EventBooking,
    CustomFilter = {},
    transaction = null
) {
    try {
        // razorpay order options
        var options = {
            amount: parseFloat(Number(amount * 100).toFixed(0)),
            currency: 'INR',
            payment: {
                capture: 'automatic',
                capture_options: {
                    automatic_expiry_period: 12,
                    manual_expiry_period: 7200,
                    refund_speed: 'optimum',
                },
            },
        };

        const RazorpayConfig = await common.getRazorPayCredentials(req.token.InstituteId, CustomFilter);

        if (!RazorpayConfig) {
            return {
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Payment Gateway not configuration.',
            };
        }

        const razorpayInstance = await getRazorpayInstance(RazorpayConfig.APIKey, RazorpayConfig.APISecret);

        // generating order
        const Order = await razorpayInstance.orders.create(options);
        if (!Order) {
            return {
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Failed to regenerate RazorPay order.',
            };
        }

        const txnObj = {
            OrderId: Order.id,
            Amount: amount,
            Currency: 'INR',
            OrderType: OrderType,
            Status: enums.FeesRazorpayStatus.Created.value,
            CreatedBy: req.token.UserId,
            CreatedOn: await common.getDate(),
            BranchId: Number(req.token.BranchId),
            MerchantId: RazorpayConfig.MerchantId,
            RazorPayCredentialsId: RazorpayConfig.Id,
        };

        const dbRazorPayPayment = await db.RazorPayPayment.create(txnObj, { transaction });

        return {
            status: HttpStatusCode.OK,
            Order: Order,
            RazorpayConfig: RazorpayConfig,
            dbRazorPayPayment: dbRazorPayPayment,
        };
    } catch (err) {
        console.log("err", err);

        // common.throwException(err);
        return {
            status: err?.statusCode ? err?.statusCode : HttpStatusCode.INTERNAL_SERVER_ERROR,
            message: err?.error?.description ? `Razorpay ${err.error.description}` : err.message,
        };
    }
};

// Custom Webhook
exports.CustomWebhookHandler = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        if (!req.body?.OrderId) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({ message: con.RAZORPAY_PAYMENT_NOT_FOUND });
        }

        const configResponse = await getConfigByOrder(req.body?.OrderId || null);

        if (configResponse.status != HttpStatusCode.OK) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.OK).json({
                message: configResponse.message,
            });
        }

        if (req.body.Status != enums.FeesRazorpayStatus.Authorized.value) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({ message: con.PROCESSING_ORDER_ONLY });
        }
        const razorpayResponse = await axios.get('https://api.razorpay.com/v1/orders/' + req.body?.OrderId + '/payments', {
            auth: {
                password: configResponse?.data?.APISecret,
                username: configResponse?.data?.APIKey,
            },
        });

        if (!razorpayResponse || razorpayResponse?.status != HttpStatusCode.OK) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({ message: razorpayResponse.data });
        }

        const groupedData = _.groupBy(razorpayResponse.data.items, 'status');
        var response = null;
        let eventName = ''; // for log only


        if (groupedData?.captured && groupedData?.captured?.length) {
            const Entity = groupedData.captured[0]
            const OrderType = configResponse.OrderType;

            const PaymentOrder = await findOrder(req.body?.OrderId, req.body.event, OrderType, transaction);
            if (!PaymentOrder) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.OK).json({ message: 'Order not found.' });
            }
            eventName = 'captured';

            response = await paymentCaptured(req, Entity, OrderType, PaymentOrder, transaction);
        }
        else if (groupedData?.failed && groupedData?.failed.length) {
            let customRequest = {
                body: {
                    payload: {
                        payment: {
                            entity: groupedData?.failed[0],
                        },
                    },
                },
            };
            eventName = 'failed';
            response = await paymentFailed(customRequest, transaction);
        } else {
            console.log('Unhandled razorpay event');
        }

        console.log(
            'OrderId:',
            req.body?.OrderId,
            '-->',
            'Event:',
            eventName,
            '-->',
            'Response:',
            response?.message || 'Webhook Success.'
        );

        await transaction.commit();
        return res.status(response.status || HttpStatusCode.BAD_REQUEST).json({ message: response.message });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        return common.throwException(error, 'Razorpay Verify Payment', req, res);
    }
};

// Get All
exports.GetAllPaymentTransaction = async (req, res) => {
    try {

        if (req.query.type == 1) {
            const feesTransactions = await db.FeesTransaction.findAll({
                where: {
                    IsDeleted: false,
                    BranchId: req.token.BranchId
                },
                include: [
                    {
                        model: db.User,
                        as: 'CreatedByData',
                        attributes: ['Id', 'FirstName', 'LastName'],
                    },
                    {
                        model: db.FeesStudentMapping,
                        where: {
                            FeesType: enums.FeesType.OnlineMode.value,
                            BranchId: req.token.BranchId
                        },
                        attributes: []
                    },
                ],
            });

            return res.status(HttpStatusCode.OK).json({ data: feesTransactions });
        } else {
            let razorpayPaymentData = await db.RazorPayPayment.findAll({
                where: {
                    IsDeleted: false,
                    BranchId: req.token.BranchId
                },
                include: [
                    // {
                    //     model: db.CanteenOrder,
                    //     as: 'CanteenOrders',
                    //     attributes: ['Id', 'UserId'],
                    // },
                    {
                        model: db.User,
                        as: 'CreatedByData',
                        attributes: ['Id', 'FirstName', 'LastName'],
                    },

                ],
            });

            return res.status(HttpStatusCode.OK).json({ data: razorpayPaymentData });
        }
    } catch (err) {
        common.throwException(err, res);
    }
};

const validator = require('../../utilities/validate-data');

const GetSettlementReconModel = {
    RazorPayCredentialType: 'required',
    Year: 'required',
    Month: 'required',
    Day: 'required'
};

const GetSettlementModel = {
    RazorPayCredentialType: 'required',
    StartDate: 'required',
    EndDate: 'required'
};

const GetSettlementBySettlementIdModel = {
    RazorPayCredentialType: 'required',
    SettlementId: 'required'
};

// Get All Settlements Recon
exports.GetSettlementRecon = async (req, res) => {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, GetSettlementReconModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // Get Institute RazorPayCredentials
        const RazorpayConfig = await common.getRazorPayCredentials(req.token.InstituteId, {
            RazorPayCredentialType: req.body.RazorPayCredentialType,
        });

        if (!RazorpayConfig) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Payment Gateway not configured.',
            });
        }

        // Get Razorpay settlements
        try {
            var response = await axios.get(`https://api.razorpay.com/v1/settlements/recon/combined?year=${req.body.Year}&month=${req.body.Month}&day=${Number(req.body.Day)}`, {
                auth: {
                    username: RazorpayConfig.APIKey,
                    password: RazorpayConfig.APISecret,
                }
            });
        } catch (error) {
            if (error.response?.status === HttpStatusCode.UNAUTHORIZED) {
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    status: HttpStatusCode.UNAUTHORIZED,
                    data: 'Invalid Razorpay credentials.',
                });
            } else {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Invalid month or year provided.',
                });
            }
        }

        // Get settlements Order wise user payment details
        let userDetails;

        // Fees
        if (req.body.RazorPayCredentialType === enums.RazorPayCredentialType.Institute) {
            userDetails = await db.FeesTransaction.findAll({
                where: {
                    OrderId: { $in: response.data.items?.map((e) => e.order_id) }
                },
                attributes: [
                    'OrderId',
                    'PaymentId',
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.FirstName'),
                            ' ',
                            Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.LastName')
                        ),
                        'StudentName',
                    ],
                    [Sequelize.col('FeesStudentMapping.FeesIdData.Title'), 'FeesName'],
                    [Sequelize.col('FeesReceiptIdData.ReceiptDate'), 'ReceiptDate']
                ],
                include: [
                    {
                        model: db.FeesStudentMapping,
                        attributes: [],
                        include: [
                            {
                                model: db.StudentAcademicYearMapping,
                                as: "StudentAcademicYearMapping",
                                attributes: [],
                                include: [
                                    {
                                        model: db.Student,
                                        as: "StudentIdData",
                                        attributes: []
                                    }
                                ]
                            },
                            {
                                model: db.Fees,
                                as: "FeesIdData",
                                attributes: [],
                            }
                        ]
                    },
                    {
                        model: db.FeesReceipt,
                        as: 'FeesReceiptIdData',
                        attributes: ['ReceiptDate'],
                    }
                ],
                raw: true
            });

        }
        // Canteen
        else {
            userDetails = await db.CanteenOrder.findAll({
                attributes: [
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('StudentAcademicYearMapping.StudentIdData.FirstName'),
                            ' ',
                            Sequelize.col('StudentAcademicYearMapping.StudentIdData.LastName')
                        ),
                        'StudentName'
                    ],
                    [Sequelize.col('CanteenMenu.Name'), 'MenuName'],
                    [Sequelize.col('RazorPayPayment.OrderId'), 'OrderId'],
                    [Sequelize.col('RazorPayPayment.PaymentId'), 'PaymentId'],
                    [Sequelize.col('CanteenOrderDates.OrderDate'), 'OrderDate'],
                ],
                include: [
                    {
                        model: db.RazorPayPayment,
                        attributes: ['OrderId', 'PaymentId'],
                        where: {
                            OrderId: { [Sequelize.Op.in]: response.data.items?.map((e) => e.order_id) }
                        }
                    },
                    {
                        model: db.StudentAcademicYearMapping,
                        as: "StudentAcademicYearMapping",
                        attributes: [],
                        include: [
                            {
                                model: db.Student,
                                as: "StudentIdData",
                                attributes: []
                            }
                        ]
                    },
                    {
                        model: db.CanteenMenu,
                        attributes: []
                    },
                    {
                        model: db.CanteenOrderDate,
                        as: 'CanteenOrderDates',
                        attributes: []
                    }
                ],
                raw: true
            });
        }


        // Combine Razorpay data with user data
        const combinedData = response.data.items.map(item => {
            const userInfo = userDetails.find(u => u.OrderId === item.order_id);

            // Convert date fields and add IST offset (5:30 hours)
            const createdDate = item.created_at ? new Date(item.created_at * 1000) : null;
            if (createdDate) {
                createdDate.setHours(createdDate.getHours() + 5);
                createdDate.setMinutes(createdDate.getMinutes() + 30);
            }

            const settledDate = item.settled_at ? new Date(item.settled_at * 1000) : null;
            if (settledDate) {
                settledDate.setHours(settledDate.getHours() + 5);
                settledDate.setMinutes(settledDate.getMinutes() + 30);
            }

            const result = {
                ...item,
                amount: item.amount / 100,
                fee: item.fee / 100,
                tax: item.tax / 100,
                debit: item.debit / 100,
                credit: item.credit / 100,
                created_at: createdDate,
                settled_at: settledDate,
                StudentName: userInfo?.StudentName ?? null,
            };

            if (req.body.RazorPayCredentialType === enums.RazorPayCredentialType.Institute) {
                result.FeesName = userInfo?.FeesName ?? null;
                result.PaymentId = userInfo?.PaymentId ?? null;
                result.ReceiptDate = userInfo?.ReceiptDate ?? null;
            } else {
                result.MenuName = userInfo?.MenuName ?? null;
                result.PaymentId = userInfo?.PaymentId ?? null;
                result.OrderDate = userInfo?.OrderDate ?? null;
            }

            return result;
        });

        // Response
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: combinedData,
            total: response.data.count,
        });

    } catch (err) {
        common.throwException(err, res);
    }
};


// Get All Refund Razorpay
exports.GetAllRefundRazorpay = async (req, res) => {
    try {
        // Step 1: Get Razorpay credentials
        const RazorpayConfig = await common.getRazorPayCredentials(req.token.InstituteId, {
            RazorPayCredentialType: enums.RazorPayCredentialType.Institute,
        });

        if (!RazorpayConfig) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Payment Gateway not configured.',
            });
        }

        // Step 2: Fetch all Razorpay refunds
        let response;
        try {
            response = await axios.get(`https://api.razorpay.com/v1/refunds`, {
                auth: {
                    username: RazorpayConfig.APIKey,
                    password: RazorpayConfig.APISecret,
                },
            });
        } catch (error) {
            if (error.response?.status === HttpStatusCode.UNAUTHORIZED) {
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    status: HttpStatusCode.UNAUTHORIZED,
                    data: 'Invalid Razorpay credentials.',
                });
            } else {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Unable to fetch refunds from Razorpay.',
                });
            }
        }

        const refunds = response.data.items || [];

        if (!refunds.length) {
            return res.status(HttpStatusCode.OK).json({
                status: HttpStatusCode.OK,
                data: [],
                total: 0,
            });
        }

        const paymentIds = refunds.map((refund) => refund.payment_id).filter(Boolean);
        const feeTransactions = await db.FeesTransaction.findAll({
            where: {
                PaymentId: {
                    [Op.in]: paymentIds,
                },
            },
            attributes: [
                'PaymentId',
                'OrderId',
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.UserProfileIdData.FirstName'),
                        ' ',
                        Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.UserProfileIdData.MiddleName'),
                        ' ',
                        Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.UserProfileIdData.LastName')
                    ),
                    'StudentName',
                ],
                [Sequelize.col('FeesStudentMapping.FeesIdData.Title'), 'FeesName'],
                [Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.ClassIdData.Name'), 'ClassName'],
                [Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.BoardIdData.Name'), 'BoardName'],
                [Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.UserProfileIdData.ContactNumber'), 'ContactNumber'],
                [
                    Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentAcademicYearSectionMappings.Section.Name'),
                    'SectionName',
                ],
            ],
            include: [
                {
                    model: db.FeesStudentMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.StudentAcademicYearMapping,
                            as: 'StudentAcademicYearMapping',
                            attributes: [],
                            include: [
                                {
                                    model: db.Student,
                                    as: 'StudentIdData',
                                    attributes: [],
                                    include: [
                                        {
                                            model: db.Board,
                                            as: 'BoardIdData',
                                            attributes: [],
                                        },
                                        {
                                            model: db.UserProfile,
                                            as: 'UserProfileIdData',
                                            attributes: [],
                                        },
                                    ],
                                },
                                {
                                    model: db.Class,
                                    as: 'ClassIdData',
                                    attributes: [],
                                },
                                {
                                    model: db.StudentAcademicYearSectionMapping,
                                    as: 'StudentAcademicYearSectionMappings',
                                    attributes: [],
                                    include: [
                                        {
                                            model: db.Section,
                                            attributes: [],
                                        },
                                    ],
                                },
                            ],
                        },
                        {
                            model: db.Fees,
                            as: 'FeesIdData',
                            attributes: [],
                        },
                    ],
                },
            ],
            raw: true,
        });

        const txnMap = {};
        feeTransactions.forEach((txn) => {
            txnMap[txn.PaymentId] = txn;
        });

        const mergedData = refunds.map((refund) => {
            const txn = txnMap[refund.payment_id] || {};

            const CreatedAt = refund.created_at ? new Date(refund.created_at * 1000) : null;
            if (CreatedAt) {
                CreatedAt.setHours(CreatedAt.getHours() + 5);
                CreatedAt.setMinutes(CreatedAt.getMinutes() + 30);
            }

            return {
                RazorpayRefundId: refund.id,
                PaymentId: refund.payment_id,
                Amount: refund.amount / 100, // Convert paise to INR
                Currency: refund.currency,
                Status: refund.status,
                Speed: refund.speed_processed,
                Comment: refund.notes?.comment || null,
                CreatedAt: CreatedAt,
                // Fees transaction details
                OrderId: txn.OrderId || null,
                StudentName: txn.StudentName || null,
                FeesName: txn.FeesName || null,
                ClassName: txn.ClassName || null,
                BoardName: txn.BoardName || null,
                SectionName: txn.SectionName || null,
                ContactNumber: txn.ContactNumber || null,
            };
        });

        // Step 6: Return
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: mergedData,
            total: refunds.length,
        });
    } catch (err) {
        common.throwException(err, res);
    }
};

// Get All RazorpayCredentials
exports.GetAllRazorpayCredentials = async (req, res) => {
    try {

        const responseData = await db.RazorPayCredentials.findAll({
            attributes: ['Id', 'RazorPayCredentialType'],
            where: {
                InstituteId: Number(req.token.InstituteId),
                IsDeleted: false,
            }
        })

        if (responseData.length === 0) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Payment Gateway not found.',
            });
        }

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData
        });

    } catch (err) {
        common.throwException(err, res);
    }
}

// Get All Settlements
exports.GetAllSettlements = async (req, res) => {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, GetSettlementModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // Get Institute RazorPayCredentials
        const RazorpayConfig = await common.getRazorPayCredentials(req.token.InstituteId, {
            RazorPayCredentialType: req.body.RazorPayCredentialType,
        });

        if (!RazorpayConfig) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Payment Gateway not configured.',
            });
        }

        let startDate = Math.floor(new Date(req.body.StartDate).getTime() / 1000)

        let end = new Date(req.body.EndDate);
        end.setHours(23, 59, 59, 999);
        let endDate = Math.floor(end.getTime() / 1000);

        // Get Razorpay settlements
        try {
            var response = await axios.get(`https://api.razorpay.com/v1/settlements?from=${startDate}&to=${endDate}&skip=${0}&count=${100}`, {
                auth: {
                    username: RazorpayConfig.APIKey,
                    password: RazorpayConfig.APISecret,
                }
            });
        } catch (error) {
            if (error.response?.status === HttpStatusCode.UNAUTHORIZED) {
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    status: HttpStatusCode.UNAUTHORIZED,
                    data: 'Invalid Razorpay credentials.',
                });
            } else {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Invalid month or year provided.',
                });
            }
        }

        let startTimestampMs = startDate * 1000;
        let endTimestampMs = endDate * 1000;

        const responseData = response.data.items
            .filter(item => item.created_at * 1000 >= startTimestampMs && item.created_at * 1000 <= endTimestampMs)
            .map(item => {
                const createdDate = item.created_at ? new Date(item.created_at * 1000) : null;
                if (createdDate) {
                    createdDate.setHours(createdDate.getHours() + 5);
                    createdDate.setMinutes(createdDate.getMinutes() + 30);
                }

                const result = {
                    ...item,
                    amount: item.amount / 100,
                    fees: item.fees / 100,
                    tax: item.tax / 100,
                    created_at: createdDate,
                };

                return result;
            });

        // Response
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData,
            total: responseData.length,
        });

    } catch (err) {
        common.throwException(err, res);
    }
};

// Get All Settlements by settlementId
exports.GetSettlementsBySettlementId = async (req, res) => {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, GetSettlementBySettlementIdModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // Get Institute RazorPayCredentials
        const RazorpayConfig = await common.getRazorPayCredentials(req.token.InstituteId, {
            RazorPayCredentialType: req.body.RazorPayCredentialType,
        });

        if (!RazorpayConfig) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Payment Gateway not configured.',
            });
        }

        // Get Razorpay settlements
        try {
            var response = await axios.get(`https://api.razorpay.com/v1/settlements/${req.body.SettlementId}/transactions`, {
                auth: {
                    username: RazorpayConfig.APIKey,
                    password: RazorpayConfig.APISecret,
                }
            });
        } catch (error) {
            if (error.response?.status === HttpStatusCode.UNAUTHORIZED) {
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    status: HttpStatusCode.UNAUTHORIZED,
                    data: 'Invalid Razorpay credentials.',
                });
            } else {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Invalid SettlementId!.',
                });
            }
        }


        // Get settlements Order wise user payment details
        let userDetails;

        // Fees
        if (req.body.RazorPayCredentialType === enums.RazorPayCredentialType.Institute) {
            userDetails = await db.FeesTransaction.findAll({
                where: {
                    OrderId: { $in: response.data.items?.map((e) => e.order_id) },
                },
                attributes: [
                    'OrderId',
                    'PaymentId',
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.UserProfile.FirstName'),
                            ' ',
                            Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.UserProfile.MiddleName'),
                            ' ',
                            Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentIdData.UserProfile.LastName')
                        ),
                        'StudentName',
                    ],
                    [Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.AcademicYear.Title'), 'AcademicYearTitle'],
                    [Sequelize.col('FeesStudentMapping.StudentAcademicYearMapping.StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                    [Sequelize.col('FeesStudentMapping.FeesIdData.Title'), 'FeesName'],
                    [Sequelize.col('FeesStudentMapping.LateFeesCharge'), 'LateFeesCharge'],
                    [Sequelize.col('FeesReceiptIdData.ReceiptDate'), 'ReceiptDate'],
                ],
                include: [
                    {
                        model: db.FeesStudentMapping,
                        attributes: [],
                        include: [
                            {
                                model: db.StudentAcademicYearMapping,
                                as: 'StudentAcademicYearMapping',
                                attributes: [],
                                include: [
                                    {
                                        model: db.Student,
                                        as: 'StudentIdData',
                                        attributes: [],
                                        include: {
                                            model: db.UserProfile,
                                            attributes: []
                                        }
                                    },
                                    {
                                        model: db.Class,
                                        as: 'ClassIdData',
                                        attributes: [],
                                    },
                                    {
                                        model: db.StudentAcademicYearSectionMapping,
                                        as: 'StudentAcademicYearSectionMappings',
                                        attributes: [],
                                        include: [{ model: db.Section, attributes: [] }],
                                    },
                                    {
                                        model: db.AcademicYear,
                                        as: 'AcademicYear',
                                        attributes: []
                                    }
                                ],
                            },
                            {
                                model: db.Fees,
                                as: 'FeesIdData',
                                attributes: [],
                            },
                        ],
                    },
                    {
                        model: db.FeesReceipt,
                        as: 'FeesReceiptIdData',
                        attributes: ['ReceiptDate'],
                    },
                ],
                raw: true,
            });

        }
        // Canteen
        else {
            userDetails = await db.CanteenOrder.findAll({
                attributes: [
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('StudentAcademicYearMapping.StudentIdData.FirstName'),
                            ' ',
                            Sequelize.col('StudentAcademicYearMapping.StudentIdData.MiddleName'),
                            ' ',
                            Sequelize.col('StudentAcademicYearMapping.StudentIdData.LastName')
                        ),
                        'StudentName',
                    ],
                    [Sequelize.col('StudentAcademicYearMapping.ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('StudentAcademicYearMapping.AcademicYear.Title'), 'AcademicYearTitle'],
                    [
                        Sequelize.col('StudentAcademicYearMapping.StudentAcademicYearSectionMappings.Section.Name'),
                        'SectionName',
                    ],
                    [Sequelize.col('CanteenMenu.Name'), 'MenuName'],
                    [Sequelize.col('RazorPayPayment.OrderId'), 'OrderId'],
                    [Sequelize.col('RazorPayPayment.PaymentId'), 'PaymentId'],
                    [Sequelize.col('CanteenOrderDates.OrderDate'), 'OrderDate'],
                ],
                include: [
                    {
                        model: db.RazorPayPayment,
                        attributes: ['OrderId', 'PaymentId'],
                        where: {
                            OrderId: { [Sequelize.Op.in]: response.data.items?.map((e) => e.order_id) },
                        },
                    },
                    {
                        model: db.StudentAcademicYearMapping,
                        as: 'StudentAcademicYearMapping',
                        attributes: [],
                        include: [
                            {
                                model: db.Student,
                                as: 'StudentIdData',
                                attributes: [],
                            },
                            {
                                model: db.Class,
                                as: 'ClassIdData',
                                attributes: [],
                            },
                            {
                                model: db.StudentAcademicYearSectionMapping,
                                as: 'StudentAcademicYearSectionMappings',
                                attributes: [],
                                include: [{ model: db.Section, attributes: [] }],
                            },
                            {
                                model: db.AcademicYear,
                                as: 'AcademicYear',
                                attributes: []
                            }
                        ],
                    },
                    {
                        model: db.CanteenMenu,
                        attributes: [],
                    },
                    {
                        model: db.CanteenOrderDate,
                        as: 'CanteenOrderDates',
                        attributes: [],
                    },
                ],
                raw: true,
            });
        }


        // Combine Razorpay data with user data
        const combinedData = response.data.items.map(item => {
            const userInfo = userDetails.find(u => u.OrderId === item.order_id);

            // Convert date fields and add IST offset (5:30 hours)
            const createdDate = item.created_at ? new Date(item.created_at * 1000) : null;
            if (createdDate) {
                createdDate.setHours(createdDate.getHours() + 5);
                createdDate.setMinutes(createdDate.getMinutes() + 30);
            }

            const settledDate = item.settled_at ? new Date(item.settled_at * 1000) : null;
            if (settledDate) {
                settledDate.setHours(settledDate.getHours() + 5);
                settledDate.setMinutes(settledDate.getMinutes() + 30);
            }

            const result = {
                ...item,
                amount: item.amount / 100,
                fee: item.fee / 100,
                tax: item.tax / 100,
                debit: item.debit / 100,
                credit: item.credit / 100,
                created_at: createdDate,
                settled_at: settledDate,
                StudentName: userInfo?.StudentName ?? null,
                ClassName: userInfo?.ClassName ?? null,
                SectionName: userInfo?.SectionName ?? null,
                AcademicYearTitle: userInfo?.AcademicYearTitle
            };

            if (req.body.RazorPayCredentialType === enums.RazorPayCredentialType.Institute) {
                result.FeesName = userInfo?.FeesName ?? null;
                result.PaymentId = userInfo?.PaymentId ?? null;
                result.ReceiptDate = userInfo?.ReceiptDate ?? null;
                result.LateFeesCharge = userInfo?.LateFeesCharge ?? 0;
            } else {
                result.MenuName = userInfo?.MenuName ?? null;
                result.PaymentId = userInfo?.PaymentId ?? null;
                result.OrderDate = userInfo?.OrderDate ?? null;
            }

            return result;
        });

        // Response
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: combinedData,
            total: response.data.count,
        });

    } catch (err) {
        common.throwException(err, res);
    }
};