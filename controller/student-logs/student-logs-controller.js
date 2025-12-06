const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');

const studentLogsModel = {
    StudentAcademicYearMappingId: 'required',
    Note: 'required',
};

// create, update and delete - Board
exports.ManageStudentLogs = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, studentLogsModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
            Note: req.body.Note,
            UserId: Number(req.token.UserId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.StudentLogs.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.STUDENT_LOGS_DELETED : constants.STUDENT_LOGS_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();

            await db.StudentLogs.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.STUDENT_LOGS_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.StudentLogs,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Note
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all StudentLogs for listing
exports.GetAllStudentLogs = async function (req, res) {
    try {
        let responseData = await db.StudentLogs.findAndCountAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: req.params.id,
                // UserId: Number(req.token.UserId),
            },
            attributes: {
                include: [
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('CreatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('CreatedByData.LastName')
                        ),
                        'CreatedBy',
                    ],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('UpdatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('UpdatedByData.LastName')
                        ),
                        'UpdatedBy',
                    ],
                ],
            },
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
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.StudentLogs,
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

// get StudentLogs by Id for edit
exports.GetStudentLogsById = async function (req, res) {
    try {
        let responseData = await db.StudentLogs.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.StudentLogs,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Note,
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
