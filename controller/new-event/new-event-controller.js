const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const { createRazorpayOrder } = require('../webhooks/razorpay-controller.js');
const newEventModel = {
    Title: 'required',
    Days: 'required',
};
const config = require('../../config.json');
const AuditModules = require('../../constants/AuditModules.js');

const newEventUserBookingModel = {
    Amount: 'required',
    NewEventDaysId: 'required',
};

// Manage New Event
exports.ManageNewEvent = async function (req, res) {
    const transaction = await db.sequelize.transaction();

    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, newEventModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        if (!req.body.EventDays || !Array.isArray(req.body.EventDays) || req.body.EventDays.length === 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'EventDays is required.',
            });
        }

        const objToManage = {
            Title: req.body.Title,
            Description: req.body.Description,
            Days: req.body.Days,
            Status: enums.NewEventStatus.Active.value,
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            BillType: req.body.BillType ? req.body.BillType : null,
            TaxAmountType: req.body.TaxAmountType ? req.body.TaxAmountType : null,
            GstTypeId: req.body.GstTypeId ? req.body.GstTypeId : null,
            TaxValueId: req.body.TaxValueId ? req.body.TaxValueId : null,
            BranchId: Number(req.token.BranchId),
        };

        let auditAction = '';
        let newEventId;

        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted === true;

            await db.NewEvent.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                },
                transaction,
            });

            newEventId = req.body.Id;
            resMes = objToManage.IsDeleted ? con.NEW_EVENT_DELETED : con.NEW_EVENT_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;

            const existingEventDays = await db.NewEventDays.findAll({
                where: {
                    NewEventId: req.body.Id,
                },
                transaction,
            });

            const incomingEventDays = req.body.EventDays;

            for (const existingDay of existingEventDays) {
                let found = false;
                for (const incomingDay of incomingEventDays) {
                    if (incomingDay.Day === existingDay.Day) {
                        if (!incomingDay.Day) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'Day is required for each EventDay.',
                            });
                        }

                        if (!incomingDay.Name) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'Name is required for each EventDay.',
                            });
                        }

                        if (!incomingDay.Location) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'Location is required for each EventDay.',
                            });
                        }

                        if (!incomingDay.Adult) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'Adult is required for each EventDay.',
                            });
                        }

                        if (!incomingDay.Child) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'Child is required for each EventDay.',
                            });
                        }

                        if (!incomingDay.Guest) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'Guest is required for each EventDay.',
                            });
                        }

                        if (!incomingDay.EventType) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'EventType is required for each EventDay.',
                            });
                        }

                        if (incomingDay.EventType === 1) {
                            if (!incomingDay.AdultPrice) {
                                await common.rollbackTransaction(transaction);
                                return res.json({
                                    status: HttpStatusCode.BAD_REQUEST,
                                    data: 'AdultPrice is required.',
                                });
                            }

                            if (!incomingDay.ChildPrice) {
                                await common.rollbackTransaction(transaction);
                                return res.json({
                                    status: HttpStatusCode.BAD_REQUEST,
                                    data: 'ChildPrice is required.',
                                });
                            }

                            if (!incomingDay.GuestPrice) {
                                await common.rollbackTransaction(transaction);
                                return res.json({
                                    status: HttpStatusCode.BAD_REQUEST,
                                    data: 'GuestPrice is required.',
                                });
                            }

                            if (!incomingDay.BalanceSheetId) {
                                await common.rollbackTransaction(transaction);
                                return res.json({
                                    status: HttpStatusCode.BAD_REQUEST,
                                    data: 'BalanceSheetId is required.',
                                });
                            }
                        }

                        await db.NewEventDays.update(
                            {
                                Day: incomingDay.Day,
                                Date: incomingDay.Date ? incomingDay.Date : null,
                                StartTime: incomingDay.StartTime ? incomingDay.StartTime : null,
                                Name: incomingDay.Name ? incomingDay.Name : null,
                                Location: incomingDay.Location ? incomingDay.Location : null,
                                EventType: incomingDay.EventType,
                                Adult: incomingDay.Adult,
                                Child: incomingDay.Child,
                                Guest: incomingDay.Guest,
                                AdultPrice: incomingDay.AdultPrice,
                                ChildPrice: incomingDay.ChildPrice,
                                GuestPrice: incomingDay.GuestPrice,
                                BalanceSheetId: incomingDay.BalanceSheetId ? incomingDay.BalanceSheetId : null,
                                BranchId: Number(req.token.BranchId),
                            },
                            {
                                where: {
                                    Id: existingDay.Id,
                                },
                                transaction,
                            }
                        );
                        found = true;
                        break;
                    }
                }

                if (!found) {
                    await db.NewEventDays.destroy({
                        where: {
                            Id: existingDay.Id,
                        },
                        transaction,
                    });
                }
            }

            for (const incomingDay of incomingEventDays) {
                let found = false;
                for (const existingDay of existingEventDays) {
                    if (incomingDay.Day === existingDay.Day) {
                        found = true;
                        break;
                    }
                }

                if (!found) {
                    if (!incomingDay.Day) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Day is required for each EventDay.',
                        });
                    }

                    if (!incomingDay.Name) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Name is required for each EventDay.',
                        });
                    }

                    if (!incomingDay.Location) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Location is required for each EventDay.',
                        });
                    }

                    if (!incomingDay.Adult) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Adult is required for each EventDay.',
                        });
                    }

                    if (!incomingDay.Child) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Child is required for each EventDay.',
                        });
                    }

                    if (!incomingDay.Guest) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Guest is required for each EventDay.',
                        });
                    }

                    if (!incomingDay.EventType) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'EventType is required for each EventDay.',
                        });
                    }

                    if (incomingDay.EventType === 1) {
                        if (!incomingDay.AdultPrice) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'AdultPrice is required.',
                            });
                        }

                        if (!incomingDay.ChildPrice) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'ChildPrice is required.',
                            });
                        }

                        if (!incomingDay.GuestPrice) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'GuestPrice is required.',
                            });
                        }

                        if (!incomingDay.BalanceSheetId) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'BalanceSheetId is required.',
                            });
                        }
                    }

                    await db.NewEventDays.create(
                        {
                            NewEventId: newEventId,
                            Day: incomingDay.Day,
                            Date: incomingDay.Date ? incomingDay.Date : null,
                            StartTime: incomingDay.StartTime ? incomingDay.StartTime : null,
                            Name: incomingDay.Name ? incomingDay.Name : null,
                            Location: incomingDay.Location ? incomingDay.Location : null,
                            EventType: incomingDay.EventType,
                            Adult: incomingDay.Adult,
                            Child: incomingDay.Child,
                            Guest: incomingDay.Guest,
                            AdultPrice: incomingDay.AdultPrice,
                            ChildPrice: incomingDay.ChildPrice,
                            GuestPrice: incomingDay.GuestPrice,
                            BalanceSheetId: incomingDay.BalanceSheetId ? incomingDay.BalanceSheetId : null,
                            BranchId: Number(req.token.BranchId),
                        },
                        {
                            transaction,
                        }
                    );
                }
            }
        } else {
            resMes = con.NEW_EVENT_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            if (req.body.EventDays && Array.isArray(req.body.EventDays)) {
                for (const day of req.body.EventDays) {
                    if (day.EventType === 1 && !req.body.BillType) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'BillType is required.',
                        });
                    }

                    if (req.body.BillType === 2) {
                        if (!req.body.TaxAmountType) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'TaxAmountType is required.',
                            });
                        }

                        if (!req.body.GstTypeId) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'GstTypeId is required.',
                            });
                        }

                        if (!req.body.TaxValueId) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'TaxValueId is required.',
                            });
                        }
                    }
                }
            }

            const newEvent = await db.NewEvent.create(objToManage, { transaction });
            newEventId = newEvent.Id;
            auditAction = enums.AuditAction.Created.key;

            if (req.body.EventDays && Array.isArray(req.body.EventDays)) {
                const eventDaysData = req.body.EventDays.map((day) => ({
                    NewEventId: newEventId,
                    Day: day.Day,
                    Date: day.Date ? day.Date : null,
                    StartTime: day.StartTime ? day.StartTime : null,
                    Name: day.Name ? day.Name : null,
                    Location: day.Location ? day.Location : null,
                    EventType: day.EventType,
                    Adult: day.Adult,
                    Child: day.Child,
                    Guest: day.Guest,
                    AdultPrice: day.AdultPrice,
                    ChildPrice: day.ChildPrice,
                    GuestPrice: day.GuestPrice,
                    BalanceSheetId: day.BalanceSheetId ? day.BalanceSheetId : null,
                    BranchId: Number(req.token.BranchId),
                    CreatedOn: moment().format(),
                }));

                for (const dayData of eventDaysData) {
                    if (!dayData.Day) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Day is required for each EventDay.',
                        });
                    }

                    if (!dayData.Name) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Name is required for each EventDay.',
                        });
                    }

                    if (!dayData.Location) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Location is required for each EventDay.',
                        });
                    }

                    if (!dayData.Adult) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Adult is required for each EventDay.',
                        });
                    }

                    if (!dayData.Child) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Child is required for each EventDay.',
                        });
                    }

                    if (!dayData.Guest) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'Guest is required for each EventDay.',
                        });
                    }

                    if (!dayData.EventType) {
                        await common.rollbackTransaction(transaction);
                        return res.json({
                            status: HttpStatusCode.BAD_REQUEST,
                            data: 'EventType is required for each EventDay.',
                        });
                    }

                    if (dayData.EventType === 1) {
                        if (!dayData.AdultPrice) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'AdultPrice is required.',
                            });
                        }

                        if (!dayData.ChildPrice) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'ChildPrice is required.',
                            });
                        }

                        if (!dayData.GuestPrice) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'GuestPrice is required.',
                            });
                        }

                        if (!dayData.BalanceSheetId) {
                            await common.rollbackTransaction(transaction);
                            return res.json({
                                status: HttpStatusCode.BAD_REQUEST,
                                data: 'BalanceSheetId is required.',
                            });
                        }
                    }
                }

                await db.NewEventDays.bulkCreate(eventDaysData, { transaction });
            }
        }

        const eventDays = await db.NewEventDays.findAll({
            where: {
                NewEventId: newEventId,
            },
            attributes: [
                [Sequelize.fn('MIN', Sequelize.col('Date')), 'minDate'],
                [Sequelize.fn('MAX', Sequelize.col('Date')), 'maxDate'],
            ],
            transaction,
        });

        const minDate = eventDays[0].dataValues.minDate;
        const maxDate = eventDays[0].dataValues.maxDate;

        await db.NewEvent.update(
            {
                StartDate: minDate,
                EndDate: maxDate,
            },
            {
                where: {
                    Id: newEventId,
                },
                transaction,
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Event,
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

//Get all Idea Category
exports.GetAllNewEvent = async function (req, res) {
    try {
        let responseData = await db.NewEvent.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: [
                'Id',
                'Title',
                'Description',
                'Days',
                'Status',
                'BillType',
                'TaxAmountType',
                'GstTypeId',
                'TaxValueId',
                'Attachment',
                'StartDate',
                'EndDate',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [
                    Sequelize.fn('concat', Sequelize.col('UpdatedByData.FirstName'), ' ', Sequelize.col('UpdatedByData.LastName')),
                    'UpdatedByName',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'UpdatedByData',
                    attributes: [],
                },
                {
                    model: db.NewEventDays,
                    as: 'NewEventDays',
                    attributes: [
                        'Id',
                        'Day',
                        'Date',
                        'StartTime',
                        'Name',
                        'Location',
                        'EventType',
                        'Adult',
                        'Child',
                        'Guest',
                        'AdultPrice',
                        'ChildPrice',
                        'GuestPrice',
                        'BalanceSheetId',
                    ],
                    include: [
                        {
                            model: db.BalanceSheet,
                            as: 'BalanceSheet',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        responseData.count = responseData.rows.length;

        responseData.rows.forEach((data) => {
            data.Attachment = JSON.parse(data.Attachment);
        });

        auditLog.addAuditLogs(
            AuditModules.Event,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get NewEvent By Id
exports.GetNewEventById = async function (req, res) {
    try {
        const event = await db.NewEvent.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'Title',
                'Description',
                'Days',
                'Status',
                'BillType',
                'TaxAmountType',
                'Attachment',
                'GstTypeId',
                'TaxValueId',
                'StartDate',
                'EndDate',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [
                    Sequelize.fn('concat', Sequelize.col('UpdatedByData.FirstName'), ' ', Sequelize.col('UpdatedByData.LastName')),
                    'UpdatedByName',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'UpdatedByData',
                    attributes: [],
                },
                {
                    model: db.NewEventDays,
                    as: 'NewEventDays',
                    attributes: [
                        'Id',
                        'Day',
                        'Date',
                        'StartTime',
                        'Name',
                        'Location',
                        'EventType',
                        'Adult',
                        'Child',
                        'Guest',
                        'AdultPrice',
                        'ChildPrice',
                        'GuestPrice',
                        'BalanceSheetId',
                        'CreatedOn',
                    ],
                    include: [
                        {
                            model: db.NewEventUserBooking,
                            as: 'NewEventUserBookings',
                            attributes: [
                                'Id',
                                'UserId',
                                'AdultCount',
                                'ChildCount',
                                'GuestCount',
                                'Notes',
                                'NewEventDaysId',
                                'AmountPayable',
                                'BaseAmount',
                                'AmountPayableWithFees',
                                'BookingStatus',
                                'RazorPayPaymentId',
                                'PaymentType',
                                'ReferenceNumber',
                                'BankName',
                                'BranchId',
                                'IsDeleted',
                                'CreatedBy',
                                'CreatedOn',
                                'UpdatedBy',
                                'UpdatedOn',
                                'NewEventId',
                                [
                                    Sequelize.fn(
                                        'concat',
                                        Sequelize.col('CreatedByData.FirstName'),
                                        ' ',
                                        Sequelize.col('CreatedByData.LastName')
                                    ),
                                    'CreatedByName',
                                ],
                            ],
                            include: [
                                {
                                    model: db.User,
                                    as: 'CreatedByData',
                                    attributes: [],
                                },
                            ],
                        },
                        {
                            model: db.BalanceSheet,
                            as: 'BalanceSheet',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
            ],
            order: [[{ model: db.NewEventDays, as: 'NewEventDays' }, 'Day', 'ASC']],
        });

        if (event) {
            event.Attachment = JSON.parse(event.Attachment);

            const newEventDays = event.NewEventDays.map((day) => {
                const bookings = day.NewEventUserBookings.filter((booking) => booking.BookingStatus !== 2);
                const totalAdultCount = bookings.reduce((acc, booking) => acc + (booking.AdultCount || 0), 0);
                const totalChildCount = bookings.reduce((acc, booking) => acc + (booking.ChildCount || 0), 0);
                const totalGuestCount = bookings.reduce((acc, booking) => acc + (booking.GuestCount || 0), 0);

                return {
                    ...day.toJSON(),
                    NewEventUserBookings: bookings,
                    TotalAdultCount: totalAdultCount,
                    TotalChildCount: totalChildCount,
                    TotalGuestCount: totalGuestCount,
                    TotalCount: totalAdultCount + totalChildCount + totalGuestCount,
                };
            });

            const allDaysCancelled = newEventDays.every((day) => day.NewEventUserBookings.length === 0);
            const responseData = {
                ...event.toJSON(),
                NewEventDays: newEventDays,
                IsCancelled: allDaysCancelled ? true : false,
            };

            auditLog.addAuditLogs(
                AuditModules.Event,
                enums.AuditAction.Viewed.key,
                req.token.UserId,
                req.token.BranchId,
                req.token.FirstName + ' ' + req.token.LastName,
                responseData,
                responseData.Title,
                false
            );

            return res.status(HttpStatusCode.OK).json({
                data: responseData,
                status: HttpStatusCode.OK,
            });
        } else {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                message: 'Event not found',
                status: HttpStatusCode.NOT_FOUND,
            });
        }
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all NewEventDays
exports.GetNewEventByEventDaysId = async function (req, res) {
    try {
        const responseData = await db.NewEvent.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: [],
            include: [
                {
                    model: db.NewEventDays,
                    as: 'NewEventDays',
                    attributes: ['Id', 'Name'],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Event,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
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

//Get Event booking Invoice Print By Id
exports.GetNewEventBookingInvoiceById = async function (req, res) {
    try {
        var responseData = await db.NewEventUserBooking.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'UserId',
                'AdultCount',
                'ChildCount',
                'GuestCount',
                'Notes',
                'NewEventDaysId',
                'AmountPayable',
                'BaseAmount',
                'AmountPayableWithFees',
                'BookingStatus',
                'RazorPayPaymentId',
                'PaymentType',
                'ReferenceNumber',
                'BankName',
                'BranchId',
                'IsDeleted',
                'CreatedBy',
                'CreatedOn',
                'UpdatedBy',
                'UpdatedOn',
                'NewEventId',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.RazorPayPayment,
                    as: 'RazorPayPayment',
                    // attributes: [],
                },
                {
                    model: db.NewEvent,
                    as: 'NewEvent',
                    // attributes: [],
                },
            ],
        });

        responseData = JSON.parse(JSON.stringify(responseData));

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'InstituteAddress'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'InstituteContactNumber'],
                    [Sequelize.literal('UserProfileIdData.Email'), 'InstituteEmail'],
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
            ],
            raw: true,
        });

        responseData.InstituteName = dbInstitute.Name;
        responseData.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
        responseData.InstituteEmail = dbInstitute.InstituteEmail ?? 'N/A';
        responseData.InstituteMobile = dbInstitute.InstituteContactNumber ?? 'N/A';
        responseData.InstituteAddress = dbInstitute.InstituteAddress ? dbInstitute.InstituteAddress : 'N/A';
        responseData.PspCode = dbInstitute.PspCode ?? '-';
        responseData.UdiseCode = dbInstitute.UdiseCode ?? '-';

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Manage NewEventUserBooking
exports.ManageNewEventUserBooking = async function (req, res) {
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
        var dbNewEventDays = await db.NewEventDays.findOne({
            where: {
                Id: req.body.NewEventDaysId,
                NewEventId: req.body.NewEventId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.NewEventUserBooking,
                    as: 'NewEventUserBookings',
                    where: { IsDeleted: false },
                    required: false,
                },
            ],
        });

        dbNewEventDays = JSON.parse(JSON.stringify(dbNewEventDays));
        const newEventDays = dbNewEventDays.NewEventUserBookings.reduce(
            (acc, booking) => {
                if (booking.BookingStatus == 1) {
                    acc.totalAdultCount += booking.AdultCount || 0;
                    acc.totalChildCount += booking.ChildCount || 0;
                    acc.totalGuestCount += booking.GuestCount || 0;
                }
                return acc;
            },
            { totalAdultCount: 0, totalChildCount: 0, totalGuestCount: 0 }
        );

        const existingCounts = {
            totalAdultCount: newEventDays.totalAdultCount,
            totalChildCount: newEventDays.totalChildCount,
            totalGuestCount: newEventDays.totalGuestCount,
        };

        // New booking counts from the request
        const newBookingCounts = {
            AdultCount: req.body.AdultCount || 0,
            ChildCount: req.body.ChildCount || 0,
            GuestCount: req.body.GuestCount || 0,
        };

        // Add new booking counts to existing counts to check against any limits
        const updatedCounts = {
            totalAdultCount: existingCounts.totalAdultCount + newBookingCounts.AdultCount,
            totalChildCount: existingCounts.totalChildCount + newBookingCounts.ChildCount,
            totalGuestCount: existingCounts.totalGuestCount + newBookingCounts.GuestCount,
        };

        if (
            updatedCounts.totalAdultCount > dbNewEventDays.Adult ||
            updatedCounts.totalChildCount > dbNewEventDays.Child ||
            updatedCounts.totalGuestCount > dbNewEventDays.Guest
        ) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Not Available Booking.',
            });
        }

        const { Order, dbRazorPayPayment, ...restRazorpay } = await createRazorpayOrder(
            req,
            req.body.Amount,
            enums.RazorpayOrderType.EventBooking,
            { RazorPayCredentialType: enums.RazorPayCredentialType.Institute },
            transaction
        );

        if (restRazorpay.status != HttpStatusCode.OK) {
            await common.rollbackTransaction(transaction);
            return res.status(restRazorpay.status).json({
                status: restRazorpay.status,
                data: restRazorpay.message,
            });
        }

        // Calculate 3% charges
        const baseAmount = Number(req.body.Amount);
        const amountPayableWithFees = (baseAmount * 3) / 100;
        const amountPayable = baseAmount + amountPayableWithFees;

        let objToManage = new Object({
            UserId: req.token.UserId,
            AdultCount: req.body.AdultCount,
            ChildCount: req.body.ChildCount,
            GuestCount: req.body.GuestCount,
            Notes: req.body.NewEventDaysId,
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
        await db.NewEventUserBooking.create(objToManage, { transaction });
        await transaction.commit();

        return res.json({ status: HttpStatusCode.OK, data: Order });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

exports.GetNewEventMyBooking = async function (req, res) {
    try {
        var dbMyBookingEvent = await db.NewEventUserBooking.findAll({
            where: {
                IsDeleted: false,
                UserId: req.token.UserId,
                BookingStatus: enums.EventBookingStatus.Paid.value,
            },
            include: [
                {
                    model: db.NewEventDays,
                    include: [
                        {
                            model: db.NewEvent,
                            as: 'NewEvent',
                        },
                    ],
                },
            ],
        });

        dbMyBookingEvent = JSON.parse(JSON.stringify(dbMyBookingEvent));
        dbMyBookingEvent.forEach((bookingEvent) => {
            if (bookingEvent.NewEventDay && bookingEvent.NewEventDay.NewEvent && bookingEvent.NewEventDay.NewEvent.Attachment) {
                bookingEvent.NewEventDay.NewEvent.Attachment = JSON.parse(bookingEvent.NewEventDay.NewEvent.Attachment);
            }
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: dbMyBookingEvent,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all pass
exports.GetPassesByNewEventUserBookingId = async function (req, res) {
    try {
        const responseData = await db.NewEventUserBooking.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: [],
            include: [
                {
                    model: db.NewPassBooking,
                    as: 'NewPassBookings',
                    order: [['PassNumber', 'ASC']],
                },
                {
                    model: db.NewEventDays,
                    as: 'NewEventDay',
                    attributes: ['Name'],
                },
                {
                    model: db.NewEvent,
                    as: 'NewEvent',
                    attributes: ['Title'],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Event,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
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

exports.CancelEventDays = async function (req, res) {
    const transaction = await db.sequelize.transaction();

    try {
        const event = await db.NewEvent.findOne({
            where: {
                Id: Number(req.body.Id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.NewEventDays,
                    as: 'NewEventDays',
                    include: [
                        {
                            model: db.NewEventUserBooking,
                            as: 'NewEventUserBookings',
                        },
                    ],
                },
            ],
            transaction,
        });

        if (!event) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Event not found.',
            });
        }

        const anyDayHasBookings = event.NewEventDays.some((day) => day.NewEventUserBookings.length > 0);

        if (anyDayHasBookings) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Cannot delete event days with existing bookings.',
            });
        }

        const eventDayToDelete = event.NewEventDays.find((day) => day.Id === Number(req.body.EventDaysId));
        if (!eventDayToDelete) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Event day not found.',
            });
        }

        if (event.NewEventDays.length === 1) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Cannot delete the only day of the event.',
            });
        }

        await db.NewEventDays.destroy({
            where: {
                Id: Number(req.body.EventDaysId),
            },
            transaction,
        });

        const remainingDays = await db.NewEventDays.findAll({
            where: {
                NewEventId: Number(req.body.Id),
                Id: {
                    $ne: Number(req.body.EventDaysId),
                },
            },
            order: [['Day', 'ASC']],
            transaction,
        });

        for (let i = 0; i < remainingDays.length; i++) {
            const day = remainingDays[i];
            await db.NewEventDays.update(
                { Day: i + 1 },
                {
                    where: {
                        Id: day.Id,
                    },
                    transaction,
                }
            );
        }

        await db.NewEvent.update(
            { Days: remainingDays.length },
            {
                where: {
                    Id: Number(req.body.Id),
                },
                transaction,
            }
        );

        const eventDays = await db.NewEventDays.findAll({
            where: {
                NewEventId: Number(req.body.Id),
            },
            attributes: [
                [Sequelize.fn('MIN', Sequelize.col('Date')), 'minDate'],
                [Sequelize.fn('MAX', Sequelize.col('Date')), 'maxDate'],
            ],
            transaction,
        });

        const minDate = eventDays[0].dataValues.minDate;
        const maxDate = eventDays[0].dataValues.maxDate;

        await db.NewEvent.update(
            {
                StartDate: minDate,
                EndDate: maxDate,
            },
            {
                where: {
                    Id: Number(req.body.Id),
                },
                transaction,
            }
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: 'Event day deleted successfully.',
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
