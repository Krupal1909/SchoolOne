var HttpStatusCode = require('http-status-codes');
const db = require('../../../models');
const enums = require('../../../enum');
const eventBookingController = require('../../new-event/event-booking-controller.js');

async function findOrder(OrderId, Event, transaction) {
    // var whereCondition = {};

    // if (Event == enums.FeesRazorpayStatus.Authorized.value) {
    //     whereCondition = {
    //         IsCaptured: false,
    //         Status: { $ne: enums.FeesRazorpayStatus.Captured.value },
    //     };
    // } else if (Event == enums.FeesRazorpayStatus.Captured.value) {
    //     whereCondition = {
    //         IsCaptured: false,
    //     };
    // } else if (Event == enums.FeesRazorpayStatus.Refunded.value) {
    //     whereCondition = {
    //         IsCaptured: true,
    //     };
    // } else if (Event == enums.FeesRazorpayStatus.Failed.value) {
    //     whereCondition = {
    //         IsCaptured: false,
    //         Status: { $ne: enums.FeesRazorpayStatus.Captured.value },
    //     };
    // }

    const PaymentOrder = await db.RazorPayPayment.findOne({
        where: {
            IsDeleted: false,
            OrderId: OrderId,
            // ...whereCondition,
        },
        transaction,
    });

    return PaymentOrder;
}

async function paymentAuthorized(req, Entity, PaymentOrder, transaction) {
    if (PaymentOrder.IsCaptured) {
        return {
            status: HttpStatusCode.OK,
            message: `${Entity.order_id} Payment already captured.`,
        };
    }

    PaymentOrder.set({
        Status: enums.FeesRazorpayStatus.Authorized.value,
        PaymentMethod: Entity.method,
    });

    await PaymentOrder.save({
        transaction,
    });

    return {
        status: HttpStatusCode.OK,
        message: `${Entity.order_id} Payment Authorized`,
    };
}

async function paymentCaptured(req, Entity, PaymentOrder, transaction) {
    if (PaymentOrder.IsCaptured) {
        return {
            status: HttpStatusCode.BAD_REQUEST,
            message: `${Entity.order_id} Payment already captured.`,
        };
    }

    PaymentOrder.set({
        PaymentId: Entity.id,
        Status: enums.FeesRazorpayStatus.Captured.value,
        IsCaptured: Entity.captured,
        PaymentMethod: Entity.method,
        Fees: Number(Entity.fee) / 100,
        Tax: Number(Entity.tax) / 100,
        ErrorCode: null,
        ErrorDescription: null,
    });
    await PaymentOrder.save({ transaction });

    var paymentOrderData = PaymentOrder.toJSON();
          
    switch (PaymentOrder.OrderType) {
        case enums.RazorpayOrderType.EventBooking:
            await eventBookingController.BookingConfirmAndPassGenerate(paymentOrderData, transaction);
            break;
        case enums.RazorpayOrderType.Canteen: {
            let dbCanteenOrder = await db.CanteenOrder.findOne({
                where: {
                    RazorPayPaymentId: paymentOrderData.Id,
                },
                transaction,
            });
            dbCanteenOrder.set({
                Status: enums.CanteenPaymentStatus.Paid.value,
            });
            await dbCanteenOrder.save({ transaction });

            break;
        }

        default:
            break;
    }

    return {
        status: HttpStatusCode.OK,
        message: `${Entity.order_id} Payment Confirmed`,
    };
}

async function paymentFailed(req, Entity, PaymentOrder, transaction) {
    if (PaymentOrder.IsCaptured) {
        return {
            status: HttpStatusCode.OK,
            message: `${Entity.order_id} Payment already captured.`,
        };
    }

    PaymentOrder.set({
        Status: enums.FeesRazorpayStatus.Failed.value,
        PaymentMethod: Entity.method,
        ErrorCode: Entity.error_code,
        ErrorDescription: Entity.error_description,
    });

    await PaymentOrder.save({
        transaction,
    });

    var paymentOrderData = PaymentOrder.toJSON();

    switch (PaymentOrder.OrderType) {
        case enums.RazorpayOrderType.Canteen: {
            let dbCanteenOrder = await db.CanteenOrder.findOne({
                where: {
                    RazorPayPaymentId: paymentOrderData.Id,
                },
                transaction,
            });
            dbCanteenOrder.set({
                Status: enums.CanteenPaymentStatus.Failed.value,
            });
            await dbCanteenOrder.save({ transaction });

            break;
        }

        default:
            break;
    }
    return {
        status: HttpStatusCode.OK,
        message: `${Entity.order_id} Payment Failed`,
    };
}

module.exports = {
    paymentAuthorized,
    findOrder,
    paymentCaptured,
    paymentFailed,
};
