var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const Sequelize = require('sequelize');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

//get all allocations by room id
exports.getAllHostelRoomAndAllocationDetails = async function (req, res) {
    try {
        var roomId = Number(req.params.roomId);
        let responseData = {};
        responseData.RoomAllocations = await db.RoomAllocation.findAll({
            where: {
                RoomId: roomId,
            },
            attributes: [
                    [Sequelize.literal('StudentIdData.Id'), 'Id'],
                    [Sequelize.col('StudentIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentIdData.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentIdData.RollNo'), 'StudentRollNo'],
                    [Sequelize.col('StudentIdData.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('StudentIdData.EnrolmentNo'), 'StudentEnrolmentNo'],
                ],
            include: [
                {
                    model: db.Student,
                    as: 'StudentIdData',
                    attributes: ['Id'],
                },
            ],
        });
        responseData.RoomDetails = await db.HostelRoom.findOne({
            where: {
                Id: roomId,
            },
            attributes: {
                include: [
                    [Sequelize.literal('HostelIdData.Id'), 'HostelId'],
                    [Sequelize.col('HostelIdData.HostelName'), 'HostelName'],
                    [Sequelize.col('HostelIdData.Address'), 'HostelAddress'],
                ],
            },
            include: [
                {
                    model: db.Hostel,
                    as: 'HostelIdData',
                    attributes: ['Id'],
                },
            ],
        });
        let allocatedStudentsIds = (await db.RoomAllocation.findAll({
            where: {
                IsDeleted: false,
            },
        })).map((e) => e.StudentId);
        responseData.Student = await db.Student.findAll({
            where: {
                Id: {
                    $notIn: allocatedStudentsIds,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                IsStudentLeft: false,
            },
            attributes: ['Id', 'FirstName', 'LastName', 'RollNo' ,'SchoolSrNo', 'EnrolmentNo']
        });
        return res.json(responseData);
    } catch (error) {
        common.throwException(error, res);
    }
};

//Allocate Room
exports.allocateRoom = async function (req, res) {
    try {
        let dbStudentRoomData = await db.RoomAllocation.findOne({
            where: {
                StudentId: req.body.StudentId,
            },
            attributes: {
                include: [[Sequelize.literal('RoomIdData.Id'), 'RoomNo']],
            },
            include: [
                {
                    model: db.HostelRoom,
                    as: 'RoomIdData',
                    attributes: ['Id'],
                },
            ],
        });
        if (dbStudentRoomData)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: constants.ERR_STUDENT_ALLOCATED,
            });

        let dbRoomData = await db.HostelRoom.findOne({
            where: {
                Id: req.body.RoomId,
            },
        });

        dbStudentRoomData = await db.RoomAllocation.findAll({
            where: {
                RoomId: req.body.RoomId,
                IsDeleted: false,
            },
        });

        if (dbRoomData.Capacity > dbStudentRoomData.length) {
            let objToManage = new Object({
                RoomId: req.body.RoomId,
                IsDeleted: false,
                StudentId: req.body.StudentId,
                CreatedBy: 1, //req.token.UserId,
                CreatedOn: moment().format(),
                UpdatedBy: 1, //req.token.UserId,
                UpdatedOn: moment().format(),
            });
            await db.RoomAllocation.create(objToManage);
            auditLog.addAuditLogs(
                AuditModules.HostelRoom,
                enums.AuditAction.Updated.key,
                req.token.UserId,
                req.token.BranchId,
                req.token.FirstName + ' ' + req.token.LastName
            );
            return res.json({
                status: HttpStatusCode.OK,
                data: constants.HOSTELROOM_ALLOCATION_SUCCESS,
            });
        } else {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: dbRoomData.RoomNo + constants.ERR_ROOM_CAPACITY_CONFLICT,
            });
        }
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.removeRoomAllocation = async function (req, res) {
    try {
        await db.RoomAllocation.destroy({
            where: {
                StudentId: req.body.StudentId,
                RoomId: req.body.RoomId,
            },
        });
        auditLog.addAuditLogs(
            AuditModules.HostelRoom,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.HOSTELROOM_ALLOCATION_DELETE_SUCCESS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
