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
    BookId: 'required',
    UseRoleId: 'required',
    UserId: 'required',
};

// create, update and delete - Book Issue
exports.ManageBookIssue = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, bookModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // Validation for if user tries to assign same book to same user which book is not returned.
        var dbBookIssue = await db.BookIssue.findOne({
            where: {
                UserId: req.body.UserId,
                BookId: req.body.BookId,
                BranchId: req.token.BranchId,
                IsReturned: false,
            },
        });
        
        if (dbBookIssue)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: constants.BOOK_ISSUE_TO_SAME_USER,
            });

        //Check Book is available to assign according to No of copies of book
        const bookCopies = await db.Book.findOne({
            where: {
                Id: req.body.BookId,
                BranchId: req.token.BranchId,
                IsDeleted: false,
            },
            attributes: ['Id', 'Name', 'TotalCopies'],
        });

        const issuedBooks = await db.BookIssue.findAll({
            where: {
                BookId: req.body.BookId,
                IsReturned: false,
                BranchId: req.token.BranchId,
            },
            attributes: ['Id', 'BookId', 'IssueDate', 'IsReturned'],
        });

        if (issuedBooks.length == bookCopies.TotalCopies) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.NO_BOOK_COPIES_AVAILABLE.replace('TOTALCOPIES', bookCopies.TotalCopies).replace('BOOKNAME', bookCopies.Name),
            });
        }

        // create object from request data
        let objToManage = new Object({
            BookId: req.body.BookId,
            UseRoleId: req.body.UseRoleId,
            UserId: req.body.UserId,
            IssueDate: req.body.IssueDate,
            DateToReturn: req.body.DateToReturn,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            // // validate data before delete
            // if (objToManage.IsDeleted) {
            //     let errResponseData = await isAllowToDelete([req.body], res);
            //     if (errResponseData.length > 0)
            //         return res.json({
            //             status: HttpStatusCode.MULTI_STATUS,
            //             data: errResponseData,
            //         });
            // }

            await db.BookIssue.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BOOK_ISSUE_DELETED : constants.BOOK_ISSUE_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.BookIssue.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BOOK_ISSUE_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.BookIssue,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all book Issue
exports.GetAllBookIssue = async function (req, res) {
    try {
        var whereCondition = {};
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            whereCondition.UserId = req.token.ParentId ? req.token.StudentUserId : req.token.UserId;
        }
        const responseData = await db.BookIssue.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                ...whereCondition,
            },
            attributes: {
                include: [
                    [Sequelize.literal('Book.Name'), 'BookName'],
                    [Sequelize.literal('UserIdData.FirstName'), 'IssuedByFirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'IssuedByLastName'],
                ],
            },
            include: [
                {
                    model: db.Book,
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: ['Id'],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.BookIssue,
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

// get BookIssue by Id for edit
exports.GetBookIssueById = async function (req, res) {
    try {
        let responseData = await db.BookIssue.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.BookIssue,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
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

//Book Return
exports.BookReturn = async function (req, res) {
    try {
        let resMes = '';
        let dbBookIssue = await db.BookIssue.findOne({
            where: {
                Id: req.body.Id,
                BranchId: Number(req.token.BranchId),
            },
        });

        if (!dbBookIssue) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Book not found.',
            });
        }

        let objToManage = new Object({
            IsReturned: 1,
            ReturnDate: new Date(),
        });
        dbBookIssue.set(objToManage);
        await dbBookIssue.save();
        let auditAction = enums.AuditAction.Updated.key;
        auditLog.addAuditLogs(
            AuditModules.BookIssue,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
