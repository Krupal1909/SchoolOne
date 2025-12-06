const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const lostAndFoundModel = {
    ItemName: 'required',
};

// Manage LostAndFound
exports.ManageLostAndFound = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, lostAndFoundModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        var objToManage = new Object({
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            ItemName: req.body.ItemName,
            UserId: req.token.UserId,
            Description: req.body.Description,
            BranchId: Number(req.token.BranchId),
            Status:
                req.body.Status == enums.LostAndFoundStatus.Lost.value
                    ? enums.LostAndFoundStatus.Lost.value
                    : enums.LostAndFoundStatus.Found.value,
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.LostAndFound.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            resMes = objToManage.IsDeleted ? con.LOST_AND_FOUND_DELETED : con.LOST_AND_FOUND_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.LOST_AND_FOUND_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.LostAndFound.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.LostAndFound,
            auditAction,
            req.token.UserId,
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

//Get all Lost And Found
exports.GetAllLostAndFound = async function (req, res) {
    try {
        let responseData = await db.LostAndFound.findAndCountAll({
            attributes: [
                'Id',
                'ItemName',
                'Description',
                'Attachment',
                'CreatedOn',
                'Status',
                [
                    Sequelize.fn('concat', Sequelize.literal('CreatedByData.FirstName'), ' ', Sequelize.literal('CreatedByData.LastName')),
                    'CreatedByName',
                ],
            ],
            where: { IsDeleted: false, BranchId: Number(req.token.BranchId) },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.rows.forEach((data) => {
            data.Attachment = JSON.parse(data.Attachment);
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.LostAndFound,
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

//Get all LostAndFound
exports.GetAllLostAndFoundName = async function (req, res) {
    try {
        let responseData = await db.LostAndFound.findAll({
            where: { IsDeleted: false, BranchId: Number(req.token.BranchId) },
            attributes: ['Id', 'ItemName'],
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

//Get LostAndFound By Id
exports.GetLostAndFoundById = async function (req, res) {
    try {
        const responseData = await db.LostAndFound.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: [
                'Id',
                'ItemName',
                'Description',
                'Attachment',
                'CreatedOn',
                'Status',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [Sequelize.col('CreatedByData.UserProfile.ContactNumber'), 'ContactNumber'],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                        },
                    ],
                },
            ],
        });

        if (responseData && responseData.Attachment) {
            responseData.Attachment = JSON.parse(responseData.Attachment);
        }

        auditLog.addAuditLogs(
            AuditModules.LostAndFound,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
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
