var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
const Sequelize = require('sequelize');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const notesModel = {
    Title: 'required',
};

//Manage notes
exports.ManageNotes = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, notesModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Notes, ['Title'], { UserId: req.token.UserId });
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        let objToManage = new Object({
            Title: req.body.Title,
            Description: req.body.Description,
            Tags: req.body.Tags,
            Status: req.body.Status,
            ReminderDate: req.body.ReminderDate,
            BranchId: Number(req.token.BranchId),
            UserId: req.token.UserId,
            ShareWithAdmin: req.body.ShareWithAdmin,
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted) resMes = constants.NOTE_DELETE;
            else resMes = constants.NOTE_UPDATED_SUCCESS;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Notes.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.NOTE_CREATION_SUCCESS;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            await db.Notes.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.Note,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all notes by User Id
exports.GetAllNotesByUser = async function (req, res) {
    try {
        let responseData = await db.Notes.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), UserId: req.token.UserId, IsDeleted: false },
            order: [['CreatedOn', 'DESC']],
        });
        auditLog.addAuditLogs(
            AuditModules.Note,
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

//Get all notes by User Id for admin
exports.GetAllNotesByUserForAdmin = async function (req, res) {
    try {
        if (req.token.UserRoleId > enums.UserRole.Principal) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({
                message: 'You are not Authorize.',
            });
        }
        let responseData = await db.Notes.findAndCountAll({
            where: {
                // UserId: req.token.UserId,
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                ShareWithAdmin: true,
            },
            attributes: [
                'Id',
                'Title',
                'Status',
                'Tags',
                'Description',
                'ReminderDate',
                'CreatedOn',
                [
                    Sequelize.fn('concat', Sequelize.literal('CreatedByData.FirstName'), ' ', Sequelize.literal('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [
                    Sequelize.fn('concat', Sequelize.literal('UpdatedByData.FirstName'), ' ', Sequelize.literal('UpdatedByData.LastName')),
                    'UpdatedBy',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'UpdatedByData',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });
        auditLog.addAuditLogs(
            AuditModules.NoteShared,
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

//Get Notes By Id
exports.GetNoteById = async function (req, res) {
    try {
        var responseData = {};
        responseData.NoteDetail = await db.Notes.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
        });
        responseData.StatusList = await getNotesStatus(req.token.UserId);

        auditLog.addAuditLogs(
            AuditModules.Note,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            { Id: req.params.id },
            responseData.NoteDetail,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_NOTE_GET_BY_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get All Status By User
exports.GetAllNotesStatusByUser = async function (req, res) {
    try {
        let responseData = await getNotesStatus(req.token.UserId);
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_NOTES_STATUS_GET_BY_USER,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function getNotesStatus(userId, res) {
    try {
        let responseData = (await db.Notes.findAll({
            where: {
                $and: [{ UserId: userId }, { IsDeleted: false }],
            },
            attributes: ['Status'],
        })).map((e) => e.Status);
        return responseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
