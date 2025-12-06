const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const zoomController = require('../common-controller/zoom-controller.js');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');
const moment = require('moment');

// eslint-disable-next-line no-unused-vars
const timingSetAllocationModel = {
    ClassSectionMappingId: 'required',
    TimingSetId: 'required',
    WeekDay: 'required',
    IsConfirmed: 'required',
};
const classRoomTimingSetAllocationModel = {
    ClassRoomId: 'required',
    TimingSetId: 'required',
    WeekDay: 'required',
    IsConfirmed: 'required',
};

const updateTimetableModel = {
    ClassIds: 'required',
    SectionIds: 'required',
    SubjectId: 'required',
    FacultyId: 'required',
    IdsToUpdate: ['required', 'isArray'],
};
const timeTableDeleteModel = {
    ClassRoomId: 'required',
};

const timeTableClearModel = {
    TimetableIds: ['required', 'isArray'],
};

// create, update and delete - Class Room Timing Set Allocation
exports.ManageClassRoomTimingSetAllocation = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, classRoomTimingSetAllocationModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        if (Number(req.body.TimingSetId) === 0 || req.body.TimingSetId == null) req.body.TimingSetId = null;

        // create object from request data
        let objToManage = new Object({
            ClassRoomId: req.body.ClassRoomId,
            TimingSetId: req.body.TimingSetId,
            WeekDay: req.body.WeekDay,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        // it will update existing record
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();

            // validate data before update
            if (!objToManage.IsConfirmed) {
                let warResponseData = await isAllowToUpdate(req);
                if (warResponseData.length > 0) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: HttpStatusCode.CREATED,
                        data: warResponseData,
                    });
                }
            }

            await db.ClassRoomTimingSetAllocation.update(objToManage, {
                where: {
                    Id: req.body.Id,
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
                transaction,
            });
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();
            await db.ClassRoomTimingSetAllocation.create(objToManage, { transaction });
        }

        // update timetable entries
        await updateTimetable(req, transaction);

        auditLog.addAuditLogs(
            AuditModules.TimingSetAllocation,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.CLASSROOM_TIMINGSET_ALLOCATION_UPDATED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
async function isAllowToUpdate(req) {
    let warResponseData = [];
    // validate classroom timing set allocation
    let dbTimetableConflict = await db.Timetable.findAll({
        where: {
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            WeekDay: req.body.WeekDay,
            ClassRoomId: req.body.ClassRoomId,
            $or: [{ ClassSectionMappingId: { $ne: null } }, { SubjectId: { $ne: null } }, { FacultyId: { $ne: null } }],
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
        warResponseData.push(
            constants.ERR_TIMING_SET_ASSOCIATE_CLASS_ROOM.replace('CLASS_ROOM', dbTimetableConflict.map((e) => e.RoomNo).join(', '))
        );

    return warResponseData;
}
async function updateTimetable(req, transaction) {
    // delete old timetable entries at the time of allocation update
    if (req.body.Id) {
        await db.Timetable.destroy({
            where: {
                WeekDay: req.body.WeekDay,
                ClassRoomId: req.body.ClassRoomId,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            transaction,
        });
    }

    // get timing set's time slots
    let timingSlots = await db.TimingSlot.findAll({
        where: {
            TimingSetId: req.body.TimingSetId,
            IsDeleted: false,
        },
    });

    // insert time slot wise records in Timetable
    let curDate = await common.getDate();
    let timetableDataToInsert = timingSlots.map(
        (slot) =>
            new Object({
                WeekDay: req.body.WeekDay,
                ClassRoomId: req.body.ClassRoomId,
                TimingSlotId: slot.Id,
                UpdatedOn: curDate,
                UpdatedBy: req.token.UserId,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            })
    );
    await db.Timetable.bulkCreate(timetableDataToInsert, { transaction });

    return true;
}
// get timing-set allocations by Class-room
exports.GetTimingSetAllocationByClassRoom = async function (req, res) {
    try {
        let responseData = await db.ClassRoomTimingSetAllocation.findAndCountAll({
            where: {
                ClassRoomId: Number(req.params.classRoomId),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            include: [
                {
                    model: db.TimingSet,
                    as: 'TimingSetIdData',
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('TimingSetIdData.Name'), 'TimingSetName']],
            },
        });

        auditLog.addAuditLogs(
            AuditModules.TimingSetAllocation,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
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

// get main grid of Class-Section in Timetable
// exports.GetAllClassSection = async function (req, res) {
//     try {
//         let responseData = await db.ClassSectionMapping.findAndCountAll({
//             attributes: {
//                 include: [
//                     [Sequelize.literal('SectionIdData.Name'), 'SectionName'],
//                     [Sequelize.literal('SectionIdData.Id'), 'SectionId'],
//                     [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
//                     [Sequelize.literal('ClassIdData.Id'), 'ClassId']
//                 ],
//             },
//             include: [{
//                 as: 'SectionIdData',
//                 model: db.Section,
//                 attributes: ['Id']
//             },
//             {
//                 as: 'ClassIdData',
//                 model: db.Class,
//                 attributes: ['Id'],
//                 where: {
//                     BranchId: Number(req.token.BranchId),
//                 }
//             }
//             ],
//         })
//         return res.status(HttpStatusCode.OK).json({
//             data: responseData.rows,
//             total: responseData.count
//         });
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

// create, update and delete - Class Room Timing Set Allocation
// exports.ManageTimingSetAllocation = async function (req, res) {
//     try {
//         // validate request data
//         let { isValidate, validationError } = await validator(req.body, timingSetAllocationModel)
//         if (!isValidate)
//             return res.json({
//                 status: HttpStatusCode.UNPROCESSABLE_ENTITY,
//                 data: validationError
//             })

//         // create object from request data
//         let objToManage = new Object({
//             ClassSectionMappingId: req.body.ClassSectionMappingId,
//             TimingSetId: req.body.TimingSetId,
//             WeekDay: req.body.WeekDay,
//         })

//         // it will update existing record
//         if (req.body.Id) {
//             objToManage.UpdatedBy = req.token.UserId;
//             objToManage.UpdatedOn = await common.getDate();

//             // validate data before update
//             if (!objToManage.IsConfirmed) {
//                 let warResponseData = await isAllowToUpdate(req.body, res)
//                 if (warResponseData.length > 0)
//                     return res.json({
//                         status: HttpStatusCode.MULTI_STATUS,
//                         data: warResponseData
//                     });
//             }

//             await db.TimingSetAllocation.update(objToManage, {
//                 where: {
//                     Id: req.body.Id
//                 }
//             })
//         }

//         // it will create new record
//         else {
//             await db.TimingSetAllocation.create(objToManage);
//         }

//         // update timetable entries
//         await updateTimetable(req, res)

//         auditLog.addAuditLogs(AuditModules.TimingSetAllocation, enums.AuditAction.Updated.key, req.token.UserId, req.token.BranchId, req.token.FirstName + ' ' + req.token.LastName, objToManage)
//         return res.json({
//             status: HttpStatusCode.OK,
//             data: constants.CLASSROOM_TIMINGSET_ALLOCATION_UPDATED
//         })
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }
// async function isAllowToUpdate(reqBody, res) {
//     try {
//         let warResponseData = [];
//         // validate classroom timing set allocation
//         let dbTimetableConflict = await db.Timetable.findAll({
//             where: {
//                 WeekDay: reqBody.WeekDay,
//                 ClassSectionMappingId: reqBody.ClassSectionMappingId,
//                 $or: [
//                     { SubjectId: { $ne: null } },
//                     { FacultyId: { $ne: null } },
//                 ]
//             },
//             attributes: {
//                 include: [
//                     [Sequelize.literal('SubjectIdData.Name'), 'SubjectName'],
//                     [Sequelize.literal('FacultyIdData.FirstName'), 'FacultyFirstName'],
//                     [Sequelize.literal('FacultyIdData.LastName'), 'FacultyLastName'],
//                 ]
//             },
//             include: [{
//                 model: db.Subject,
//                 as: 'SubjectIdData',
//                 attributes: []
//             }, {
//                 model: db.Faculty,
//                 as: 'FacultyIdData',
//                 attributes: []
//             }]
//         })
//         if (dbTimetableConflict.length > 0) {
//             dbTimetableConflict.forEach(data => {
//                 if (data.SubjectId) {
//                     warResponseData.push(constants.ERR_TIMING_SET_ASSOCIATE_SUBJECT.replace('SUBJECT_NAME', data.dataValues.SubjectName))
//                 } else {
//                     warResponseData.push(constants.ERR_TIMING_SET_ASSOCIATE_FACULTY.replace('FACULTY_NAME', data.dataValues.FacultyFirstName + ' ' + data.dataValues.FacultyLastName))
//                 }
//             })
//         }

//         return warResponseData;
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }
// async function updateTimetable(req, res) {
//     try {
//         // delete old timetable enties at the time of allocation update
//         if (req.body.Id) {
//             await db.Timetable.destroy({
//                 where: {
//                     WeekDay: req.body.WeekDay,
//                     ClassSectionMappingId: req.body.ClassSectionMappingId,
//                 }
//             })
//         }

//         // get timing set's timeslots
//         let timingSlots = await db.TimingSlot.findAll({
//             where: {
//                 TimingSetId: req.body.TimingSetId,
//                 IsDeleted: false
//             }
//         })

//         // insert timeslot wise records in Timetable
//         let curDate = await common.getDate()
//         let timetableDataToInsert = timingSlots.map(slot => new Object({
//             WeekDay: req.body.WeekDay,
//             ClassSectionMappingId: req.body.ClassSectionMappingId,
//             TimingSlotId: slot.Id,
//             UpdatedOn: curDate,
//             UpdatedBy: req.token.UserId
//         }))
//         await db.Timetable.bulkCreate(timetableDataToInsert)

//         return true;
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

// get timing-set allocations by Class-room
// exports.GetTimingSetAllocationBySection = async function (req, res) {
//     try {
//         responseData = await db.TimingSetAllocation.findAndCountAll({
//             where: {
//                 ClassSectionMappingId: Number(req.params.id)
//             },
//             include: [{
//                 model: db.TimingSet,
//                 as: 'TimingSetIdData',
//                 attributes: []
//             }],
//             attributes: {
//                 include: [
//                     [Sequelize.literal('TimingSetIdData.Name'), 'TimingSetName']
//                 ]
//             }
//         })

//         auditLog.addAuditLogs(AuditModules.TimingSetAllocation, enums.AuditAction.Viewed.key, req.token.UserId, req.token.BranchId, req.token.FirstName + ' ' + req.token.LastName, responseData.dataValues, null, false)
//         return res.json({
//             data: responseData.rows,
//             total: responseData.count
//         });
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

// update Timetable
exports.UpdateTimetable = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, updateTimetableModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // check for faculty conflict
        if (req.body.FacultyId) {
            let errResponseData = await validateFacultyTimings(req);
            if (errResponseData.length > 0) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    data: errResponseData,
                });
            }
        }

        // create object from request data
        let objToManage = new Object({
            UpdatedBy: req.token.UserId,
            UpdatedOn: await common.getDate(),
            // ClassRoomId : req.body.ClassRoomId,
            // objToManage.ClassSectionMappingId = req.body.ClassSectionMappingId;
            FacultyId: req.body.FacultyId,
            // ClassId : req.body.ClassId,
            // SectionId : req.body.SectionId || null,
            SubjectId: req.body.SubjectId,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        // update timetable

        await db.Timetable.update(objToManage, {
            where: {
                Id: { $in: req.body.IdsToUpdate },
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            transaction,
        });

        await updateMappingTimetable(
            {
                ClassIds: req.body.ClassIds,
                SectionIds: req.body.SectionIds,
                TimetableIds: req.body.IdsToUpdate,
            },
            transaction
        );

        // if (req.body.ClassRoomId) objToManage.ClassRoomId = req.body.ClassRoomId;
        // if (req.body.ClassSectionMappingId) objToManage.ClassSectionMappingId = req.body.ClassSectionMappingId;
        // if (req.body.FacultyId) objToManage.FacultyId = req.body.FacultyId;
        // if (req.body.SubjectId) objToManage.SubjectId = req.body.SubjectId;

        // const PromiseArray = [];

        // req.body.DataToUpdate.forEach((row) => {
        //     // update timetable
        //     const timeTablePromise = db.Timetable.update(
        //         { ...objToManage, ClubbedClassRoomId: row.ClubbedClassRoomId },
        //         {
        //             where: {
        //                 Id: row.Id,
        //                 BranchId: Number(req.token.BranchId),
        //                 AcademicYearId: Number(req.token.AcademicYearId),
        //             },
        //             transaction,
        //         }
        //     );
        //     PromiseArray.push(timeTablePromise);
        // });
        // await Promise.all(PromiseArray);

        // notification
        let dbTimeTableList = await db.Timetable.findAll({
            where: {
                Id: { $in: req.body.IdsToUpdate },
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            include: [
                {
                    model: db.TimetableClassMapping,
                },
                {
                    model: db.TimetableSectionMapping,
                },
            ],
            // attributes: {
            //     include: [
            //         [Sequelize.literal('ClassSectionMapping.ClassId'), 'ClassId'],
            //         [Sequelize.literal('ClassSectionMapping.SectionId'), 'SectionId'],
            //     ]
            // },
            transaction,
        });
        dbTimeTableList = JSON.parse(JSON.stringify(dbTimeTableList));

        // notification
        common.createNotification(
            req, // Request Object
            {
                Title: notifications.Timetable.Title,
                Description: notifications.Timetable.Body,
                Module: notifications.Timetable.Module,
            }, // Notification Data
            notifications.Timetable.Permissions,
            notifications.Timetable.Value, // Entity Name
            notifications.Timetable.UserRoles,
            [], // UserIds
            [], // BoardIds
            [], // LocationIds
            dbTimeTableList.map((e) => e.TimetableClassMappings.map((i) => i.ClassId)), // ClassIds
            dbTimeTableList.map((e) => e.TimetableSectionMappings.map((i) => i.SectionId)), // SectionIds
            dbTimeTableList.map((e) => e.SubjectId), // SubjectIds,
            [], // StudentAcademicYearMappingIds
            [] // CustomNotifications
        );

        // audit-log
        auditLog.addAuditLogs(
            AuditModules.Timetable,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.TIMETABLE_UPDATED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function updateMappingTimetable(body, transaction) {
    await db.TimetableClassMapping.destroy({
        where: {
            TimetableId: { $in: body.TimetableIds },
        },
        transaction,
    });

    await db.TimetableSectionMapping.destroy({
        where: {
            TimetableId: { $in: body.TimetableIds },
        },
        transaction,
    });

    if (body.ClassIds && body.ClassIds.length > 0) {
        var timetableClassData = [];
        body.ClassIds.forEach((cl) => {
            body.TimetableIds.forEach((tt) => {
                timetableClassData.push({
                    TimetableId: tt,
                    ClassId: cl,
                });
            });
        });
        await db.TimetableClassMapping.bulkCreate(timetableClassData, {
            transaction,
        });
    }
    if (body.SectionIds && body.SectionIds.length > 0) {
        var timetableSectionData = [];
        body.SectionIds.forEach((sc) => {
            body.TimetableIds.forEach((tt) => {
                timetableSectionData.push({
                    TimetableId: tt,
                    SectionId: sc,
                });
            });
        });

        await db.TimetableSectionMapping.bulkCreate(timetableSectionData, {
            transaction,
        });
    }
    return true;
}

async function validateFacultyTimings(req) {
    try {
        let errResponseData = [];
        // validate classroom timing set allocation
        let dbTimetableFaculty = await db.Timetable.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                $or: [{ Id: { $in: req.body.IdsToUpdate } }, { FacultyId: req.body.FacultyId }],
            },
            include: [
                {
                    model: db.TimingSlot,
                    as: 'TimingSlotIdData',
                    attributes: [],
                },
                {
                    model: db.ClassRoom,
                    as: 'ClassRoomIdData',
                    attributes: [],
                },
                // {
                // model: db.ClassSectionMapping,
                // as: 'ClassSectionMappingIdData',
                // attributes: [],
                // include: [{
                //     model: db.Class,
                //     as: 'ClassIdData',
                //     attributes: []
                // }, {
                //     model: db.Section,
                //     as: 'SectionIdData',
                //     attributes: []
                // }]
                // },
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
                {
                    model: db.Faculty,
                    as: 'FacultyIdData',
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('TimingSlotIdData.Name'), 'TimingSlotName'],
                    [Sequelize.literal('TimingSlotIdData.StartTime'), 'TimingSlotStartTime'],
                    [Sequelize.literal('TimingSlotIdData.EndTime'), 'TimingSlotEndTime'],
                    [Sequelize.literal('TimingSlotIdData.IsBreak'), 'TimingSlotIsBreak'],
                    [Sequelize.literal('ClassRoomIdData.RoomNo'), 'ClassRoomNo'],
                    [Sequelize.literal('SubjectIdData.Name'), 'SubjectName'],
                    [Sequelize.literal('FacultyIdData.FirstName'), 'FacultyFirstName'],
                    [Sequelize.literal('FacultyIdData.LastName'), 'FacultyLastName'],
                    // [Sequelize.col('ClassSectionMappingIdData.ClassIdData.Name'), 'ClassName'],
                    // [Sequelize.col('ClassSectionMa ppingIdData.SectionIdData.Name'), 'SectionName'],
                ],
            },
        });
        dbTimetableFaculty = JSON.parse(JSON.stringify(dbTimetableFaculty));

        let timetableCurrent = dbTimetableFaculty.filter((e) => !req.body.IdsToUpdate.includes(e.Id));
        let timetableToUpdate = dbTimetableFaculty.filter((e) => req.body.IdsToUpdate.includes(e.Id));

        req.body.DataToUpdate = [];
        // check for timing conflicts
        timetableToUpdate.forEach((data) => {
            let conflictedFacultyTiming = timetableCurrent.filter(
                (e) =>
                    data.WeekDay == e.WeekDay &&
                    ((e.TimingSlotStartTime < data.TimingSlotStartTime && e.TimingSlotEndTime > data.TimingSlotStartTime) ||
                        (e.TimingSlotStartTime < data.TimingSlotEndTime && e.TimingSlotEndTime > data.TimingSlotEndTime) ||
                        e.TimingSlotStartTime == data.TimingSlotStartTime ||
                        e.TimingSlotEndTime == data.TimingSlotEndTime)
            );
            if (conflictedFacultyTiming.length > 0) {
                conflictedFacultyTiming.forEach((errData) => {
                    errResponseData.push({
                        slotName: `${errData.TimingSlotStartTime} to ${errData.TimingSlotEndTime}`,
                        weekDay: enums.WeekDays.get(errData.WeekDay),
                        error: constants.ERR_TIMETABLE_FACULTY_TIMING_CONFLICT.replace('CLASS_ROOM', errData.ClassRoomNo).replace(
                            'WEEK_DAY',
                            enums.WeekDays.get(errData.WeekDay)
                        ),
                    });
                });
            }
            // req.body.DataToUpdate.push({
            //     Id: data.Id,
            //     ClubbedClassRoomId:
            //         req.body.ClubClassRoom && conflictedFacultyTiming.length > 0 ? conflictedFacultyTiming?.[0]?.ClassRoomId : null,
            // });
        });

        return errResponseData;
    } catch (error) {
        common.throwException(error);
    }
}

// get timetable by Class-room, faculty
exports.GetTimetable = async function (req, res) {
    try {
        let cond = {};
        // const classSectionMappingCond = {};
        // dynamic filters
        if (req.query.ClassRoomId) cond.ClassRoomId = Number(req.query.ClassRoomId);
        if (req.query.ClassSectionMappingId) cond.ClassSectionMappingId = Number(req.query.ClassSectionMappingId);
        if (req.query.FacultyId) cond.FacultyId = Number(req.query.FacultyId);
        if (req.query.SubjectId) cond.SubjectId = Number(req.query.SubjectId);
        // if (req.query.ClassId) classSectionMappingCond.ClassId = Number(req.query.ClassId)
        // if (req.query.SectionId) classSectionMappingCond.SectionId = Number(req.query.SectionId)

        // if student login
        let filters = {};
        let classFilter = {};
        let sectionFilter = {};
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            // classSectionMappingCond.ClassId = req.token.ClassId
            // classSectionMappingCond.SectionId = { $in: req.token.SectionIds }
            const studentSubjects = await common.getStudentSubjectIds(req.token.StudentAcademicYearMappingId);
            const studentSections = await common.getStudentSectionIds(req.token.StudentAcademicYearMappingId);
            const studentClass = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);

            filters = {
                // ClassId: req.token.ClassId,
                // SubjectId: { $in: req.token.SubjectIds },
                SubjectId: { $in: studentSubjects },
                // $or: [{ SectionId: { $in: req.token.SectionIds } }, { SectionId: null }],
            };
            classFilter = {
                // ClassId: req.token.ClassId,
                ClassId: studentClass,
            };
            // sectionFilter = { SectionId: { $in: req.token.SectionIds } };
            sectionFilter = { SectionId: { $in: studentSections } };
        } else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            cond.FacultyId = Number(req.token.FacultyId);
        }

        let responseData = await db.Timetable.findAndCountAll({
            where: {
                $and: [{ BranchId: Number(req.token.BranchId) }, { AcademicYearId: Number(req.token.AcademicYearId) }, cond, filters],
            },
            include: [
                {
                    model: db.TimingSlot,
                    as: 'TimingSlotIdData',
                    attributes: [],
                },
                {
                    model: db.ClassRoom,
                    as: 'ClassRoomIdData',
                    attributes: [],
                },
                {
                    model: db.ClassRoom,
                    as: 'ClubbedClassRoomIdData',
                    attributes: [],
                },
                // {
                // model: db.ClassSectionMapping,
                // as: 'ClassSectionMappingIdData',
                // attributes: [],
                // required: Object.keys(classSectionMappingCond).length ? true : false,
                // where: classSectionMappingCond,
                // include: [{
                //     model: db.Class,
                //     as: 'ClassIdData',
                //     attributes: []
                // }, {
                //     model: db.Section,
                //     as: 'SectionIdData',
                //     attributes: []
                // }]
                // },
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
                {
                    model: db.Faculty,
                    as: 'FacultyIdData',
                    attributes: [],
                },
                // {
                //     model: db.Class,
                //     as: 'ClassIdData',
                //     attributes: [],
                // },
                // {
                //     model: db.Section,
                //     as: 'SectionIdData',
                //     attributes: [],
                // },
                {
                    model: db.TimetableClassMapping,
                    required: Object.keys(classFilter).length > 0 ? true : false,
                    where: classFilter,
                    include: [
                        {
                            model: db.Class,
                            attributes: ['Name'],
                        },
                    ],
                },
                {
                    model: db.TimetableSectionMapping,
                    required: Object.keys(sectionFilter).length > 0 ? true : false,
                    where: sectionFilter,
                    include: [
                        {
                            model: db.Section,
                            attributes: ['Name'],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('TimingSlotIdData.Name'), 'TimingSlotName'],
                    [Sequelize.literal('TimingSlotIdData.StartTime'), 'TimingSlotStartTime'],
                    [Sequelize.literal('TimingSlotIdData.EndTime'), 'TimingSlotEndTime'],
                    [Sequelize.literal('TimingSlotIdData.IsBreak'), 'TimingSlotIsBreak'],
                    [Sequelize.literal('ClassRoomIdData.RoomNo'), 'ClassRoomNo'],
                    [Sequelize.literal('SubjectIdData.Name'), 'SubjectName'],
                    [Sequelize.literal('FacultyIdData.FirstName'), 'FacultyFirstName'],
                    [Sequelize.literal('FacultyIdData.LastName'), 'FacultyLastName'],
                    // [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    // [Sequelize.literal('SectionIdData.Name'), 'SectionName'],
                    [Sequelize.literal('ClubbedClassRoomIdData.RoomNo'), 'ClubbedClassRoomNo'],
                    // [Sequelize.col('ClassSectionMappingIdData.ClassIdData.Name'), 'ClassName'],
                    // [Sequelize.col('ClassSectionMappingIdData.SectionIdData.Name'), 'SectionName'],
                ],
            },
            order: [[{ model: db.TimingSlot, as: 'TimingSlotIdData' }, 'StartTime', 'ASC']]
        });
        responseData = JSON.parse(JSON.stringify(responseData));

        responseData.rows.forEach((row) => {
            row.ClassIds = [];
            row.ClassNames = [];
            row.TimetableClassMappings.forEach((i) => {
                row.ClassIds.push(i.ClassId);
                row.ClassNames.push(i.Class.Name);
            });

            row.ClassNames = row.ClassNames.join(', ');
            delete row.TimetableClassMappings;

            row.SectionIds = [];
            row.SectionNames = [];
            row.TimetableSectionMappings.forEach((i) => {
                row.SectionIds.push(i.SectionId);
                row.SectionNames.push(i.Section.Name);
            });

            row.SectionNames = row.SectionNames.join(', ');
            delete row.TimetableSectionMappings;
        });

        auditLog.addAuditLogs(
            AuditModules.Timetable,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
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

exports.DeleteTimetable = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, timeTableDeleteModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // delete entries
        await db.Timetable.destroy({
            where: {
                ClassRoomId: req.body.ClassRoomId,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            transaction,
        });

        await db.ClassRoomTimingSetAllocation.destroy({
            where: {
                ClassRoomId: req.body.ClassRoomId,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            transaction,
        });

        await transaction.commit();
        auditLog.addAuditLogs(
            AuditModules.Timetable,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.TIMETABLE_DELETED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

exports.ClearTimetable = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, timeTableClearModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_GATEWAY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        await db.Timetable.update(
            {
                ClassId: null,
                SectionId: null,
                SubjectId: null,
                FacultyId: null,
                ClubbedClassRoomId: null,
            },
            {
                where: {
                    Id: { $in: req.body.TimetableIds },
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            }
        );
        await updateMappingTimetable(
            {
                TimetableIds: req.body.TimetableIds,
            },
            transaction
        );

        await transaction.commit();
        auditLog.addAuditLogs(
            AuditModules.Timetable,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.TIMETABLE_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create zoom meeting of timetable lecture
exports.CreateZoomLectureInTimetable = async function (req, res) {
    try {
        // get timetable data
        let dbTimeTable = await db.Timetable.findOne({
            where: { Id: req.body.Id },
            include: [
                {
                    model: db.TimingSlot,
                    as: 'TimingSlotIdData',
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('TimingSlotIdData.StartTime'), 'StartTime'],
                    [Sequelize.literal('TimingSlotIdData.EndTime'), 'EndTime'],
                ],
            },
        });
        if (!dbTimeTable)
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });

        // create zoom meeting
        req.body.StartTime = await common.getFromFormat(new Date(), `yyyy-mm-ddT${dbTimeTable.dataValues.StartTime}:00Z`);
        let hourDiff = Number(dbTimeTable.dataValues.EndTime.split(':')[0]) - Number(dbTimeTable.dataValues.StartTime.split(':')[0]);
        let minDiff = Number(dbTimeTable.dataValues.EndTime.split(':')[1]) - Number(dbTimeTable.dataValues.StartTime.split(':')[1]);
        if (minDiff < 0) {
            hourDiff -= 1;
            minDiff += 60;
        }
        req.body.Duration = hourDiff * 60 + minDiff;
        req.body.Type = enums.ZoomMeetingType.RecurringMeetingWithFixedTime.value;
        req.body.Recurrence = {
            type: 2,
            repeat_interval: 1,
            weekly_days: dbTimeTable.WeekDay.toString(),
        };
        let zoomResponse = await zoomController.createZoomMeeting(req.body, req.token);
        if (zoomResponse.status != HttpStatusCode.OK)
            return res.json({
                status: zoomResponse.status,
                data: zoomResponse.message,
            });

        // update zoom data in timetable
        await db.Timetable.update(
            {
                ZoomReqJson: JSON.stringify(zoomResponse.reqData),
                ZoomResJson: JSON.stringify(zoomResponse.resData),
                UpdatedBy: req.token.UserId,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: req.body.Id,
                },
            }
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ZOOM_MEETING_CREATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Delete Zoom Meeting
exports.DeleteZoomLectureInTimetable = async function (req, res) {
    try {
        let zoomResponse = await zoomController.deleteZoomMeeting(req.token, req.body.MeetingId);
        if (zoomResponse.status != HttpStatusCode.OK)
            return res.json({
                status: zoomResponse.status,
                data: zoomResponse.message,
            });

        await db.Timetable.update(
            {
                IsDeleted: true,
                UpdatedBy: req.token.UserId,
                UpdatedOn: moment().format(),
            },
            {
                where: {
                    Id: req.body.Id,
                },
            }
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ZOOM_MEETING_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
