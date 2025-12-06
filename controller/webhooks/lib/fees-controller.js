var HttpStatusCode = require('http-status-codes');
const db = require('../../../models');
const enums = require('../../../enum');
const common = require('../../../utilities/common-function.js');

async function findOrder(OrderId, Event, transaction) {
    var whereCondition = {};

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

    const PaymentOrder = await db.FeesTransaction.findOne({
        where: {
            IsDeleted: false,
            OrderId: OrderId,
            ...whereCondition,
        },
        transaction,
    });

    return PaymentOrder;
}

async function paymentAuthorized(req, entity, PaymentOrder, transaction) {
    if (PaymentOrder.IsCaptured) {
        return {
            status: HttpStatusCode.OK,
            message: `${entity.order_id} Payment already captured.`,
        };
    }

    PaymentOrder.set({
        Status: enums.FeesRazorpayStatus.Authorized.value,
        PaymentMethod: entity.method,
    });

    await PaymentOrder.save({
        transaction,
    });

    return {
        status: HttpStatusCode.OK,
        message: `${entity.order_id} Payment Authorized`,
    };
}

async function paymentCaptured(req, entity, PaymentOrder, transaction) {
   var PaymentOrderJSON = JSON.parse(JSON.stringify(PaymentOrder))

    if (PaymentOrderJSON.IsCaptured) {
        return {
            status: HttpStatusCode.OK,
            message: `${entity.order_id} Payment already captured.`,
        };
    }

    const dbReceiptResponse = await createReceipt(PaymentOrderJSON, transaction);

    if (dbReceiptResponse.status !== HttpStatusCode.OK) {
        return {
            status: dbReceiptResponse.OK,
            message: dbReceiptResponse.message,
        };
    }

    const dbReceipt = dbReceiptResponse.data;

    PaymentOrder.set({
        PaymentId: entity.id,
        Status: enums.FeesRazorpayStatus.Captured.value,
        IsCaptured: entity.captured,
        PaymentMethod: entity.method,
        Fees: Number(entity.fee) / 100,
        Tax: Number(entity.tax) / 100,
        ErrorCode: null,
        ErrorDescription: null,
        FeesReceiptId: dbReceipt.Id,
    });

    await PaymentOrder.save({ transaction });

    return {
        status: HttpStatusCode.OK,
        message: `${entity.order_id} Payment Captured`,
    };
}

async function createReceipt(PaymentOrder, transaction) {
    const currentDate = await common.getDate();

    const studentFee = await db.FeesStudentMapping.findOne({
        where: {
            Id: PaymentOrder.FeesStudentMappingId,
        },
        include: [
            {
                model: db.StudentAcademicYearMapping,
                as: 'StudentAcademicYearMapping',
            },
            {
                model: db.Fees,
                attributes: ['Id', 'Title', 'HasMultiple'],
            },
        ],
        transaction,
    });

    if (!studentFee) {
        return {
            status: HttpStatusCode.NOT_FOUND,
            message: 'Student Fees not found.',
        };
    }

    studentFee.set({
        AmountPaid: PaymentOrder.Amount - studentFee.LateFeesCharge,
        Status: enums.FeesPaymentStatus.Paid.value,
        CollectionDate: currentDate,
    });

    await studentFee.save({ transaction });

    const studentFeeWithoutStudent = JSON.parse(JSON.stringify(studentFee));
    delete studentFeeWithoutStudent.StudentAcademicYearMapping;

    // Default Receipt Number
    let NewReceiptNumber = 1;

    // Find Last Receipt Number
    let dbFeesReceipt = await db.FeesReceipt.findOne({
        where: {
            BranchId: studentFee.BranchId,
        },

        order: [['ReceiptNumber', 'DESC']],
        raw: true,
        nest: true,
    });

    if (dbFeesReceipt?.ReceiptNumber) {
        NewReceiptNumber = Number(dbFeesReceipt?.ReceiptNumber) + 1;
    } else {
        let dbFeesConfig = await db.FeesConfig.findOne({
            where: {
                BranchId: studentFee.BranchId,
                IsDeleted: false,
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
            nest: true,
        });
        if (dbFeesConfig?.ReceiptNumber) NewReceiptNumber = Number(dbFeesConfig?.ReceiptNumber);
    }
    //Push FeesPartiulare data into FeesData when Multiple Particulars come
        const FeesData = [studentFeeWithoutStudent];
 
        if (studentFeeWithoutStudent?.Fee?.HasMultiple === true) {
        const dbFeesParticularList = await db.FeesParticular.findAll({
            where: { FeesId: studentFeeWithoutStudent.FeesId },
            raw: true,
            transaction,
        });
        if (dbFeesParticularList?.length > 0) {
            studentFeeWithoutStudent.FeesParticulars = dbFeesParticularList.map(fp => ({
                Id: fp.Id,
                Title: fp.Title,
                Amount: fp.Amount,
            }));
        }
    }

    // Create Fees Receipt
    let dbReceipt = await db.FeesReceipt.create(
        {
            StudentAcademicYearMappingId: studentFee.StudentAcademicYearMappingId,
            FeesData: JSON.stringify(FeesData),
            TransactionDate: null,
            TotalAmount: PaymentOrder.Amount - studentFee.LateFeesCharge,
            DiscountAmount: studentFee.DiscountAmount,
            PayableAmount: PaymentOrder.Amount,
            AmountPaid: PaymentOrder.Amount,
            Note: studentFee.Note,
            BranchId: Number(studentFee.BranchId),
            AcademicYearId: Number(studentFee.StudentAcademicYearMapping.AcademicYearId),
            DiscountId: null,
            CreatedBy: null,
            CreatedOn: currentDate,
            ReceiptDate: currentDate,
            ReceiptNumber: NewReceiptNumber ? NewReceiptNumber : null,
            LateFeesCharge: studentFee?.LateFeesCharge ? studentFee?.LateFeesCharge : 0,
        },
        {
            transaction,
        }
    );

    // Create Fees Payment Method
    await db.FeesPaymentMethod.create(
        {
            AmountPaid: PaymentOrder.Amount,
            PaymentMethod: enums.FeesPaymentMethod.Razorpay.value,
            TransactionDate: currentDate,
            FeesReceiptId: dbReceipt.Id,
        },
        {
            transaction,
        }
    );

    return { status: HttpStatusCode.OK, data: dbReceipt };
}

async function paymentFailed(req, entity, PaymentOrder, transaction) {
    if (PaymentOrder.IsCaptured) {
        return {
            status: HttpStatusCode.OK,
            message: `${entity.order_id} Payment already captured.`,
        };
    }

    PaymentOrder.set({
        Status: enums.FeesRazorpayStatus.Failed.value,
        PaymentMethod: entity.method,
        ErrorCode: entity.error_code,
        ErrorDescription: entity.error_description,
    });

    await PaymentOrder.save({
        transaction,
    });

    return {
        status: HttpStatusCode.OK,
        message: `${entity.order_id} Payment Failed`,
    };
}

module.exports = {
    paymentAuthorized,
    findOrder,
    paymentCaptured,
    paymentFailed,
};
