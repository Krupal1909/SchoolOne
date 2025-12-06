const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const bookPublicationModel = {
    Name: 'required',
};

// create, update and delete - Book Publication
exports.ManageBookPublication = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, bookPublicationModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_BookPublication);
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

            await db.BookPublication.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BOOK_PUBLICATION_DELETED : constants.BOOK_PUBLICATION_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.BookPublication.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BOOK_PUBLICATION_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.BookPublication,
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

// get all book Publication for listing and dropdown
exports.GetAllBookPublication = async function (req, res) {
    try {
        let responseData = await db.BookPublication.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.BookPublication,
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

// get BookPublication by Id for edit
exports.GetBookPublicationById = async function (req, res) {
    try {
        let responseData = await db.BookPublication.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.BookPublication,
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

// bulk delete BookPublication
exports.BulkDeleteBookPublication = async function (req, res) {
    try {
        let errResponseData = await isAllowToDelete(req.body.BookPublicationDataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        await db.BookPublication.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
                UpdatedBy: req.token.UserId,
            },
            {
                where: {
                    Id: { $in: req.body.BookPublicationDataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.BookPublication,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.BookPublicationDataToDelete,
            req.body.BookPublicationDataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.BOOK_PUBLICATION_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function isAllowToDelete(bookPublicationArray, res) {
    try {
        let errResponseData = [];
        // validate class room
        let dbBookPublicationConflict = await db.Book.findAll({
            where: {
                PublicationId: bookPublicationArray.map((e) => e.Id),
                IsDeleted: false,
            },
            attributes: {
                include: [[Sequelize.literal('PublicationIdData.Name'), 'BookPublication']],
            },
            include: [
                {
                    model: db.BookPublication,
                    as: 'PublicationIdData',
                    attributes: ['Id'],
                },
            ],
        });
        if (dbBookPublicationConflict.length > 0)
            dbBookPublicationConflict.forEach((bookPublication) => {
                let errMsg = constants.ERR_BOOK_PUBLICATION_ASSOCIATE_BOOK.replace('BOOK_NAME', bookPublication.dataValues.Name);
                errMsg = errMsg.replace('PUBLICATION_NAME', bookPublication.dataValues.BookPublication);
                errResponseData.push(errMsg);
            });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
