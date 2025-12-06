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
const { Op } = require('sequelize');
const templateCategoryModel = {
    Name: 'required',
};

// Manage TemplateCategory
exports.ManageTemplateCategory = async function (req, res) {
        const transaction = await db.sequelize.transaction();
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, templateCategoryModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        //Check Duplicate entries
        if (!req.body.Id) {
            const titleExists = await db.TemplateCategory.findOne({
                where: {
                    Name: req.body.Name,
                    IsDeleted: false,
                },
                transaction,
            });

            if (titleExists) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: con.TEMPLATECATEGORY_TITLE_ALREADY_EXISTS,
                });
            }
        }

        let objToManage = {
            Name: String(req.body.Name).trim(),
        };

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true;

            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete(req.body.Id, res);
                if (errResponseData?.length > 0) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData[0],
                    });
                }
                   
            }

            // Check for duplicate only if NOT deleting
            if (!objToManage.IsDeleted) {
                const titleExists = await db.TemplateCategory.findOne({
                    where: {
                        Id: { [Op.ne]: req.body.Id },
                        Name: req.body.Name,
                        IsDeleted: false,
                    },
                    transaction,
                });

                if (titleExists) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: con.TEMPLATECATEGORY_TITLE_ALREADY_EXISTS,
                    });
                }
            }

            await db.TemplateCategory.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction
            });

            resMes = objToManage.IsDeleted ? con.TEMPLATECATEGORY_DELETED : con.TEMPLATECATEGORY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.TEMPLATECATEGORY_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            await db.TemplateCategory.create(objToManage,{transaction});

            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.TemplateCategory,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        await transaction.commit();

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function isAllowToDelete(TemplateCategoryId, res) {
    try {
        let errResponseData = [];
        // validate ImageTemplate
        let dbImageTemplateConflict = await db.ImageTemplate.count({
            where: {
                TemplateCategoryId: TemplateCategoryId,
                IsDeleted: false,
            },
            attributes: [
                'TemplateCategoryId',
                [Sequelize.col('TemplateCategory.Name'), 'TemplateCategoryName'],
                [Sequelize.fn('COUNT', 'Id'), 'ImageTemplateCount'],
            ],
            include: [
                {
                    model: db.TemplateCategory,
                    attributes: [],
                },
            ],
            group: ['TemplateCategoryId', 'TemplateCategory.Name'],
            raw: true,
        });
        if (dbImageTemplateConflict.length > 0) {
            dbImageTemplateConflict.forEach((row) => {
                errResponseData.push(con.ERR_IMAGETEMPLATE_COUNT_ASSOCIATE_TEMPLATECATEGORY.replace('COUNT', row.ImageTemplateCount));
            });
        }

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

//Get all TemplateCategory
exports.GetAllTemplateCategory = async function (req, res) {
    try {
        let responseData = await db.TemplateCategory.findAndCountAll({
            where: { IsDeleted: false },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;
        auditLog.addAuditLogs(
            AuditModules.TemplateCategory,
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

// get all TemplateCategory for dropdown
exports.GetAllTemplateCategoryName = async function (req, res) {
    try {
        let responseData = await db.TemplateCategory.findAll({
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
//Get TemplateCategory By Id
exports.GetTemplateCategoryById = async function (req, res) {
    try {
        const responseData = await db.TemplateCategory.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.TemplateCategory,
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
