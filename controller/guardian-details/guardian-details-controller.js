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
const guardianDetailModel = {
    // StudentAcademicYearMappingId: 'required',
    FirstName: 'required',
    LastName: 'required',
    ContactNumber: 'required',
    RelationId: 'required',
};

// Manage Guardian Details
exports.ManageGuardianDetails = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, guardianDetailModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            FirstName: String(req.body.FirstName).trim(),
            LastName: String(req.body.LastName).trim(),
            ContactNumber: req.body.ContactNumber ? req.body.ContactNumber : null,
            RelationId: req.body.RelationId,
            ImageFile: JSON.stringify(req.body.ImageFile),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            if (req.body.IsDeleted == true) {
                await db.StudentGuardianMapping.destroy({
                    where: {
                        GuardianDetailId: req.body.Id,
                    },
                });
            }

            await db.GuardianDetail.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            resMes = objToManage.IsDeleted ? con.GUARDIAN_DETAILS_DELETED : con.GUARDIAN_DETAILS_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.GUARDIAN_DETAILS_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            let dbGuardianDetails = await db.GuardianDetail.create(objToManage);

            // Map guardian to student
            await db.StudentGuardianMapping.create({
                StudentAcademicYearMappingId: req?.body?.StudentAcademicYearMappingId
                    ? Number(req?.body?.StudentAcademicYearMappingId)
                    : Number(req.token.StudentAcademicYearMappingId),
                GuardianDetailId: dbGuardianDetails.Id,
            });
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.GuardianDetails,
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

//Get all GuardianDetail
exports.GetAllGuardianDetail = async function (req, res) {
    try {
        var whereCondition = {};

        if (req?.body?.StudentAcademicYearMappingId) {
            whereCondition.StudentAcademicYearMappingId = Number(req.body.StudentAcademicYearMappingId);
        }

        if (req?.token?.StudentAcademicYearMappingId) {
            whereCondition.StudentAcademicYearMappingId = Number(req.token.StudentAcademicYearMappingId);
        }

        let responseData = await db.GuardianDetail.findAndCountAll({
            where: { IsDeleted: false },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
                {
                    model: db.Relation,
                    as: 'Relation',
                    attributes: [],
                },
                {
                    model: db.StudentGuardianMapping,
                    as: 'StudentGuardianMappings',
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
                    [Sequelize.col('Relation.Name'), 'Relation'],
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
            AuditModules.GuardianDetails,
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

//Get GuardianDetail By Id
exports.GetGuardianDetailById = async function (req, res) {
    try {
        const responseData = await db.GuardianDetail.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
            raw: true,
        });
        responseData.ImageFile = JSON.parse(responseData.ImageFile);

        auditLog.addAuditLogs(
            AuditModules.GuardianDetails,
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

// get all Bank for dropdown
exports.GetAllRelationName = async function (req, res) {
    try {
        let responseData = await db.Relation.findAll({
            where: {
                IsDeleted: false,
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
