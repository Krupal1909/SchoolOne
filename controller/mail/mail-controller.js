var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
var Sequelize = require('sequelize');
const db = require('../../models');
var common = require('../../utilities/common-function.js');
var constants = require('../../constant');

// eslint-disable-next-line no-unused-vars
const paginate = ({ page, pageSize }) => {
    const offset = page;
    const limit = pageSize;
    return {
        offset,
        limit,
    };
};

// send email
exports.SendEmail = async function (req, res) {
    try {
        let dbTemplate = await db.EmailTemplate.findOne({
            where: {
                Name: constants.EMAIL_TEMP_SEND_MAIL,
            },
        });
        let html = dbTemplate.Html;
        let emailObj = {
            From: req.body.From,
            To: req.body.To,
            EmailTemplate: html + req.body.Mail,
            Subject: req.body.Subject,
            Attachment: req.body.Attachment,
        };
        common.sendEmail(emailObj, Number(req.token.BranchId)).then((res) => {
            let mailStatus = 'Sent';
            let isFail = 0;
            if (res.status != HttpStatusCode.OK) mailStatus = 'Failed';
            isFail = 1;
            db.EmailLogs.create({
                From: process.env.MAIL_SERVER_FROM,
                To: emailObj.To,
                EmailSubject: emailObj.Subject,
                Status: mailStatus,
                IsFail: isFail,
                FailReason: null,
                Date: moment().format(),
                InstituteId: Number(req.headers.instituteid),
                BranchId: Number(req.token.BranchId),
            });
        });
        // eslint-disable-next-line no-unused-vars
        let dbEmail = await db.EmailDetails.create({
            From: req.body.UserId,
            To: req.body.To.toString(),
            Subject: req.body.Subject,
            Body: req.body.Mail,
            CreatedOn: moment().format(),
            FromEmailId: req.body.From,
            Attachment: req.body.Attachment.length > 0 ? true : false,
            AttachmentJson: JSON.stringify(req.body.Attachment),
        });
        // Notification
        // eslint-disable-next-line no-unused-vars
        let userIds = await common.getMailReceiverUserIds(req);
        // common.createNotification(req, {
        //     Title: "You have received a new mail",
        //     Description: "You have received a new mail",
        //     Type: constants.NOTIFICATION_EVENT,
        //     Module: constants.MODULE_EMAIL,
        //     EntityId: dbEmail.Id,
        // }, null, null, null, userIds)
        return res.json({
            status: HttpStatusCode.OK,
            message: constants.EMAIL_SEND_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.getAllMailsByUserId = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        var userId = parseInt(req.body.userId);
        let responseData = await db.EmailDetails.findAndCountAll({
            where: {
                $and: [{ From: userId }, filters],
            },
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Manage Mail
exports.ManageEmail = async function (req, res) {
    try {
        let dbEmail = await db.EmailDetails.findOne({
            where: {
                Id: Number(req.body.Id),
            },
        });
        let dbMarked = JSON.parse(dbEmail.dataValues.MarkedForJson) || [];
        let dbStarred = JSON.parse(dbEmail.dataValues.StarredForJson) || [];
        let dbDeleted = JSON.parse(dbEmail.dataValues.DeletedForJson) || [];
        if (req.body.IsMarked && !dbMarked.includes(req.token.Email)) dbMarked.push(req.token.Email);
        else if (dbMarked.includes(req.token.Email) && !req.body.IsMarked) dbMarked.splice(dbMarked.indexOf(req.token.Email), 1);
        if (req.body.IsStarred && !dbStarred.includes(req.token.Email)) dbStarred.push(req.token.Email);
        else if (dbStarred.includes(req.token.Email) && !req.body.IsStarred) dbStarred.splice(dbStarred.indexOf(req.token.Email), 1);
        if (req.body.IsDeleted && !dbDeleted.includes(req.token.Email)) dbDeleted.push(req.token.Email);
        else if (dbDeleted.includes(req.token.Email) && !req.body.IsDeleted) dbDeleted.splice(dbDeleted.indexOf(req.token.Email), 1);

        let objToManage = new Object({
            MarkedForJson: dbMarked.length > 0 ? JSON.stringify(dbMarked) : null,
            StarredForJson: dbStarred.length > 0 ? JSON.stringify(dbStarred) : null,
            DeletedForJson: dbDeleted.length > 0 ? JSON.stringify(dbDeleted) : null,
            IsDeleted: dbDeleted.length == 0 ? false : true,
        });
        await db.EmailDetails.update(objToManage, {
            where: {
                Id: req.body.Id,
            },
        });
        return res.json({
            status: HttpStatusCode.OK,
            message: constants.EMAIL_UPDATED_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Email By Id
exports.GetEmailById = async function (req, res) {
    try {
        let responseData = await db.EmailDetails.findOne({
            where: {
                Id: Number(req.params.emailId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('FromData.FirstName'), 'FirstName'],
                    [Sequelize.literal('FromData.LastName'), 'LastName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'FromData',
                    attributes: [],
                },
            ],
        });
        if (responseData.dataValues.AttachmentJson)
            responseData.dataValues.AttachmentJson = JSON.parse(responseData.dataValues.AttachmentJson);
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get All Inbox emails
exports.GetAllInboxEmail = async function (req, res) {
    try {
        let condition = {
            To: req.token.Email,
        };
        let responseData = await getMailByCondition(req, condition);
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get All Outbox emails
exports.GetAllOutboxEmail = async function (req, res) {
    try {
        let condition = {
            FromEmailId: req.token.Email,
        };
        let responseData = await getMailByCondition(req, condition);
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Marked emails
exports.GetAllMarkedEmail = async function (req, res) {
    try {
        let condition = {
            MarkedForJson: {
                $like: '%' + req.token.Email + '%',
            },
        };
        let responseData = await getMailByCondition(req, condition);
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Starred emails
exports.GetAllStarredEmail = async function (req, res) {
    try {
        let condition = {
            StarredForJson: {
                $like: '%' + req.token.Email + '%',
            },
        };
        let responseData = await getMailByCondition(req, condition);
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Mail by condition
async function getMailByCondition(req, condition) {
    // Search query
    if (req.query.search)
        condition.Subject = {
            $like: '%' + req.query.search + '%',
        };
    // eslint-disable-next-line no-unused-vars
    let condition$or = [
        {
            IsDeleted: false,
        },
        {
            DeletedForJson: {
                $notLike: '%' + req.token.Email + '%',
            },
        },
    ];
    let responseData = await db.EmailDetails.findAndCountAll({
        where: condition,
        attributes: {
            include: [
                [Sequelize.literal('FromData.FirstName'), 'FirstName'],
                [Sequelize.literal('FromData.LastName'), 'LastName'],
            ],
        },
        include: [
            {
                model: db.User,
                as: 'FromData',
                attributes: [],
            },
        ],
        order: [['CreatedOn', 'DESC']],
        offset: parseInt(req.body.skip),
        limit: parseInt(req.body.take),
    });

    if (responseData.count > 0)
        responseData.rows.forEach((data) => {
            data.dataValues.MarkedForJson = JSON.parse(data.dataValues.MarkedForJson);
            data.dataValues.StarredForJson = JSON.parse(data.dataValues.StarredForJson);
            data.dataValues.IsMarked =
                Array.isArray(data.dataValues.MarkedForJson) && data.dataValues.MarkedForJson.includes(req.token.Email) ? true : false;
            data.dataValues.IsStarred =
                Array.isArray(data.dataValues.StarredForJson) && data.dataValues.StarredForJson.includes(req.token.Email) ? true : false;
        });
    return responseData;
}
