var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const AuditModules = require('../../constants/AuditModules.js');

const emailTemplateModel = {
    Name: 'required',
    Module: 'required',
    Html: 'required',
    DesignObject: 'required',
};
async function emailTemplateDuplicate(req) {
    try {
        var whereCondition = {};
        if (req?.body?.Id) {
            whereCondition.Id = { $ne: req.body.Id };
        }
        const checkDuplicate = await db.EmailTemplate.findOne({
            where: {
                Name: req.body.Name,
                Module: req.body.Module,
                IsDeleted: false,
                $or: [{ InstituteId: Number(req.token.InstituteId) }, { InstituteId: null }],
                ...whereCondition,
            },
        });
        return checkDuplicate;
    } catch (error) {
        common.throwException(error);
    }
}

exports.UpdateEmailTemplate = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, emailTemplateModel);
        if (!isValidate)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });

        let isDuplicate = await emailTemplateDuplicate(req);
        if (isDuplicate) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }

        const objToManage = {
            Name: req.body.Name,
            Module: req.body.Module,
            EmailSubject: req.body.EmailSubject,
            Html: req.body.Html,
            DesignObject: req.body.DesignObject,
            IsDeleted: false,
        };

        let auditAction = '';
        if (req.body.Id) {
            const dbEmailTemplate = await db.EmailTemplate.findOne({
                where: {
                    Id: req.body.Id,
                    IsDeleted: false,
                    $or: [{ InstituteId: Number(req.token.InstituteId) }, { InstituteId: null }],
                },
                order: [['CreatedOn', 'DESC']],
                raw: true,
            });

            if (req.body.IsDeleted && !dbEmailTemplate.InstituteId) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Default email templates cannot be deleted.',
                });
            }

            if (!dbEmailTemplate) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Email Template not found.',
                });
            }

            if (req.body.ForThisInstituteOnly) {
                objToManage.Name = dbEmailTemplate.Name;
                objToManage.Module = dbEmailTemplate.Module;
                objToManage.ParentId = dbEmailTemplate.Id;
                objToManage.CreatedBy = req.token.UserId;
                objToManage.CreatedOn = moment.utc();
                objToManage.InstituteId = req.token.InstituteId;

                if (dbEmailTemplate.InstituteId) {
                    return res.status(HttpStatusCode.BAD_REQUEST).json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: 'Only default templates can be overwritten.',
                    });
                }

                await db.EmailTemplate.create(objToManage);
            } else {
                objToManage.UpdatedBy = req.token.UserId;
                objToManage.UpdatedOn = moment.utc();
                await db.EmailTemplate.update(objToManage, {
                    where: {
                        Id: dbEmailTemplate.Id,
                    },
                });
            }

            auditAction = req.body.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment.utc();
            if (req.body.IsForAll) {
                if (req.token.InstituteId) objToManage.InstituteId = null;
            } else {
                if (req.token.InstituteId) objToManage.InstituteId = req.token.InstituteId;
            }

            await db.EmailTemplate.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.EmailTemplate,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body,
            req.body.Name
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: {
                message: constants.SUC_EMAIL_TEMPLATE_CREATE,
                status: HttpStatusCode.OK,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllEmailTemplates = async function (req, res) {
    try {
        var dbEmailTemplateNotInstitute = await db.EmailTemplate.findAll({
            where: {
                InstituteId: null,
                IsDeleted: false,
            },
            raw: true,
        });

        var responseData = dbEmailTemplateNotInstitute;
        if (req.token.InstituteId && req.query.IsForAll != 1) {
            var dbEmailTemplateInstitute = await db.EmailTemplate.findAll({
                where: {
                    InstituteId: req.token.InstituteId,
                    IsDeleted: false,
                },
                raw: true,
            });

            if (dbEmailTemplateInstitute.length) {
                dbEmailTemplateNotInstitute = dbEmailTemplateNotInstitute.map((i) => {
                    const childTemplate = dbEmailTemplateInstitute.find((j) => j.ParentId == i.Id);
                    if (childTemplate) {
                        return childTemplate;
                    }
                    return i;
                });
                var filterData = dbEmailTemplateInstitute.filter((i) => !i.ParentId);

                responseData = [...dbEmailTemplateNotInstitute, ...filterData];
            }
        }

        auditLog.addAuditLogs(
            AuditModules.EmailTemplate,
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
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Email Template by Id
exports.GetEmailTemplateById = async function (req, res) {
    try {
        var responseData = await db.EmailTemplate.findOne({
            where: { Id: req.params.id },
        });
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Reset Email Template by Id
exports.ResetEmailTemplateById = async function (req, res) {
    try {
        const dbEmailTemplate = await db.EmailTemplate.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
            },
        });

        dbEmailTemplate.set({
            IsDeleted: true,
        });
        dbEmailTemplate.save();
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: constants.SUC_EMAIL_TEMPLATE_RESET,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetDefaultEmailHeaderFooter = async function (req, res) {
    try {
        const dbEmailTemplate = await db.EmailTemplate.findOne({
            where: {
                Name: 'HeaderAndFooter',
            },
            attributes: ['Html', 'DesignObject'],
            raw: true,
        });
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: dbEmailTemplate,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
