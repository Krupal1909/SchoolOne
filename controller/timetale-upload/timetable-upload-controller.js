const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');
const timetableUploadModel = {
    ClassId: 'required',
    SectionIds: 'required',
    ImageFile: 'required',
};

// Manage Timetable Upload
exports.ManageTimetableUpload = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        var resMes = '';
        let notificationAction = '';
        let notificationData = {
            Title: notifications.TimetableUpload.Title,
            Module: notifications.TimetableUpload.Module,
        };
        let { isValidate, validationError } = await validator(req.body, timetableUploadModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            ClassId: req.body.ClassId,
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            ImageFile: JSON.stringify(req.body.ImageFile),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.TimetableUpload.update(objToManage, {
                where: {
                    Id: req.body.Id,
                    AcademicYearId: Number(req.token.AcademicYearId),
                    BranchId: Number(req.token.BranchId),
                },
                transaction,
            });

            resMes = objToManage.IsDeleted ? con.TIMETABLE_UPLOAD_DELETED : con.TIMETABLE_UPLOAD_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;

            // notification
            notificationData.EntityId = req.body.Id;
            notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
        } else {
            const dbTimetableUploadDuplicate = await db.TimetableUpload.findOne({
                where: {
                    IsDeleted: false,
                    ClassId: req.body.ClassId,
                    AcademicYearId: Number(req.token.AcademicYearId),
                    BranchId: Number(req.token.BranchId),
                },
                include: [
                    {
                        model: db.TimetableUploadSectionMapping,
                        as: 'TimetableUploadSectionMappings',
                        attributes: [],
                        where: {
                            SectionId: { $in: req.body.SectionIds },
                        },
                    },
                ],
            });
            if (dbTimetableUploadDuplicate) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: 201,
                    data: 'This class And Section is already entry available.',
                });
            }
            resMes = con.TIMETABLE_UPLOAD_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            let dbTimetableUpload = await db.TimetableUpload.create(objToManage, { transaction });

            req.body.TimetableUploadId = dbTimetableUpload.Id;

            auditAction = enums.AuditAction.Created.key;

            // notification
            notificationData.EntityId = dbTimetableUpload.Id;
            notificationAction = 'uploaded';
        }
        await updateMappingEntries(req, transaction);

        notificationData.Description = common.replaceString(notifications.TimetableUpload.Body, { '{{Action}}': notificationAction });

        common.createNotification(
            req,
            notificationData,
            notifications.TimetableUpload.Permissions,
            notifications.TimetableUpload.Value,
            notifications.TimetableUpload.UserRoles,
            [],
            [req.body.BoardId],
            [req.body.LocationId],
            [req.body.ClassId],
            req.body.SectionIds,
            []
        );

        auditLog.addAuditLogs(
            AuditModules.TimetableUpload,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function updateMappingEntries(req, transaction) {
    if (req.body.Id) {
        await db.TimetableUploadSectionMapping.destroy({
            where: {
                TimetableUploadId: req.body.Id,
            },
            transaction: transaction,
        });

        if (req.body.IsDeleted) {
            return true;
        }
    }

    let dataToInsert = [];
    req.body.SectionIds.forEach((i) => {
        dataToInsert.push({
            TimetableUploadId: req.body.Id ?? req.body.TimetableUploadId,
            SectionId: i,
        });
    });

    // creating all new records.
    await db.TimetableUploadSectionMapping.bulkCreate(dataToInsert, {
        transaction: transaction,
    });
    return true;
}

//Get all TimetableUpload
exports.GetAllTimetableUpload = async function (req, res) {
    try {
        let responseData = await db.TimetableUpload.findAndCountAll({
            where: { IsDeleted: false, AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId) },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
                {
                    model: db.Class,
                    as: 'Class',
                    attributes: ['Id'],
                },
                {
                    model: db.Location,
                    as: 'Location',
                    attributes: ['Id'],
                },
                {
                    model: db.Board,
                    as: 'Board',
                    attributes: ['Id'],
                },
                {
                    model: db.TimetableUploadSectionMapping,
                    as: 'TimetableUploadSectionMappings',
                    include: [
                        {
                            model: db.Section,
                            as: 'Section',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('CreatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('CreatedByData.LastName')
                        ),
                        'CreatedBy',
                    ],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Location.Name'), 'LocationName'],
                    [Sequelize.col('Board.Name'), 'BoardName'],
                ],
            },
            order: [['CreatedOn', 'DESC']],
        });

        responseData = JSON.parse(JSON.stringify(responseData));
        responseData.count = responseData.rows.length;
        responseData?.rows.forEach((data) => {
            data.ImageFile = JSON.parse(data.ImageFile);
            data.SectionIds = [];
            data.SectionNames = [];
            data.TimetableUploadSectionMappings.forEach((i) => {
                data.SectionIds.push(i.Section.Id);
                data.SectionNames.push(i.Section.Name);
            });

            data.SectionNames.join(', ');
            delete data.CourseTimetableSubtopicMapping;
        });

        auditLog.addAuditLogs(
            AuditModules.TimetableUpload,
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

//Get TimetableUpload By Id
exports.GetTimetableUploadById = async function (req, res) {
    try {
        let responseData = await db.TimetableUpload.findOne({
            where: {
                Id: Number(req.params.id),
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
                {
                    model: db.TimetableUploadSectionMapping,
                    as: 'TimetableUploadSectionMappings',
                    include: [
                        {
                            model: db.Section,
                            as: 'Section',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('CreatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('CreatedByData.LastName')
                        ),
                        'CreatedBy',
                    ],
                ],
            },
        });

        responseData = JSON.parse(JSON.stringify(responseData));
        responseData.ImageFile = JSON.parse(responseData.ImageFile);

        responseData.SectionIds = [];
        responseData.SectionNames = [];

        responseData.TimetableUploadSectionMappings.forEach((i) => {
            responseData.SectionIds.push(i.Section.Id);
            responseData.SectionNames.push(i.Section.Name);
        });
        responseData.SectionNames = responseData.SectionNames.join(', ');
        delete responseData.TimetableUploadSectionMappings;

        auditLog.addAuditLogs(
            AuditModules.TimetableUpload,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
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
