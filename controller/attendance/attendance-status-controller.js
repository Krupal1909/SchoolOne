const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const attendanceStatusModel = {
    Name: 'required',
};

// create, update and delete - ExamType
exports.ManageAttendanceStatus = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, attendanceStatusModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_AttendanceStatus);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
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
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData[0],
                    });
            }

            await db.AttendanceStatus.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.ATTENDANCE_STATUS_DELETED : constants.ATTENDANCE_STATUS_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.AttendanceStatus.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.ATTENDANCE_STATUS_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.AttendanceStatus,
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

// bulk delete - ExamType
exports.BulkDeleteAttendanceStatus = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        // delete examType
        await db.AttendanceStatus.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.AttendanceStatus,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.EXAM_TYPE_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbAttendacneStatusConflict = await db.AttendanceUserStatusMapping.findAll({
            where: {
                AttendanceStatusId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false,
            },
            attributes: {
                include: [[Sequelize.literal('AttendanceStatus.Name'), 'AttendanceStatusName']],
            },
            include: [
                {
                    model: db.AttendanceStatus,
                    attributes: ['Id'],
                },
            ],
            raw: true,
        });
        if (dbAttendacneStatusConflict.length > 0)
            dbAttendacneStatusConflict.forEach((row) => {
                errResponseData.push(constants.ERR_ATTENDANCE_STATUS_ASSOCIATE_USER.replace('NAME', row.AttendanceStatusName));
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all examTypes for listing
exports.GetAllAttendanceStatus = async function (req, res) {
    try {
        let responseData = await db.AttendanceStatus.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.AttendanceStatus,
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

exports.GetAllAttendanceStatusNameCode = async function (req) {
    let responseData = await db.AttendanceStatus.findAndCountAll({
        where: {
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        },
    });

    return responseData;
};

// get all attendance status for dropdown
exports.GetAllAttendanceStatusName = async function (req, res) {
    try {
        let responseData = await exports.GetAllAttendanceStatusNameCode(req);
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAttendanceStatusById = async function (req, res) {
    try {
        let responseData = await db.AttendanceStatus.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.AttendanceStatus,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.CreateDefualtAttendanceStatus = async function (req, res) {
    try {
        let currentDate = await common.getDate();
        let attendanceStatus = [
            {
                Name: 'Present',
            },
            {
                Name: 'Absent',
            },
        ];

        let dbAttendanceStatuse = await db.AttendanceStatus.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        let AttendanceStatusToCreate = [];
        attendanceStatus.forEach((as) => {
            let dbType = dbAttendanceStatuse.find((i) => i.Name.toLowerCase() == as.Name.toLowerCase());
            if (!dbType) {
                AttendanceStatusToCreate.push({
                    Name: as.Name,
                    BranchId: Number(req.token.BranchId),
                    CreatedBy: req.token.UserId,
                    CreatedOn: currentDate,
                });
            }
        });

        if (AttendanceStatusToCreate?.length == 0) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'All Status already exist.',
            });
        }

        await db.AttendanceStatus.bulkCreate(AttendanceStatusToCreate);

        return res.status(200).json({
            data: `${AttendanceStatusToCreate.map((i) => i.Name).join(',')} Status`,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
