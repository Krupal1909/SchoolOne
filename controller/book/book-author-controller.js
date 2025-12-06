const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const bookAuthorModel = {
    Name: 'required',
};

// create, update and delete - Book Author
exports.ManageBookAuthor = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, bookAuthorModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_BookAuthor);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            Address: req.body.Address,
            Email: req.body.Email,
            Phone: req.body.Phone,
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

            await db.BookAuthor.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BOOK_AUTHOR_DELETED : constants.BOOK_AUTHOR_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.BookAuthor.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BOOK_AUTHOR_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.BookAuthor,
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

// get all book Author for listing and dropdown
exports.GetAllBookAuthor = async function (req, res) {
    try {
        var responseData = await db.BookAuthor.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.BookAuthor,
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

// get BookAuthor by Id for edit
exports.GetBookAuthorById = async function (req, res) {
    try {
        let responseData = await db.BookAuthor.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.BookAuthor,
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

// bulk delete BookAuthor
exports.BulkDeleteBookAuthor = async function (req, res) {
    try {
        let errResponseData = await isAllowToDelete(req.body.BookAuthorDataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        await db.BookAuthor.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
                UpdatedBy: req.token.UserId,
            },
            {
                where: {
                    Id: { $in: req.body.BookAuthorDataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.BookAuthor,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.BookAuthorDataToDelete,
            req.body.BookAuthorDataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.BOOK_AUTHOR_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function isAllowToDelete(bookAuthorArray, res) {
    try {
        let errResponseData = [];
        // validate class room
        let dbBookAuthorConflict = await db.Book.findAll({
            where: {
                AuthorId: bookAuthorArray.map((e) => e.Id),
                IsDeleted: false,
            },
            attributes: {
                include: [[Sequelize.literal('AuthorIdData.Name'), 'BookAuthor']],
            },
            include: [
                {
                    model: db.BookAuthor,
                    as: 'AuthorIdData',
                    attributes: ['Id'],
                },
            ],
        });
        if (dbBookAuthorConflict.length > 0)
            dbBookAuthorConflict.forEach((bookAuthor) => {
                let errMsg = constants.ERR_BOOK_AUTHOR_ASSOCIATE_BOOK.replace('BOOK_NAME', bookAuthor.dataValues.Name);
                errMsg = errMsg.replace('AUTHOR_NAME', bookAuthor.dataValues.BookAuthor);
                errResponseData.push(errMsg);
            });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
