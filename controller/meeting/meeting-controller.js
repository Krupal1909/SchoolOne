var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
var Sequelize = require('sequelize');
var constants = require('../../constant');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller');
const validator = require('../../utilities/validate-data');
const AuditModules = require('../../constants/AuditModules.js');

const meetingModel = {
    ClassId: 'required',
    SectionId: 'required',
    SubjectId: 'required',
    MeetingTopic: 'required',
    MeetingAgenda: 'required',
    Date: 'required',
    Duration: 'required',
};

//Get all meetings by branch Id
exports.getAllMeetingsByBranchId = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        let responseData = await db.Meeting.findAndCountAll({
            where: {
                $and: [{ BranchId: Number(req.token.BranchId), IsDeleted: false }, filters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('SectionIdData.Name'), 'SectionName'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'HostFirstName'],
                    [Sequelize.literal('CreatedByData.LastName'), 'HostLastName'],
                ],
            },
            include: [
                {
                    as: 'ClassIdData',
                    model: db.Class,
                    attributes: ['Id'],
                },
                {
                    as: 'SectionIdData',
                    model: db.Section,
                    attributes: ['Id'],
                },
                {
                    as: 'CreatedByData',
                    model: db.User,
                    attributes: ['Id', 'UserRoleId'],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.Meeting,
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

exports.getMeetingById = async function (req, res) {
    try {
        let responseData = await db.Meeting.findOne({
            where: {
                Id: parseInt(req.params.meetingId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('SectionIdData.Name'), 'SectionName'],
                ],
            },
            include: [
                {
                    as: 'ClassIdData',
                    model: db.Class,
                    attributes: ['Id'],
                },
                {
                    as: 'SectionIdData',
                    model: db.Section,
                    attributes: ['Id'],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });
        auditLog.addAuditLogs(
            AuditModules.Meeting,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Create Zoom Meeting
exports.CreateMeeting = async function (req, res) {
    try {
        // let zoomResponse = await zoomController.createZoomMeeting(req.body, req.token)
        // if (zoomResponse.status != HttpStatusCode.OK)
        //     return res.json({
        //         status: zoomResponse.status,
        //         data: zoomResponse.message
        //     })

        // validate request data
        let { isValidate, validationError } = await validator(req.body, meetingModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let objToManage = new Object({
            BranchId: Number(req.token.BranchId),
            ClassId: req.body.ClassId,
            SectionId: req.body.SectionId,
            SubjectId: req.body.SubjectId,
            MeetingAgenda: req.body.MeetingAgenda,
            MeetingTopic: req.body.MeetingTopic,
            Date: req.body.Date,
            Duration: req.body.Duration,
            // RequestJson: JSON.stringify(zoomResponse.reqData),
            // ResponseJson: JSON.stringify(zoomResponse.resData),
            IsDeleted: false,
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
        });

        await db.Meeting.create(objToManage);
        auditLog.addAuditLogs(
            AuditModules.Meeting,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.MeetingAgenda,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ZOOM_MEETING_CREATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Update Zoom Meeting
exports.UpdateMeeting = async function (req, res) {
    try {
        // let zoomResponse = await zoomController.updateZoomMeeting(req.body, req.token)
        // if (zoomResponse.status != HttpStatusCode.OK)
        //     return res.json({
        //         status: zoomResponse.status,
        //         data: zoomResponse.message
        //     })

        // validate request data
        let { isValidate, validationError } = await validator(req.body, meetingModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let objToManage = new Object({
            ClassId: req.body.ClassId,
            SectionId: req.body.SectionId,
            SubjectId: req.body.SubjectId,
            // RequestJson: JSON.stringify(zoomResponse.reqData),
            // ResponseJson: JSON.stringify(zoomResponse.resData),
            MeetingAgenda: req.body.MeetingAgenda,
            MeetingTopic: req.body.MeetingTopic,
            Date: req.body.Date,
            Duration: req.body.Duration,
            UpdatedBy: req.token.UserId,
            UpdatedOn: moment().format(),
        });
        await db.Meeting.update(objToManage, {
            where: {
                Id: req.body.Id,
            },
        });
        auditLog.addAuditLogs(
            AuditModules.Meeting,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.MeetingAgenda,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ZOOM_MEETING_UPDATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Delete Zoom Meeting
exports.DeleteMeeting = async function (req, res) {
    try {
        // let zoomResponse = await zoomController.deleteZoomMeeting(req.token, req.params.meetingId);
        // if (zoomResponse.status != HttpStatusCode.OK)
        //     return res.json({
        //         status: zoomResponse.status,
        //         data: zoomResponse.message,
        //     });

        let dbMeeting = await db.Meeting.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
        });

        if (!dbMeeting) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Meeting Not Found',
            });
        }

        dbMeeting.set({
            IsDeleted: true,
            UpdatedBy: req.token.UserId,
            UpdatedOn: moment().format(),
        });
        await dbMeeting.save();
        auditLog.addAuditLogs(
            AuditModules.Meeting,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dbMeeting.dataValues,
            dbMeeting.dataValues.MeetingAgenda
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ZOOM_MEETING_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
