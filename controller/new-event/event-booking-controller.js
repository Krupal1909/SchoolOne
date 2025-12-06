const db = require('../../models/index.js');
const enums = require('../../enum.js');
var moment = require('moment');

async function generatePassNumbers(count) {
    const latestPass = await db.NewPassBooking.findOne({
        order: [['PassNumber', 'DESC']],
    });

    let startNumber = 1;
    if (latestPass && latestPass.PassNumber) {
        startNumber = parseInt(latestPass.PassNumber.replace('TKT', '')) + 1;
    }

    const passNumbers = [];
    for (let i = 0; i < count; i++) {
        const passNumber = 'TKT' + String(startNumber + i).padStart(6, '0');
        passNumbers.push(passNumber);
    }
    return passNumbers;
}

exports.BookingConfirmAndPassGenerate = async function (paymentOrderData, transaction) {
    const dbNewEventUserBooking = await db.NewEventUserBooking.findOne({
        where: {
            IsDeleted: false,
            RazorPayPaymentId: paymentOrderData.Id,
        },
        include: [
            {
                model: db.NewEvent,
                as: 'NewEvent',
            },
            {
                model: db.NewEventDays,
                as: 'NewEventDay',
            },
        ],
        transaction,
    });

    dbNewEventUserBooking.set({
        BookingStatus: enums.EventBookingStatus.Paid.value,
    });
    await dbNewEventUserBooking.save({ transaction });

    // var dbNewEventUserBookingData = await db.NewEventUserBooking.findOne({
    //     where: {
    //         IsDeleted: false,
    //         RazorPayPaymentId: paymentOrderData.Id,
    //     },
    //     include: [
    //         {
    //             model: db.NewEvent,
    //             as: 'NewEvent',
    //         },
    //         {
    //             model: db.NewEventDays,
    //             as: 'NewEventDay',
    //         },
    //     ],
    //     transaction,
    // });

    var dbNewEventUserBookingData = JSON.parse(JSON.stringify(dbNewEventUserBooking));

    var objToManage = {
        Title: dbNewEventUserBookingData.NewEvent.Title,
        Type: enums.IncomeExpenseCategoryType.EventBooking.value,
        Amount: dbNewEventUserBookingData.AmountPayable,
        Date: dbNewEventUserBookingData.CreatedOn,
        BillType: dbNewEventUserBookingData.NewEvent.BillType,
        TaxAmountType: dbNewEventUserBookingData.NewEvent.TaxAmountType,
        GstTypeId: dbNewEventUserBookingData.NewEvent.GstTypeId,
        TaxValueId: dbNewEventUserBookingData.NewEvent.TaxValueId,
        BalanceSheetId: dbNewEventUserBookingData.NewEventDay.BalanceSheetId,
        BranchId: dbNewEventUserBookingData.BranchId,
        FinalAmount: dbNewEventUserBookingData.AmountPayable,
    };

    // if (dbNewEventUserBookingData?.NewEvent?.BillType === 2) {
    //     if (dbNewEventUserBookingData?.NewEvent?.TaxAmountType === 2) {
    //         let taxPercentage = 0;
    //         if (dbNewEventUserBookingData?.NewEvent?.TaxValueId === 1) {
    //             taxPercentage = 5;
    //         } else if (dbNewEventUserBookingData?.NewEvent?.TaxValueId === 2) {
    //             taxPercentage = 12;
    //         } else if (dbNewEventUserBookingData?.NewEvent?.TaxValueId === 3) {
    //             taxPercentage = 18;
    //         }
    //         objToManage.FinalAmount =
    //             dbNewEventUserBookingData?.AmountPayable + dbNewEventUserBookingData?.AmountPayable * (taxPercentage / 100);
    //     } else if (dbNewEventUserBookingData?.NewEvent?.TaxAmountType === 1) {
    //         objToManage.FinalAmount = dbNewEventUserBookingData?.AmountPayable;
    //     }
    // } else if (
    //     dbNewEventUserBookingData?.NewEvent?.BillType === 1 ||
    //     dbNewEventUserBookingData?.NewEvent?.BillType === undefined ||
    //     dbNewEventUserBookingData?.NewEvent?.BillType === null
    // ) {
    //     objToManage.FinalAmount = dbNewEventUserBookingData?.AmountPayable;
    // }

    objToManage.IsDeleted = false;
    objToManage.UserId = Number(dbNewEventUserBooking.UserId);
    objToManage.CreatedOn = moment().format();

    await db.BalanceSheetTransaction.create(objToManage, { transaction });

    const entries = [];
    const passTypes = [
        { type: 'AdultCount', passType: 1 },
        { type: 'ChildCount', passType: 2 },
        { type: 'GuestCount', passType: 3 },
    ];

    const totalPassCount = passTypes.reduce((sum, { type }) => sum + (dbNewEventUserBooking[type] || 0), 0);

    const allPassNumbers = await generatePassNumbers(totalPassCount);
    let passNumberIndex = 0;

    for (const { type, passType } of passTypes) {
        const count = dbNewEventUserBooking[type];
        if (count > 0) {
            for (let i = 0; i < count; i++) {
                entries.push({
                    NewEventUserBookingId: dbNewEventUserBookingData.Id,
                    PassNumber: allPassNumbers[passNumberIndex++],
                    PassType: passType,
                    CreatedOn: moment().format(),
                    UserId: Number(dbNewEventUserBooking.UserId),
                });
            }
        }
    }

    if (entries.length > 0) {
        await db.NewPassBooking.bulkCreate(entries, { transaction });
    }

    return dbNewEventUserBookingData;
};
