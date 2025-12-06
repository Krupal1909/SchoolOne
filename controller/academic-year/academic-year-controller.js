const HttpStatusCode = require('http-status-codes');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const { scheduleEvent, existEventInDB } = require('../../scheduler/index.js');
const moment = require('moment-timezone');
const AuditModules = require('../../constants/AuditModules.js');

const academicYearModel = {
    Title: 'required',
};

// create, update and delete - AcademicYear
exports.ManageAcademicYear = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, academicYearModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_AcademicYear, ['Title']);
        if (isDuplicate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }

        // create object from request data
        let objToManage = new Object({
            Title: req.body.Title,
            Code: req.body.Code,
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            BranchId: Number(req.token.BranchId),
            IsDefault: req.body.IsDefault ?? false,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // delete validation if default
            if (objToManage.IsDeleted && objToManage.IsDefault) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    data: constants.ERR_CANNOT_DELETE_DEFAULT,
                });
            }

            await db.AcademicYear.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.ACADEMIC_YEAR_DELETED : constants.ACADEMIC_YEAR_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let lastAcademicYear = await db.AcademicYear.findOne({
                where: {
                    IsDeleted: false,
                    BranchId: Number(req.token.BranchId),
                },
                attributes: ['Id', 'Priority'],
                raw: true,
                order: [['Id', 'DESC']],
            });
            objToManage.Priority = lastAcademicYear && lastAcademicYear?.Priority ? lastAcademicYear?.Priority + 1 : 1;
            let createdAcademicYear = await db.AcademicYear.create(objToManage, { transaction });
            req.body.Id = createdAcademicYear.Id;

            // update setup assistant data
            if (req.body.IsUpdateSetupAssistant)
                await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Academic Years', transaction);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.ACADEMIC_YEAR_CREATED;
        }

        const schedulerExist = await existEventInDB(req.body.Id, 'SchoolMealEvent');
        if (!schedulerExist) {
            //** creating scheduler for calculating school meal count at 6:00 PM Vietnam.(GMT+7:00)
            const eventData = {
                name: 'SchoolMealEvent',
                data: { id: req.body.Id, BranchId: req.token.BranchId },
                startTime: getUtcTimeForVietnamEvening(),
                isRecurring: true,
                duration: 1,
            };

            const cronResponse = await scheduleEvent(eventData);

            if (cronResponse.status != HttpStatusCode.OK) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.BAD_REQUEST).json({ data: cronResponse.message, status: cronResponse.status });
            }
        }


        const FeesReminderSchedulerExist = await existEventInDB(req.body.Id, 'FeesReminderEvent');
        if (!FeesReminderSchedulerExist) {
            //** creating Fees Reminder scheduler for fees reminder Notification at 10 morning
            const eventData = {
                name: 'FeesReminderEvent',
                data: { id: req.body.Id, BranchId: req.token.BranchId, InstituteId: req.token.InstituteId },
                startTime: getUtcTimeForIndiaMorning(),
                isRecurring: true,
                duration: 1,
            };

            const cronResponseFeesReminder = await scheduleEvent(eventData);

            if (cronResponseFeesReminder.status != HttpStatusCode.OK) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.BAD_REQUEST).json({ data: cronResponseFeesReminder.message, status: cronResponseFeesReminder.status });
            }
        }


        // update other default years
        if (objToManage.IsDefault)
            await db.AcademicYear.update(
                { IsDefault: false },
                {
                    where: {
                        Id: { $ne: req.body.Id },
                        IsDeleted: false,
                        BranchId: Number(req.token.BranchId),
                    },
                    transaction,
                }
            );

        auditLog.addAuditLogs(
            AuditModules.AcademicYear,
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
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// function to get Vietnam 6:00 PM for current date in UTC;
function getUtcTimeForVietnamEvening() {
    // Define the target time in Vietnam timezone
    // const vietnamTime = moment.tz("18:00", "HH:mm", "Asia/Ho_Chi_Minh");

    // Get the current date
    const currentDate = moment.tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD');

    // Combine the current date with the target time
    const vietnamDateTime = moment.tz(`${currentDate} 18:00`, 'YYYY-MM-DD HH:mm', 'Asia/Ho_Chi_Minh');

    // Convert the Vietnam time to UTC
    const utcDateTime = vietnamDateTime.utc();

    return utcDateTime.format();
}

function getUtcTimeForIndiaMorning() {
    // Get the current date in India timezone
    const currentDate = moment.tz('Asia/Kolkata').format('YYYY-MM-DD');

    // Combine the current date with the target time of 10:00 AM
    const indiaDateTime = moment.tz(`${currentDate} 10:00`, 'YYYY-MM-DD HH:mm', 'Asia/Kolkata');

    // Convert the India time to UTC
    const utcDateTime = indiaDateTime.utc();

    return utcDateTime.format();
}


// get all AcademicYear for listing
exports.GetAllAcademicYear = async function (req, res) {
    try {
        let responseData = await db.AcademicYear.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['Priority', 'ASC']],
        });

        auditLog.addAuditLogs(
            AuditModules.AcademicYear,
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

// get all AcademicYear for dropdown
exports.GetAllAcademicYearName = async function (req, res) {
    try {        
        var whereCondition = {};
        if (req.token.UserRoleId == enums.UserRole.Student.value && req.query.onlyMy == 1) {
            const dbStudentYears = await db.StudentAcademicYearMapping.findAll({
                where: {
                    IsActive: true,
                    IsDeleted: false,
                    StudentId: req.token.StudentId,
                },
                raw: true,
            });
            if (dbStudentYears && dbStudentYears.length > 0) {
                whereCondition = {
                    Id: { $in: dbStudentYears.map((i) => i.AcademicYearId) },
                };
            }
        }

        let responseData = await db.AcademicYear.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                ...whereCondition,
            },
            order: [['Priority', 'ASC']],
        });

        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get AcademicYear by Id for edit
exports.GetAcademicYearById = async function (req, res) {
    try {
        let responseData = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.AcademicYear,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.setPriorityAcademicYear = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        // return await db.sequelize.transaction(async (transaction) => {

        let tempCount = await db.AcademicYear.count({
            where: {
                Id: req.body.dataToUpdate,
                IsDeleted: false,
            },
            transaction: transaction,
        });

        if (tempCount != req.body.dataToUpdate.length) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.CONFLICT).json({ message: 'Improper data present.' });
        }

        let priorityData = req.body.dataToUpdate.map((m1, index) => {
            return {
                Id: m1,
                Priority: index + 1,
            };
        });
        await common.myBulkUpdate(priorityData, db.AcademicYear, 'Id', transaction);
        await transaction.commit();
        res.json({
            status: HttpStatusCode.OK,
            data: 'Academic Year Priority updated successfully.',
        });
        // });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
