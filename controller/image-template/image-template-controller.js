const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const imageTemplateModel = {
    Name: 'required',
    TemplateCategoryId: 'required',
    DocumentJson: 'required',
};

// Manage ImageTemplate
exports.ManageImageTemplate = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, imageTemplateModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: String(req.body.Name).trim(),
            Description: req?.body?.Description ? req.body.Description.trim() : null,
            TemplateCategoryId: req.body.TemplateCategoryId,
            DocumentJson: JSON.stringify(req.body.DocumentJson),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.ImageTemplate.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            resMes = objToManage.IsDeleted ? con.IMAGETEMPLATE_DELETED : con.IMAGETEMPLATE_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.IMAGETEMPLATE_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            await db.ImageTemplate.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.ImageTemplate,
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

//Get all ImageTemplate
exports.GetAllImageTemplate = async function (req, res) {
    try {
        let responseData = await db.ImageTemplate.findAndCountAll({
            where: { IsDeleted: false },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
                {
                    model: db.TemplateCategory,
                    attributes: [],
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
                    [Sequelize.col('TemplateCategory.Name'), 'TemplateCategoryName'],
                ],
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.DocumentJson = JSON.parse(data.DocumentJson);
        });

        auditLog.addAuditLogs(
            AuditModules.ImageTemplate,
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

//Get ImageTemplate By Id
exports.GetImageTemplateById = async function (req, res) {
    try {
        const responseData = await db.ImageTemplate.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
            raw: true,
        });
        responseData.DocumentJson = JSON.parse(responseData.DocumentJson);

        auditLog.addAuditLogs(
            AuditModules.ImageTemplate,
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
