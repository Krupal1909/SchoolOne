const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const bookReviewModel = {
    BookId: 'required',
};

// create, update and delete - Book Review
exports.ManageBookReview = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, bookReviewModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            UserId: Number(req.token.UserId),
            BookId: req.body.BookId,
            Rating: req.body.Rating,
            Review: req.body.Review,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.BookReview.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BOOK_REVIEW_DELETED : constants.BOOK_REVIEW_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.BookReview.create(objToManage);

            await db.BookTransaction.update(
                {
                    IsReviewed: true,
                },
                {
                    where: {
                        Id: req.body.TransactionId,
                    },
                }
            );

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BOOK_REVIEW_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.BookReview,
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

// get all book Review for listing
exports.GetAllBookReview = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        let responseData = await db.BookReview.findAndCountAll({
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
            AuditModules.BookReview,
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

// get all user's review on book
exports.GetAllBookReviewByUser = async function (req, res) {
    try {
        let responseData = await db.BookReview.findAndCountAll({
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
            AuditModules.BookReview,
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

// get BookReview by Id for edit
exports.GetBookReviewById = async function (req, res) {
    try {
        let responseData = await db.BookReview.findOne({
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
            AuditModules.BookReview,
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

// bulk delete BookReview
exports.BulkDeleteBookReview = async function (req, res) {
    try {
        await db.BookReview.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
                UpdatedBy: req.token.UserId,
            },
            {
                where: {
                    Id: { $in: req.body.BookReviewDataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.BookReview,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.BookReviewDataToDelete,
            req.body.BookReviewDataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.BOOK_REVIEW_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
