const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const bookTransactionModel = {
    UserId: 'required',
    BookId: 'required',
    DueDate: 'required',
    Status: 'required',
};

// create, update and delete - Book Transaction
exports.ManageBookTransaction = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, bookTransactionModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check if book already issued by other user
        let isBookIssued = await db.Book.findOne({
            where: {
                UserId: req.body.UserId,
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
        if (isBookIssued)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_BOOK_ISSUED_ALREADY.replace(
                    'USER_NAME',
                    isBookIssued.dataValues.FirstName + ' ' + isBookIssued.dataValues.LastName
                ),
            });

        // create object from request data
        let objToManage = new Object({
            UserId: req.body.UserId,
            BookId: req.body.BookId,
            DueDate: req.body.DueDate,
            ReturnedOn: req.body.ReturnedOn,
            Status: req.body.Status,
            Fine: req.body.Fine,
            IsReturned: req.body.IsReturned == true ? true : false,
            IsReviewed: req.body.IsReviewed == true ? true : false,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // if returned or deleted transaction then remove UserId from Book
            if (objToManage.IsReturned || objToManage.IsDeleted)
                await db.Book.update(
                    {
                        UserId: null,
                    },
                    {
                        where: {
                            Id: req.body.BookId,
                        },
                    }
                );

            await db.BookTransaction.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BOOK_TRANSACTION_DELETED : constants.BOOK_TRANSACTION_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.BookTransaction.create(objToManage);

            await db.Book.update(
                {
                    UserId: req.body.UserId,
                },
                {
                    where: {
                        Id: req.body.BookId,
                    },
                }
            );

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BOOK_TRANSACTION_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.BookTransaction,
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

// get all book Transaction for listing
exports.GetAllBookTransaction = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        let responseData = await db.BookTransaction.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('BookIdData.Name'), 'BookName'],
                    [Sequelize.literal('UserIdData.FirstName'), 'UserFirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'UserLastName'],
                ],
            },
            include: [
                {
                    model: db.Book,
                    as: 'BookIdData',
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
            AuditModules.BookTransaction,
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

// get all user's issued book
exports.GetAllBookTransactionByUser = async function (req, res) {
    try {
        let responseData = await db.BookTransaction.findAndCountAll({
            where: {
                UserId: parseInt(req.params.userId),
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('BookIdData.Name'), 'BookName'],
                    [Sequelize.literal('UserIdData.FirstName'), 'UserFirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'UserLastName'],
                ],
            },
            include: [
                {
                    model: db.Book,
                    as: 'BookIdData',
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
            AuditModules.BookTransaction,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            { UserId: parseInt(req.params.userId) },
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

// get BookTransaction by Id for edit
exports.GetBookTransactionById = async function (req, res) {
    try {
        let responseData = await db.BookTransaction.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('BookIdData.Name'), 'BookName'],
                    [Sequelize.literal('UserIdData.FirstName'), 'UserFirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'UserLastName'],
                ],
            },
            include: [
                {
                    model: db.Book,
                    as: 'BookIdData',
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
            AuditModules.BookTransaction,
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

// bulk delete BookTransaction
exports.BulkDeleteBookTransaction = async function (req, res) {
    try {
        await db.BookTransaction.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
                UpdatedBy: req.token.UserId,
            },
            {
                where: {
                    Id: { $in: req.body.BookTransactionDataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.BookTransaction,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.BookTransactionDataToDelete,
            req.body.BookTransactionDataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.BOOK_TRANSACTION_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
