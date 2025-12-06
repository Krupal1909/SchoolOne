const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const complaintCommentModel = {
    ComplaintId: 'required',
    Comment: 'required',
};

// create, update and delete - ComplaintComment
exports.ManageComplaintComment = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, complaintCommentModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            ComplaintId: req.body.ComplaintId,
            Comment: req.body.Comment,
            CommentByUserId: req.body.CommentByUserId,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            if (req.token.UserRoleId != enums.UserRole.SuperAdmin.value) {
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                });
            }

            await db.ComplaintComment.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.COMPLAINT_COMMENT_DELETED : con.COMPLAINT_COMMENT_UPDATED;
        }

        // it will create new record
        else {
            if (!objToManage.CommentByUserId) objToManage.CommentByUserId = req.token.UserId;
            objToManage.TicketId = Math.floor(100000 + Math.random() * 900000).toString();
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.ComplaintComment.create(objToManage);
            resMes = con.COMPLAINT_COMMENT_CREATED;
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.ComplaintComment,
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

// get all ComplaintComment created by own
exports.GetAllComplaintCommentByComplaintId = async function (req, res) {
    try {
        let responseData = await db.ComplaintComment.findAndCountAll({
            where: {
                ComplaintId: Number(req.params.complaintId),
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('CommentByUserIdData.FirstName'), 'CommentByFirstName'],
                    [Sequelize.literal('CommentByUserIdData.LastName'), 'CommentByLastName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'CommentByUserIdData',
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.ComplaintComment,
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

// get ComplaintComment by Id
exports.GetComplaintCommentById = async function (req, res) {
    try {
        let responseData = await db.ComplaintComment.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('CommentByUserIdData.FirstName'), 'CommentByFirstName'],
                    [Sequelize.literal('CommentByUserIdData.LastName'), 'CommentByLastName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'CommentByUserIdData',
                    attributes: [],
                },
            ],
        });

        if (responseData.dataValues.AttachmentJson) {
            responseData.dataValues.AttachmentJson = JSON.parse(responseData.dataValues.AttachmentJson);
        }

        auditLog.addAuditLogs(
            AuditModules.ComplaintComment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Subject,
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
