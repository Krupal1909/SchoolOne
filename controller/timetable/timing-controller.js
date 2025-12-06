const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');

const timingSetModel = {
    Name: 'required',
};

const timingSlotModel = {
    TimingSetId: 'required',
    Name: 'required',
    StartTime: 'required',
    EndTime: 'required',
    StartTimeInDecimal: 'required',
    EndTimeInDecimal: 'required',
};

// create, update and delete - Timing Set
exports.ManageTimingSet = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, timingSetModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_TimingSet);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDeleteTimingSet(req);
                if (errResponseData && errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
            }

            await db.TimingSet.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.TIMING_SET_DELETED : constants.TIMING_SET_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.TimingSet.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.TIMING_SET_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.TimingSet,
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
async function isAllowToDeleteTimingSet(req) {
    try {
        let errResponseData = [];
        // validate timing slot
        let dbTimingSlotConflict = await db.TimingSlot.findAll({
            where: {
                TimingSetId: req.body.Id,
                IsDeleted: false,
            },
        });
        if (dbTimingSlotConflict.length > 0)
            errResponseData.push(constants.ERR_TIMING_SET_COUNT_ASSOCIATE_TIMING_SLOT.replace('COUNT', `${dbTimingSlotConflict.length}`));

        // errResponseData.push(constants.ERR_TIMING_SET_ASSOCIATE_TIMING_SLOT.replace('TIMING_SLOT', dbTimingSlotConflict.map(e => e.Name).join(', ')))

        // validate classroom timing set allocation
        let dbClassRoomTimingSetAllocationConflict = await db.ClassRoomTimingSetAllocation.findAll({
            where: {
                TimingSetId: req.body.Id,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            include: [
                {
                    model: db.ClassRoom,
                    as: 'ClassRoomIdData',
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('ClassRoomIdData.RoomNo'), 'RoomNo']],
            },
        });
        if (dbClassRoomTimingSetAllocationConflict.length > 0)
            errResponseData.push(
                constants.ERR_TIMING_SET_COUNT_ASSOCIATE_CLASS_ROOM.replace('COUNT', `${dbClassRoomTimingSetAllocationConflict.length}`)
            );

        // errResponseData.push(constants.ERR_TIMING_SET_ASSOCIATE_CLASS_ROOM.replace('CLASS_ROOM', dbClassRoomTimingSetAllocationConflict.map(e => e.RoomNo).join(', ')))

        return errResponseData;
    } catch (error) {
        common.throwException(error);
    }
}

// get all timing set for listing and dropdown
exports.GetAllTimingSet = async function (req, res) {
    try {
        let responseData = await db.TimingSet.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.TimingSet,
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

// get all timing set for dropdown
exports.GetAllTimingSetName = async function (req, res) {
    try {
        let responseData = await db.TimingSet.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
        });

        return res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get TimingSet by Id for edit
exports.GetTimingSetById = async function (req, res) {
    try {
        let responseData = await db.TimingSet.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.TimingSet,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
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

// create, update and delete - Timing Slot
exports.ManageTimingSlot = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, timingSlotModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let rangeFilter = common.getRangeFilterType2(
            'StartTimeInDecimal',
            'EndTimeInDecimal',
            req.body.StartTimeInDecimal,
            req.body.EndTimeInDecimal
        );
        const timingConflictRecord = await db.TimingSlot.findOne({
            where: {
                $and: [{ Id: { $ne: req.body.Id } }, { IsDeleted: false }, { TimingSetId: req.body.TimingSetId }, rangeFilter],
            },
            include: [
                {
                    model: db.TimingSet,
                    attributes: [],
                    where: {
                        BranchId: Number(req.token.BranchId),
                        AcademicYearId: Number(req.token.AcademicYearId),
                    },
                },
            ],
        });
        if (timingConflictRecord) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_TIMESLOT_CONFLICT.replace('TIME_SLOT', timingConflictRecord.Name),
            });
        }

        // create object from request data
        let objToManage = new Object({
            TimingSetId: req.body.TimingSetId,
            Name: req.body.Name,
            StartTime: req.body.StartTime,
            EndTime: req.body.EndTime,
            StartTimeInDecimal: req.body.StartTimeInDecimal,
            EndTimeInDecimal: req.body.EndTimeInDecimal,
            IsBreak: req.body.IsBreak ? req.body.IsBreak : false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete(req);
                if (errResponseData.length > 0) {
                    await common.rollbackTransaction(transaction);

                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
                }
            }

            await db.TimingSlot.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.TIMING_SLOT_DELETED : constants.TIMING_SLOT_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            const TimeSlotData = await db.TimingSlot.create(objToManage, { transaction });

            const classRoomTimingSetAllocationData = await db.ClassRoomTimingSetAllocation.findAll({
                where: {
                    TimingSetId: req.body.TimingSetId,
                },
                raw: true,
                transaction,
            });

            let curDate = await common.getDate();
            const TimeTableCreateData = [];
            if (classRoomTimingSetAllocationData.length > 0) {
                classRoomTimingSetAllocationData.forEach((cr) => {
                    TimeTableCreateData.push({
                        ClassRoomId: cr?.ClassRoomId,
                        TimingSlotId: TimeSlotData?.Id,
                        WeekDay: cr?.WeekDay,
                        AcademicYearId: Number(req.token.AcademicYearId),
                        BranchId: Number(req.token.BranchId),
                        CreatedOn: curDate,
                        CreatedBy: req.token.UserId,
                    });
                });

                await db.Timetable.bulkCreate(TimeTableCreateData, { transaction });
            }

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.TIMING_SLOT_CREATED;
        }

        await transaction.commit();
        auditLog.addAuditLogs(
            AuditModules.TimingSlot,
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
        await common.rollbackTransaction(transaction);
        common.throwException(error);
    }
};
async function isAllowToDelete(req) {
    try {
        let errResponseData = [];

        // validate timetable
        let dbTimetableConflict = await db.Timetable.findAll({
            where: {
                TimingSlotId: req.body.Id,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            include: [
                {
                    model: db.ClassRoom,
                    as: 'ClassRoomIdData',
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('ClassRoomIdData.RoomNo'), 'RoomNo']],
            },
        });
        if (dbTimetableConflict.length > 0)
            errResponseData.push(constants.ERR_TIMING_SLOT_COUNT_ASSOCIATE_CLASS_ROOM.replace('COUNT', `${dbTimetableConflict.length}`));

        // errResponseData.push(constants.ERR_TIMING_SLOT_ASSOCIATE_CLASS_ROOM.replace('CLASS_ROOM', dbTimetableConflict.map(e => e.RoomNo).join(', ')))

        return errResponseData;
    } catch (error) {
        common.throwException(error);
    }
}

// get all timing slot for listing and dropdown
exports.GetAllTimingSlotByTimingSet = async function (req, res) {
    try {
        const responseData = await db.TimingSlot.findAndCountAll({
            where: {
                TimingSetId: Number(req.params.timingSetId),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.TimingSet,
                    attributes: [],
                    where: {
                        BranchId: Number(req.token.BranchId),
                        AcademicYearId: Number(req.token.AcademicYearId),
                    },
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.TimingSlot,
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

// get TimingSlot by Id for edit
exports.GetTimingSlotById = async function (req, res) {
    try {
        let responseData = await db.TimingSlot.findOne({
            where: {
                Id: Number(req.params.id),
            },
            include: [
                {
                    model: db.TimingSet,
                    attributes: [],
                    where: {
                        BranchId: Number(req.token.BranchId),
                        AcademicYearId: Number(req.token.AcademicYearId),
                    },
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.TimingSlot,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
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
