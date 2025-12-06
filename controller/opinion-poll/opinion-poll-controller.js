var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const opinionPollModel = {
    Question: 'required',
    StartDate: 'required',
    EndDate: 'required',
    AcademicYearId: 'required',
};

//Manage Opinion Poll
exports.ManageOpinionPoll = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, opinionPollModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                message: validationError,
            });
        let objToManage = new Object({
            Question: req.body.Question,
            OptionsJSON: JSON.stringify(req.body.OptionsJSON),
            IsForAllUser: req.body.IsForAllUser,
            UserRoleIdsJSON: JSON.stringify(req.body.UserRoleIdsJSON),
            LocationIdsJSON: JSON.stringify(req.body.LocationIdsJSON),
            BoardIdsJSON: JSON.stringify(req.body.BoardIdsJSON),
            ClassIdsJSON: JSON.stringify(req.body.ClassIdsJSON),
            SectionIdsJSON: JSON.stringify(req.body.SectionIdsJSON),
            UserIdsJSON: JSON.stringify(req.body.UserIdsJSON),
            BranchId: Number(req.token.BranchId),
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            AcademicYearId: req.body.AcademicYearId === 0 ? null : req.body.AcademicYearId ? Number(req.body.AcademicYearId) : null,
        });
        let auditAction = '';
        let notificationAction = '';
        let notificationData = {
            Module: notifications.OpinionPoll.Module,
            Title: notifications.OpinionPoll.Title,
            IsForAllUser: req.body.IsForAllUser ? true : false,
        };
        if (req.body.Id) {
            if (req.body.IsDeleted) resMes = constants.SUCCESS_DELETE_OPINION_POLL;
            else {
                let dbUserOpinion = await db.UserOpinion.findAll({
                    where: {
                        OpinionPollId: req.body.Id,
                    },
                });
                if (dbUserOpinion.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.OPINION_ADDED,
                    });
                }
            }

            resMes = constants.SUCCESS_UPDATE_OPINION_POLL;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.OpinionPoll.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            notificationData.EntityId = req.body.Id;
            notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
        } else {
            resMes = constants.SUCCESS_CREATE_OPINION_POLL;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            let dbOpinionPoll = await db.OpinionPoll.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
            notificationData.EntityId = dbOpinionPoll.Id;
            notificationAction = 'added';
        }
        // Notification
        notificationData.Description = common.replaceString(notifications.OpinionPoll.Body, { '{{Action}}': notificationAction });
        common.createNotification(
            req,
            notificationData,
            [],
            notifications.OpinionPoll.Value, // Entity Name
            [],
            req.body.IsForAllUser ? [] : req.body.UserIdsJSON,
            [],
            [],
            [],
            [],
            [],
            []
        );
        auditLog.addAuditLogs(
            AuditModules.OpinionPoll,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Question
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Opinion Poll
exports.GetAllOpinionPoll = async function (req, res) {
    try {
        var responseData = await db.OpinionPoll.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.UserOpinion,
                    as: 'UserOpinions',
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.OpinionPoll,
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

//Get Opinion Poll By Id
exports.GetOpinionPollById = async function (req, res) {
    try {
        let responseData = await db.OpinionPoll.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
        });
        auditLog.addAuditLogs(
            AuditModules.OpinionPoll,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Question,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_OPINION_POLL_BY_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
