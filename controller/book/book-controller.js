const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const bookModel = {
    Name: 'required',
};

// create, update and delete - Book
exports.ManageBook = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, bookModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        var isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Book, ['IsbnNo']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            IsbnNo: req.body.IsbnNo,
            CategoryId: req.body.CategoryId,
            PublicationId: req.body.PublicationId,
            AuthorId: req.body.AuthorId,
            Price: req.body.Price,
            BranchId: Number(req.token.BranchId),
            TotalCopies: req.body.TotalCopies,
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

            await db.Book.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BOOK_DELETED : constants.BOOK_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.Book.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BOOK_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Book,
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

// get all book for listing and dropdown
exports.GetAllBook = async function (req, res) {
    try {
        let customFilters = [];
        if (req.body.customFilters.CategoryIds && req.body.customFilters.CategoryIds.length > 0) {
            customFilters.push({ CategoryId: { $in: req.body.customFilters.CategoryIds } });
        }
        if (req.body.customFilters.PublicationIds && req.body.customFilters.PublicationIds.length > 0) {
            customFilters.push({ PublicationId: { $in: req.body.customFilters.PublicationIds } });
        }
        if (req.body.customFilters.AuthorIds && req.body.customFilters.AuthorIds.length > 0) {
            customFilters.push({ AuthorId: { $in: req.body.customFilters.AuthorIds } });
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        var responseData = await db.Book.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters, customFilters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('PublicationIdData.Name'), 'PublicationName'],
                    [Sequelize.literal('AuthorIdData.Name'), 'AuthorName'],
                    [Sequelize.literal('CategoryIdData.Name'), 'CategoryName'],
                    [Sequelize.literal('UserIdData.FirstName'), 'IssuedByFirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'IssuedByLastName'],
                ],
            },
            include: [
                {
                    model: db.BookPublication,
                    as: 'PublicationIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.BookAuthor,
                    as: 'AuthorIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.BookCategory,
                    as: 'CategoryIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: ['Id'],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        auditLog.addAuditLogs(
            AuditModules.Book,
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

// get Book by Id for edit
exports.GetBookById = async function (req, res) {
    try {
        let responseData = await db.Book.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('PublicationIdData.Name'), 'PublicationName'],
                    [Sequelize.literal('AuthorIdData.Name'), 'PublicationName'],
                    [Sequelize.literal('CategoryIdData.Name'), 'PublicationName'],
                    [Sequelize.literal('UserIdData.FirstName'), 'IssuedByFirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'IssuedByLastName'],
                ],
            },
            include: [
                {
                    model: db.BookPublication,
                    as: 'PublicationIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.BookAuthor,
                    as: 'AuthorIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.BookCategory,
                    as: 'CategoryIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: ['Id'],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.Book,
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

// bulk delete Book
exports.BulkDeleteBook = async function (req, res) {
    try {
        let errResponseData = await isAllowToDelete(req.body.BookDataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        await db.Book.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
                UpdatedBy: req.token.UserId,
            },
            {
                where: {
                    Id: { $in: req.body.BookDataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Book,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.BookDataToDelete,
            req.body.BookDataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.BOOK_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function isAllowToDelete(bookArray, res) {
    try {
        let errResponseData = [];
        // validate class room
        let dbBookConflict = await db.BookIssue.findAll({
            where: {
                BookId: {$in : bookArray.map((e) => e.Id)},
                IsDeleted: false,
                IsReturned: false
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'LastName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: ['Id'],
                },
            ],
        });
        if (dbBookConflict.length > 0)
            dbBookConflict.forEach((book) => {
                errResponseData.push(
                    constants.ERR_BOOK_ASSOCIATE_USER.replace('USER_NAME', book.dataValues.FirstName + ' ' + book.dataValues.LastName)
                );
            });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

//get All Book Name
exports.GetAllBookName = async function (req, res) {
    try {
        let responseData = await db.Book.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name']
        });

        auditLog.addAuditLogs(
            AuditModules.Book,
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
