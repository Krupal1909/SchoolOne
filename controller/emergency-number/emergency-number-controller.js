const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');

const emergencyNumberModel = {
    Name: 'required',
    EmergencyNumber: 'required|string',
};

// Manage EmergencyNumber
exports.ManageEmergencyNumber = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, emergencyNumberModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        var IsPrivate = false;
        if (req.originalUrl === '/managePersonalEmergencyNumber') {
            IsPrivate = true;
            if (!req.body.Relation) {
                return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                    data: 'Relation is required.',
                });
            }
        }

        var objToManage = new Object({
            Name: req?.body?.Name?.trim(),
            Description: IsPrivate ? null : req?.body?.Description?.trim(),
            EmergencyNumber: req.body.EmergencyNumber.replace(/\s/g, ""),
            IsPersonal: IsPrivate,
            UserId: IsPrivate ? req.token.UserId : null,
            Relation: IsPrivate ? req.body.Relation : null,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        var whereCondition = {};
        if (IsPrivate) {
            whereCondition.UserId = req.token.UserId;
        }

        let auditAction = '';

        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.EmergencyNumber.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    ...whereCondition,
                },
            });

            resMes = objToManage.IsDeleted ? con.EMERGENCY_NUMBER_DELETED : con.EMERGENCY_NUMBER_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.EMERGENCY_NUMBER_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.EmergencyNumber.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.EmergencyNumber,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Emergency Number
exports.GetAllEmergencyNumber = async function (req, res) {
    try {
        var whereCondition = [
            {
                $or: [
                    {
                        UserId: req.token.UserId,
                    },
                    {
                        UserId: null,
                    },
                ],
            },
        ];

        if (req.query.IsPersonal == 0) {
            whereCondition.push({
                IsPersonal: false,
            });
        } else if (req.query.IsPersonal == 1) {
            whereCondition.push({
                IsPersonal: true,
            });
        }

        let responseData = await db.EmergencyNumber.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false, $and: whereCondition },
            attributes: [
                'Id',
                'Name',
                'Description',
                'EmergencyNumber',
                'Relation',
                'IsPersonal',
                [
                    Sequelize.fn('concat', Sequelize.literal('CreatedByData.FirstName'), ' ', Sequelize.literal('CreatedByData.LastName')),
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
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.EmergencyNumber,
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

//Get all EmergencyNumber
exports.GetAllEmergencyNumberName = async function (req, res) {
    try {
        var whereCondition = [
            {
                $or: [
                    {
                        UserId: req.token.UserId,
                    },
                    {
                        UserId: null,
                    },
                ],
            },
        ];

        let responseData = await db.EmergencyNumber.findAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false, $and: whereCondition },
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get EmergencyNumber By Id
exports.GetEmergencyNumberById = async function (req, res) {
    try {
        const responseData = await db.EmergencyNumber.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
                $or: [
                    {
                        UserId: req.token.UserId,
                    },
                    {
                        UserId: null,
                    },
                ],
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.EmergencyNumber,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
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
