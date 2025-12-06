const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const common = require('../../utilities/common-function');
const { Sequelize } = require('sequelize');
const moment = require('moment');
const notifications = require('../../constants/notifications');

const feesReminderEvent = async (event) => {
    // const transaction = await db.sequelize.transaction();
    try {
        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: event.data.id,
                BranchId: event.data.BranchId,
                IsDeleted: false,
            },
            // transaction,
            raw: true,
        });

        // If Academic Year does not exist mark the event as complete.
        if (!dbAcademicYear) {
            return {
                status: HttpStatusCode.OK,
            };
        }

        await FeesReminderNotification(event.data, dbAcademicYear);

        return {
            status: HttpStatusCode.OK,
        };
    } catch (err) {
        return {
            status: HttpStatusCode.INTERNAL_SERVER_ERROR,
            message: err?.message,
        };
    }
};

async function FeesReminderNotification(data, dbAcademicYear) {
    const currentDate = moment(new Date()).format('YYYY-MM-DD');
    const endDate = moment().add(5, 'days').format('YYYY-MM-DD'); // Get date 5 days ahead
    
    var dbFeesStudentMapping = await db.FeesStudentMapping.findAll({
        where: {
            IsDeleted: false,
            BranchId: data.BranchId,
            Status: enums.FeesPaymentStatus.Pending.value,
            DueDate: {
                [Sequelize.Op.between]: [currentDate, endDate],
            },
        },
        include: [
            {
                model: db.StudentAcademicYearMapping,
                as: 'StudentAcademicYearMapping',
                attributes: [],
                where: {
                    AcademicYearId: dbAcademicYear.Id,
                    IsDeleted: false,
                },
            },
        ],
        attributes: ['Id', 'DueDate', 'FeesId', 'StudentAcademicYearMappingId', 'PayableAmount'],
        group: ['FeesStudentMapping.Id', 'FeesId', 'StudentAcademicYearMappingId', 'DueDate', 'PayableAmount'],
    });
    dbFeesStudentMapping = JSON.parse(JSON.stringify(dbFeesStudentMapping));

    var req = {
        token: {
            BranchId: data.BranchId,
            AcademicYearId: dbAcademicYear.Id,
            InstituteId: data.InstituteId,
        },
    };

    if (dbFeesStudentMapping.length > 0) {
        for (const dbFees of dbFeesStudentMapping) {
            let notificationData = {
                Title: notifications.FeesReminder.Title,
                Description: common.replaceString(notifications.FeesReminder.Body, {
                    '{{DueDate}}': dbFees.DueDate,
                    '{{Amount}}': dbFees.PayableAmount,
                }),
                Module: notifications.FeesReminder.Module,
                EntityId: dbFees.Id,
            };

            // Sending notification per student
            common.createNotification(
                req,
                notificationData,
                [],
                notifications.FeesReminder.Value,
                notifications.FeesReminder.UserRoles,
                [],
                [],
                [],
                [],
                [],
                [],
                [dbFees.StudentAcademicYearMappingId] // Send notification to this student only
            );
        }
    }
}

module.exports = {
    feesReminderEvent,
};
