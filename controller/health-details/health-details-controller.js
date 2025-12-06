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

const healthDetailModel = {
    // StudentAcademicYearMappingId: 'required|integer',
};

// Manage HealthDetails
exports.ManageHealthDetails = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, healthDetailModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            AllergyInformation: req.body.AllergyInformation,
            OtherMedicalInformation: req.body.OtherMedicalInformation,
            // StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
            Vaccination: JSON.stringify(req.body.Vaccination),
        });

        if (req?.body?.StudentAcademicYearMappingId) {
            objToManage.StudentAcademicYearMappingId = req.body.StudentAcademicYearMappingId;
        }

        if (req?.token?.StudentAcademicYearMappingId) {
            objToManage.StudentAcademicYearMappingId = req.token.StudentAcademicYearMappingId;
        }

        let auditAction = '';

        if (req.body.Id) {
            const dbHealthDetails = await db.HealthDetails.findOne({
                where: {
                    Id: req.body.Id,
                },
                order: [['CreatedOn', 'DESC']],
            });
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();

            dbHealthDetails.set(objToManage);
            await dbHealthDetails.save();

            // await db.HealthDetails.update(objToManage, {
            //     where: {
            //         Id: req.body.Id,
            //     },
            // });

            resMes = con.HEALTH_DETAILS_UPDATED;
            auditAction = enums.AuditAction.Updated.key;
        } else {
            resMes = con.HEALTH_DETAILS_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            await db.HealthDetails.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.HealthDetails,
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

//Get all HealthDetails
exports.GetAllHealthDetails = async function (req, res) {
    try {
        var whereCondition = {};

        if (req?.body?.StudentAcademicYearMappingId) {
            whereCondition.StudentAcademicYearMappingId = Number(req.body.StudentAcademicYearMappingId);
        }

        if (req?.token?.StudentAcademicYearMappingId) {
            whereCondition.StudentAcademicYearMappingId = Number(req.token.StudentAcademicYearMappingId);
        }
        let responseData = await db.HealthDetails.findOne({
            where: {
                IsDeleted: false,
                ...whereCondition,
            },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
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

        if (responseData?.Vaccination) {
            responseData.Vaccination = JSON.parse(responseData?.Vaccination);
        }

        auditLog.addAuditLogs(
            AuditModules.HealthDetails,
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
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get HealthDetails By Id
exports.GetHealthDetailsById = async function (req, res) {
    try {
        const responseData = await db.HealthDetails.findOne({
            where: {
                StudentAcademicYearMappingId: Number(req.params.id),
                IsDeleted: false,
            },
            raw: true,
        });
        if (responseData?.Vaccination) {
            responseData.Vaccination = JSON.parse(responseData.Vaccination);
        }

        auditLog.addAuditLogs(
            AuditModules.HealthDetails,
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
