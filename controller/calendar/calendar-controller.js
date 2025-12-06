var HttpStatusCode = require('http-status-codes');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
var moment = require('moment');
const validator = require('../../utilities/validate-data');
var constants = require('../../constant');

const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const db = require('../../models');
const calendarModel = {
    Title: 'required',
    StartDate: 'required',
    IsAllDay: 'required',
    StartTime: [{ required_if: ['IsAllDay', false] }],
    EndTime: [{ required_if: ['IsAllDay', false] }],
    EndDate: [{ required_if: ['IsAllDay', true] }],
};

//Manage calendar
exports.ManageCalendar = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, calendarModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        //         // Check duplicate name
        // isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Calendar, ['Title'])
        // if (isDuplicate)
        //     return res.json({
        //         status: 201,
        //         data: constants.ERR_ENTITY_DUPLICATION
        //     })
        let objToManage = new Object({
            Title: req.body.Title,
            Description: req.body.Description,
            StartDate: req.body.StartDate,
            StartTime: req.body.StartTime ? req.body.StartTime : null,
            EndDate: req.body.EndDate,
            EndTime: req.body.EndTime ? req.body.EndTime : null,
            IsAllDay: req.body.IsAllDay,
            CalendarCategoryId: req.body.CalendarCategoryId,
            // Category: req.body.Category,
            BranchId: Number(req.token.BranchId),
            UserId: req.token.UserId,
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted) resMes = constants.CALENDAR_DELETE;
            else resMes = constants.CALENDAR_UPDATION_SUCCESS;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Calendar.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.CALENDAR_CREATION_SUCCESS;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            await db.Calendar.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.Calendar,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Calendar by User Id
exports.GetAllCalendarByUser = async function (req, res) {
    try {
        let responseData = await db.Calendar.findAll({
            where: {
                $and: [{ BranchId: Number(req.token.BranchId) }, { IsDeleted: false }],
            },
            include: [
                {
                    model: db.CalendarCategory,
                    as: 'CalendarCategory',
                    attributes: ['Id', 'Name', 'ColorCode'],
                },
            ],
            raw: true,
            nest: true,
        });
        auditLog.addAuditLogs(
            AuditModules.Calendar,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_CALENDAR_GET_BY_USER,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Calendar By Id
exports.GetCalendarById = async function (req, res) {
    try {
        var responseData = {};
        responseData.CalendarDetail = await db.Calendar.findOne({
            where: { $and: [{ Id: req.params.id }, { BranchId: Number(req.token.BranchId) }, { IsDeleted: false }] },
            include: [
                {
                    model: db.CalendarCategory,
                    as: 'CalendarCategory',
                    attributes:['Id','Name','ColorCode']
                }
            ],
        });
        // responseData.CalendarCategoryList = await getCalendarCategory(tokenData.UserId)
        auditLog.addAuditLogs(
            AuditModules.Calendar,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_CALENDAR_GET_BY_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// //Get All Calendar Category By User
// exports.GetAllCalendarCategoryByUser = async function(req, res) {
//     try {
//         responseData = await getCalendarCategory(req.token.UserId)
//         return res.status(HttpStatusCode.OK).json({
//             data: responseData,
//             message: constants.SUCCESS_CALENDAR_CATEGORY_GET_BY_USER
//         });
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

// //Get All Calendar By Category
// exports.GetAllCalendarByCategory = async function(req, res) {
//     try {
//         responseData = await db.Calendar.findAll({
//             where: {
//                 UserId: req.token.UserId,
//                 Category: req.params.category,
//                 IsDeleted: false
//             },
//         })
//         return res.status(HttpStatusCode.OK).json({
//             data: responseData,
//             message: constants.SUCCESS_CALENDAR_GET_BY_CATEGORY
//         });
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

// async function getCalendarCategory(userId, res) {
//     try {
//         responseData = await db.Calendar.findAll({
//             where: {
//                 $and: [{ UserId: userId }, { IsDeleted: false }]
//             },
//             attributes: ['Category']
//         }).map(e => e.Category)
//         return responseData
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }
