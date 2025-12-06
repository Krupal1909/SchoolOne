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
const siblingDetailModel = {
    FirstName: 'required',
    LastName: 'required',
};

// Manage Sibling Details
exports.ManageSiblingDetails = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, siblingDetailModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            FirstName: String(req.body.FirstName).trim(),
            LastName: String(req.body.LastName).trim(),
            Board: req.body.Board ? req.body.Board : null,
            Class: req.body.Class ? req.body.Class : null,
            School: req.body.School ? req.body.School : null,
            Gender: req.body.Gender,
            ImageFile: JSON.stringify(req.body.ImageFile),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            if (req.body.IsDeleted == true) {
                await db.StudentSiblingMapping.destroy({
                    where: {
                        SiblingDetailId: req.body.Id,
                    },
                });
            }

            await db.SiblingDetail.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            resMes = objToManage.IsDeleted ? con.GUARDIAN_DETAILS_DELETED : con.GUARDIAN_DETAILS_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.SIBLING_DETAILS_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            let dbSiblingDetail = await db.SiblingDetail.create(objToManage);

            // Map guardian to student
            await db.StudentSiblingMapping.create({
                StudentAcademicYearMappingId: req?.body?.StudentAcademicYearMappingId
                    ? Number(req?.body?.StudentAcademicYearMappingId)
                    : Number(req.token.StudentAcademicYearMappingId),
                    SiblingDetailId: dbSiblingDetail.Id,
            });
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.SiblingDetails,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all SiblingDetails
exports.GetAllSiblingDetails = async function (req, res) {
    try {
        var whereCondition = {};

        if (req?.body?.StudentAcademicYearMappingId) {
            whereCondition.StudentAcademicYearMappingId = Number(req.body.StudentAcademicYearMappingId);
        }

        if (req?.token?.StudentAcademicYearMappingId) {
            whereCondition.StudentAcademicYearMappingId = Number(req.token.StudentAcademicYearMappingId);
        }

        let responseData = await db.SiblingDetail.findAndCountAll({
            where: { IsDeleted: false },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
                {
                    model: db.StudentSiblingMapping,
                    as: 'StudentSiblingMappings',
                    where: {
                        // StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId
                        ...whereCondition,
                    },
                },
            ],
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
                ],
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.ImageFile = JSON.parse(data.ImageFile);
        });

        auditLog.addAuditLogs(
            AuditModules.SiblingDetails,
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

//Get SiblingDetail By Id
exports.GetSiblingDetailsById = async function (req, res) {
    try {
        const responseData = await db.SiblingDetail.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
            raw: true,
        });
        responseData.ImageFile = JSON.parse(responseData.ImageFile);

        auditLog.addAuditLogs(
            AuditModules.SiblingDetails,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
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