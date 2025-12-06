const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
// const enum = require('../../enum.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const supportModel = {
    Category: 'required',
    Subject: 'required',
    Priority: 'required',
};

const supportStatusUpdateModel = {
    Status: 'required',
    Remarks: 'required',
};

// Manage Support
exports.ManageSupport = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, supportModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Category: req.body.Category,
            Subject: req.body.Subject,
            Description: req.body.Description,
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            Priority: Number(req.body.Priority),
            BranchId: Number(req.token.BranchId),
            Status: Number(enums.SupportStatus.Pending),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Support.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.SUPPORT_TICKET_DELETED : con.SUPPORT_TICKET_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.SUPPORT_TICKET_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            objToManage.TicketNo = await getNextTicketNumber(req.token); // Get the next TicketNo
            const newSupport = await db.Support.create(objToManage, { transaction });
            objToManage.Id = newSupport.Id;

            auditAction = enums.AuditAction.Created.key;
        }

        let ReplySupport = {
            SupportId: objToManage.Id,
            Status: enums.SupportStatus.Pending.value,
            Message: req.body.Description,
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
        };

        await db.SupportReply.create(ReplySupport, { transaction });

        auditLog.addAuditLogs(
            AuditModules.Support,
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

exports.UpdateSupportStatus = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        const supportId = req.body.SupportId;

        // Validate input data
        if (!req.body.SupportId) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'SupportId is Required',
            });
        }

        if (!req.body.Status) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Status is Required',
            });
        }

        let ReplyManage = {
            SupportId: supportId,
            Status: req.body.Status,
            Message: req.body.Message,
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
        };

        await db.SupportReply.create(ReplyManage, { transaction });

        await db.Support.update({ Status: req.body.Status }, { where: { Id: supportId }, transaction });

        auditLog.addAuditLogs(
            AuditModules.Support,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: 'Support status updated successfully',
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

//Get all Support
exports.GetAllSupport = async function (req, res) {
    try {
        let responseData = await db.Support.findAndCountAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'Category',
                'Subject',
                'Description',
                'Attachment',
                'Priority',
                'Status',
                'Remarks',
                'TicketNo',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.Attachment = JSON.parse(data.Attachment);
        });

        auditLog.addAuditLogs(
            AuditModules.Support,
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

//Get Support By Id
exports.GetSupportById = async function (req, res) {
    try {
        const responseData = await db.Support.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'Category',
                'Subject',
                'Description',
                'Attachment',
                'Priority',
                'Status',
                'Status',
                'Remarks',
                'TicketNo',
                'CreatedBy',
                'CreatedOn',
            ],
            include: [
                {
                    model: db.SupportReply,
                    as: 'SupportReplies',
                    attributes: ['Id', 'Message', 'Status', 'CreatedOn', 'CreatedBy'],
                    include: [
                        {
                            model: db.User,
                            as: 'CreatedByData',
                            attributes: ['FirstName', 'LastName', 'UserRoleId'],
                        },
                    ],
                },
            ],
        });

        if (responseData && responseData.SupportReplies) {
            responseData.SupportReplies.forEach((reply) => {
                if (reply?.CreatedByData?.LastName) {
                    reply.dataValues.CreatedByName = `${reply.CreatedByData.FirstName} ${reply.CreatedByData.LastName}`;
                } else {
                    reply.dataValues.CreatedByName = `${reply.CreatedByData.FirstName}`;
                }
                reply.dataValues.UserRole = reply?.CreatedByData?.UserRoleId;
            });
        }

        responseData.Attachment = JSON.parse(responseData.Attachment);

        auditLog.addAuditLogs(
            AuditModules.Support,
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

// Update Support Ticket Status
exports.UpdateSupportTicketStatus = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, supportStatusUpdateModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const dbSupport = await db.Support.findOne({
            where: {
                Id: req.body.Id,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        if (!dbSupport) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.SUPPORT_TICKET_NOT_FOUND,
            });
        }

        let currentDate = await common.getDate();
        let objToManage = {
            Remarks: req.body.Remarks,
            Status: req.body.Status,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };
        dbSupport.set(objToManage);
        await dbSupport.save();

        let auditAction = enums.AuditAction.Updated.key;
        let resMes = con.SUPPORT_TICKET_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.Support,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbSupport.Subject
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function getNextTicketNumber(token) {
    const lastTicket = await db.Support.findOne({
        where: {
            AcademicYearId: Number(token.AcademicYearId),
            BranchId: Number(token.BranchId),
            IsDeleted: false,
        },
        attributes: ['TicketNo'],
        order: [['TicketNo', 'DESC']],
    });

    return lastTicket ? lastTicket.TicketNo + 1 : 1; // If no ticket exists, start from 1
}
