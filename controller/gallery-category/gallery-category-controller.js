const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const { Op } = require('sequelize'); // Ensure you import the Sequelize operators
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const galleryCategoryModel = {
    Name: 'required',
};

// Manage GalleryCategory
exports.ManageGalleryCategory = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, galleryCategoryModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        //Check Duplicate entries
        let isDuplicate = await common.checkDuplicateName(req, con.TABLE_GalleryCategory, ['Name']);
        if (isDuplicate) {
            return res.json({
                status: 201,
                data: con.ERR_ENTITY_DUPLICATION,
            });
        }


        let objToManage = new Object({
            Name: req.body.Name,
            Description: req.body.Description,
            Date: req.body.Date ?? moment().format(),
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.GalleryCategory.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.GALLERY_CATEGORY_DELETED : con.GALLERY_CATEGORY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.GALLERY_CATEGORY_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.GalleryCategory.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.GalleryCategory,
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

//Get all Gallery Category
exports.GetAllGalleryCategory = async function (req, res) {
    try {
        let responseData = await db.GalleryCategory.findAndCountAll({
            where: { AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name', 'Description', 'Date', 'CreatedOn'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.GalleryCategory,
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

exports.GetAllGalleryCategoryFilter = async function (req, res) {
    try {
        // Extract month and year from query parameters
        const { month, year } = req.query;

        const IsRequired = req.originalUrl.includes('/mobile') ? true : false;

        // Create base where clause
        let whereClause = {
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        };
        // eslint-disable-next-line no-unused-vars
        let galleryWhereCondition = {
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        };

        // Add month and year conditions if provided
        if (month && year) {
            whereClause = {
                ...whereClause,
                [Op.and]: [
                    Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('GalleryCategory.Date')), Number(month)),
                    Sequelize.where(Sequelize.fn('YEAR', Sequelize.col('GalleryCategory.Date')), Number(year)),
                ],
            };
        }

        let responseData = await db.GalleryCategory.findAndCountAll({
            where: whereClause,
            attributes: ['Id', 'Name', 'Description', 'Date'],
            order: [['CreatedOn', 'DESC']],
            include: [
                {
                    model: db.Gallery,
                    as: 'Galleries',
                    required: IsRequired,
                    where: {
                        IsDeleted: false,
                        // ...galleryWhereCondition,
                    },
                },
            ],
        });

        responseData = JSON.parse(JSON.stringify(responseData));

        responseData.count = responseData.rows.length;

        responseData.rows.forEach((element) => {
            element.Galleries.forEach((gallery) => {
                gallery.Image = JSON.parse(gallery.Image);
            });
        });

        auditLog.addAuditLogs(
            AuditModules.Gallery,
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

//Get all GalleryCategory
exports.GetAllGalleryCategoryName = async function (req, res) {
    try {
        let responseData = await db.GalleryCategory.findAll({
            where: { AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name', 'Date'],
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

//Get GalleryCategory By Id
exports.GetGalleryCategoryById = async function (req, res) {
    try {
        const responseData = await db.GalleryCategory.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.GalleryCategory,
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
