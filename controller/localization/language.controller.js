const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const { GenerateJSONFiles } = require('./files.controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const languageModel = {
    Name: 'required',
    Code: 'required',
    Icon: 'required',
};

// Manage Language
exports.ManageLanguage = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, languageModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Code: req.body.Code,
            Description: req.body.Description,
            Icon: JSON.stringify(req.body.Icon),
        });

        let auditAction = '';
        var dbLanguage;
        if (req.body.Id) {
            dbLanguage = await db.Language.findOne({
                where: {
                    Id: req.body.Id,
                    IsDeleted: false,
                },
            });
            if (dbLanguage?.IsDefault) {
                return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                    data: 'Cannot edit system default data.',
                });
            }
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Language.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            resMes = objToManage.IsDeleted ? con.LANGUAGE_DELETED : con.LANGUAGE_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.LANGUAGE_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            dbLanguage = await db.Language.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        if (dbLanguage) GenerateJSONFiles(dbLanguage);

        auditLog.addAuditLogs(
            AuditModules.Language,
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

//Get all language
exports.GetAllLanguage = async function (req, res) {
    try {
        let responseData = await db.Language.findAndCountAll({
            where: { IsDeleted: false },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.Icon = JSON.parse(data.Icon);
        });

        auditLog.addAuditLogs(
            AuditModules.Language,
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

//Get all language
exports.GetAllLanguageName = async function (req, res) {
    try {
        let responseData = await db.Language.findAll({
            where: { IsDeleted: false },
            attributes: ['Id', 'Name', 'Code', 'Icon'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });
        responseData.forEach((data) => {
            data.Icon = JSON.parse(data.Icon);
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Language By Id
exports.GetLanguageById = async function (req, res) {
    try {
        const responseData = await db.Language.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
            raw: true,
        });
        responseData.Icon = JSON.parse(responseData.Icon);

        auditLog.addAuditLogs(
            AuditModules.Language,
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
