const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');

const classRoomModel = {
    RoomNo: 'required',
    LocationId: 'required',
};

// create, update and delete - Class Room
exports.ManageClassRoom = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, classRoomModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_ClassRoom, ['RoomNo'], { LocationId: req.body.LocationId });
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            RoomNo: req.body.RoomNo,
            LocationId: req.body.LocationId,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.ClassRoom.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.CLASS_ROOM_DELETED : constants.CLASS_ROOM_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.ClassRoom.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.CLASS_ROOM_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.ClassRoom,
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

// get all Class Room for listing
exports.GetAllClassRoom = async function (req, res) {
    try {
        let responseData = await db.ClassRoom.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                    [Sequelize.literal('Location.Code'), 'LocationCode'],
                ],
            },
            include: [
                {
                    model: db.Location,
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.ClassRoom,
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

// get all Class Room - dropdown
exports.GetAllClassRoomName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.ClassRoom.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            order: [['RoomNo', 'ASC']],
        });

        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Class Room by Id for edit
exports.GetClassRoomById = async function (req, res) {
    try {
        let responseData = await db.ClassRoom.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                    [Sequelize.literal('Location.Code'), 'LocationCode'],
                ],
            },
            include: [
                {
                    model: db.Location,
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.ClassRoom,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.RoomNo,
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

// bulk delete Class Room
exports.BulkDeleteClassRoom = async function (req, res) {
    try {
        await db.ClassRoom.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: { $in: req.body.ClassRoomDataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.ClassRoom,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.ClassRoomDataToDelete,
            req.body.ClassRoomDataToDelete.map((e) => e.RoomNo).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.CLASS_ROOM_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk import Class Room
exports.BulkImportClassRoom = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        }
        // set import data
        let dataToImport = [];
        let currentDate = await common.getDate();
        req.body.DataToImport.forEach((data) => {
            dataToImport.push({
                RoomNo: data.RoomNo,
                LocationId: data.LocationId,
                BranchId: Number(req.token.BranchId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        // create bulk class room entried
        await db.ClassRoom.bulkCreate(dataToImport, {
            returning: true,
            transaction: transaction,
        });

        // update setup assistant data
        if (req.body.IsUpdateSetupAssistant)
            await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Class Room', transaction);

        auditLog.addAuditLogs(
            AuditModules.ClassRoom,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        await transaction.commit();
        res.json({
            status: HttpStatusCode.OK,
            data: constants.CLASS_BULK_IMPORTED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let classRoomNames = req.body.DataToImport.map((ele) => ele.RoomNo.toString());
        let classRooms = [...new Set(classRoomNames)];

        if (classRoomNames.length != classRooms.length) {
            return constants.CLASS_ROOM_NAME_DUPLICATE;
        }

        let dbLocationData = await db.Location.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Location),
                },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        let dbClassRoom = await db.ClassRoom.findAll({
            where: {
                IsDeleted: false,
                RoomNo: {
                    $in: classRooms,
                },
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
        });
        dbClassRoom = dbClassRoom.map((ele) => ele.RoomNo.toLowerCase());

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            data.RoomNo = data.RoomNo.toString();
            data.LocationId = null;
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            data.SpecificSubjectIds = [];
            if (dbClassRoom.includes(data.RoomNo.toLowerCase()))
                errObj.error.push(constants.ERR_CLASS_ROOM_EXIST.replace('NAME', data.RoomNo));

            // validate Location
            let dbLocationObj = dbLocationData.find((dbs) => {
                return dbs.Name.toLowerCase() == data.Location.toLowerCase();
            });
            if (data.Location != '') {
                if (!dbLocationObj) errObj.error.push(constants.ERR_INVALID_LOCATION.replace('NAME', data.Location));
                else data.LocationId = dbLocationObj.Id;
            }

            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
