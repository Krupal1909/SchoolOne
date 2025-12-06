const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const holidayModel = {
    Name: 'required',
    StartDate: 'required',
    EndDate: 'required',
};

// create, update and delete - Holiday
exports.ManageHoliday = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, holidayModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // validate data before delete
            if (objToManage.IsDeleted) {
                // let errResponseData = await isAllowToDelete([req.body], res)
                // if (errResponseData.length > 0)
                //     return res.json({
                //         status: HttpStatusCode.MULTI_STATUS,
                //         data: errResponseData
                //     });
            }

            await db.Holiday.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.HOLIDAY_DELETED : constants.HOLIDAY_UPDATED;
        }

        // it will create new record
        else {
            objToManage.IsDeleted = false;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbHoliday = await db.Holiday.create(objToManage);
            req.body.HolidayId = dbHoliday.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.HOLIDAY_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Holiday,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk delete - Holiday
exports.BulkDeleteHoliday = async function (req, res) {
    try {
        // delete holiday
        await db.Holiday.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Holiday,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.HOLIDAY_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Holiday for listing
exports.GetAllHoliday = async function (req, res) {
    try {
        let responseData = await db.Holiday.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Holiday,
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

// get all Holiday for dropdown
exports.GetAllHolidayName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.Holiday.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['Name', 'ASC']],
        });

        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Holiday by Id for edit
exports.GetHolidayById = async function (req, res) {
    try {
        let responseData = await db.Holiday.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Holiday,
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
