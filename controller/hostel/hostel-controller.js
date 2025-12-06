var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
var common = require('../../utilities/common-function.js');
const db = require('../../models');
const auditLog = require('../audit-logs/audit-log-controller.js');
var constants = require('../../constant');
var enums = require('../../enum');
const validator = require('../../utilities/validate-data');
const AuditModules = require('../../constants/AuditModules.js');

const hostelModel = {
    HostelName: 'required',
    ContactNumber: 'required',
    Email: 'required',
    NoOfRooms: 'required',
};
const hostelRoomModel = {
    Rent: 'required',
    RoomNo: 'required',
    Capacity: 'required',
    HostelId: 'required',
};
//Manage Hostel
exports.ManageHostel = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, hostelModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Hostel, ['ContactNumber', 'Email']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        if (req.body.IsDeleted) {
            let dbHostel = await db.HostelRoom.update(
                {
                    IsDeleted: true,
                },
                {
                    where: {
                        HostelId: req.body.Id,
                    },
                    returning: true,
                }
            );
            let dbHostelRoomIds = dbHostel[1].map((e) => e.Id);
            await db.RoomAllocation.destroy({
                where: {
                    RoomId: { $in: dbHostelRoomIds },
                },
            });
        }

        let objToManage = new Object({
            HostelName: req.body.HostelName,
            ContactNumber: '+91 ' + req.body.ContactNumber,
            Email: req.body.Email,
            Address: req.body.Address,
            NoOfRooms: req.body.NoOfRooms,
            IdealFor: req.body.IdealFor,
            Amenities: JSON.stringify(req.body.Amenities),
            Latitude: req.body.Latitude,
            Longitude: req.body.Longitude,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.HOSTEL_DELETE;
            else resMes = constants.HOSTEL_UPDATION_SUCCESS;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Hostel.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.HOSTEL_CREATION_SUCCESS;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.Hostel.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.Hostel,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.HostelName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Manage Hostel Room
exports.ManageHostelRoom = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, hostelRoomModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let dbRoomData = await db.HostelRoom.findAll({
            where: {
                IsDeleted: false,
                RoomNo: req.body.RoomNo,
                HostelId: req.body.HostelId,
            },
            attributes: ['Id', 'RoomNo'],
        });
        let dbHostel = await db.Hostel.findOne({
            where: {
                IsDeleted: false,
                Id: req.body.HostelId,
            },
        });

        //check for hostel capacity
        if (dbHostel.NoOfRooms < dbRoomData.length)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_HOSTEL_ROOM_CAPACITY_CONFLICT + dbHostel.NoOfRooms.toString(),
            });

        if(req.body.Id){
            let allocatedStudentsCount = await db.RoomAllocation.count({
                where: {
                    RoomId: req.body.Id,
                },
            });
            
            // Check if the new capacity is less than the number of allocated students
            if (req.body.Capacity < allocatedStudentsCount) {
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    data: `Cannot decrease room capacity. ${allocatedStudentsCount} students are already allocated.`,
                });
            }
        }
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(
            req,
            constants.TABLE_HostelRoom,
            ['RoomNo'],
            { HostelId: req.body.HostelId },
            true,
            false
        );
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        if (req.body.IsDeleted) {
            await db.RoomAllocation.destroy({
                where: {
                    RoomId: req.body.Id,
                },
            });
        }

        let objToManage = new Object({
            Rent: req.body.Rent,
            RoomNo: req.body.RoomNo,
            Capacity: req.body.Capacity,
            IdealFor: req.body.IdealFor,
            IsACRoom: req.body.IsACRoom,
            HostelId: req.body.HostelId,
        });
        let auditAction = '';
        if (req.body.Id) {
            resMes = req.body.IsDeleted ? constants.ROOM_DELETED : constants.ROOM_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.HostelRoom.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.ROOM_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.HostelRoom.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.HostelRoom,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.RoomNo
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all hostel serve side
exports.GetAllHostelServerSide = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        let responseData = await db.Hostel.findAndCountAll({
            where: {
                $and: [{ BranchId: Number(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        auditLog.addAuditLogs(
            AuditModules.Hostel,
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

//Get all hostel rooms
exports.GetAllHostelRoomsByHostelId = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        let responseData = await db.HostelRoom.findAndCountAll({
            where: {
                $and: [{ IsDeleted: false }, { HostelId: req.body.HostelId }, filters],
            },
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        auditLog.addAuditLogs(
            AuditModules.HostelRoom,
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

//Get all hostels
exports.GetAllHostel = async function (req, res) {
    try {
        let responseData = await db.Hostel.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: req.token.BranchId,
            },
            order: [['Id', 'DESC']],
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all hostel by Id
exports.GetHostelById = async function (req, res) {
    try {
        let responseData = await db.Hostel.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.params.hostelId),
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get New Room Number
exports.GetNewRoomNumber = async function (req, res) {
    try {
        let newNumber = await common.getNewNumberBasedOnDbRecords(constants.TABLE_HostelRoom, 'RoomNo', 0, {
            HostelId: Number(req.params.hostelId),
        });
        if (!newNumber) newNumber = 'Room-1';
        return res.json({
            status: HttpStatusCode.OK,
            data: { RoomNo: newNumber },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Bulk Import Hostel Room
exports.HostelRoomBulkInsert = async function (req, res) {
    try {
        var errResponseData = [];
        let roomNumbers = req.body.map((e) => e.RoomNo);
        var dbHostelRoomData = await db.HostelRoom.findAll({
            where: {
                IsDeleted: false,
                HostelId: req.body[0].HostelId,
                RoomNo: {
                    $in: roomNumbers,
                },
            },
            attributes: ['Id', 'RoomNo'],
        });
        if (dbHostelRoomData.length > 0) {
            var duplicateRooms = dbHostelRoomData.map((e) => e.RoomNo);
            req.body.forEach((data) => {
                var errObj = {};
                errObj.srNo = data.SrNo;
                errObj.error = [];
                if (duplicateRooms.includes(data.RoomNo))
                    errObj.error.push(constants.ERR_HOSTEL_ROOM_DUPLICATION.replace('%RoomNo', data.RoomNo));
                if (errObj.error.length > 0) errResponseData.push(errObj);
            });
        }
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        var hostelRoomToInsert = [];
        req.body.forEach((element) => {
            var data = {};
            (data.Rent = element.Rent),
                (data.RoomNo = element.RoomNo),
                (data.Capacity = element.Capacity),
                (data.IdealFor = element.IdealFor),
                (data.IsACRoom = element.IsACRoom),
                (data.HostelId = element.HostelId),
                (data.Name = element.Name),
                (data.BranchId = element.BranchId),
                (data.CreatedBy = element.CreatedBy),
                (data.CreatedOn = moment().format()),
                (data.UpdatedBy = element.CreatedBy),
                (data.UpdatedOn = moment().format()),
                (data.IsDeleted = 0),
                hostelRoomToInsert.push(data);
        });
        await db.HostelRoom.bulkCreate(hostelRoomToInsert);
        auditLog.addAuditLogs(
            AuditModules.HostelRoom,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            hostelRoomToInsert
        );
        return res.json({
            data: constants.SUCCESS_HOSTEL_ROOM_BULK_IMPORT,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
