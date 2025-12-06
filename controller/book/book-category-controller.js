const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const bookCategoryModel = {
    Name: 'required',
};

// create, update and delete - Book Category
exports.ManageBookCategory = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, bookCategoryModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        var isDuplicate = await common.checkDuplicateName(req, constants.TABLE_BookCategory);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            Description: req.body.Description,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
            }

            await db.BookCategory.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BOOK_CATEGORY_DELETED : constants.BOOK_CATEGORY_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.BookCategory.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BOOK_CATEGORY_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.BookCategory,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all book Category for listing and dropdown
exports.GetAllBookCategory = async function (req, res) {
    try {
        var responseData = await db.BookCategory.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.BookCategory,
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

// get BookCategory by Id for edit
exports.GetBookCategoryById = async function (req, res) {
    try {
        let responseData = await db.BookCategory.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.BookCategory,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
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

// bulk delete BookCategory
exports.BulkDeleteBookCategory = async function (req, res) {
    try {
        let errResponseData = await isAllowToDelete(req.body.BookCategoryDataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        await db.BookCategory.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
                UpdatedBy: req.token.UserId,
            },
            {
                where: {
                    Id: { $in: req.body.BookCategoryDataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.BookCategory,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.BookCategoryDataToDelete,
            req.body.BookCategoryDataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.BOOK_CATEGORY_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function isAllowToDelete(bookCategoryArray, res) {
    try {
        let errResponseData = [];
        // validate class room
        let dbBookCategoryConflict = await db.Book.findAll({
            where: {
                CategoryId: bookCategoryArray.map((e) => e.Id),
                IsDeleted: false,
            },
            attributes: {
                include: [[Sequelize.literal('CategoryIdData.Name'), 'BookCategory']],
            },
            include: [
                {
                    model: db.BookCategory,
                    as: 'CategoryIdData',
                    attributes: ['Id'],
                },
            ],
        });
        if (dbBookCategoryConflict.length > 0)
            dbBookCategoryConflict.forEach((bookCategory) => {
                let errMsg = constants.ERR_BOOK_CATEGORY_ASSOCIATE_BOOK.replace('BOOK_NAME', bookCategory.dataValues.Name);
                errMsg = errMsg.replace('CATEGORY_NAME', bookCategory.dataValues.BookCategory);
                errResponseData.push(errMsg);
            });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
