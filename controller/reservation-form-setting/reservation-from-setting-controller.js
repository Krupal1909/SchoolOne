var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models/index.js');
const validator = require('../../utilities/validate-data.js');
const Sequelize = require('sequelize');
var constants = require('../../constant.js');
const enums = require('../../enum.js');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const reservationFormSettingModel = {
    DocumentJSON: 'required',
};
const deleteReservationModel = {
    DataToDelete: 'required|array|min:1',
    'DataToInsert.*': {
        Id: 'required|integer',
    },
};

// create, update - Reservation Form Setting
exports.ManageReservationFormSetting = async function (req, res) {
    try {
        // eslint-disable-next-line no-unused-vars
        let { isValidate, validationError } = await validator(req.body, reservationFormSettingModel);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: "File Required",
            });
        }

        // create object from request data
        let objToManage = new Object({
            DocumentJSON: JSON.stringify(req.body.DocumentJSON),
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let resMes, auditAction;

        const dbReservationFormSetting = await db.ReservationFormSetting.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        if (dbReservationFormSetting) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();

            dbReservationFormSetting.set({
                DocumentJSON: JSON.stringify(req.body.DocumentJSON),
            });
            await dbReservationFormSetting.save();

            auditAction = enums.AuditAction.Updated.key;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();
            await db.ReservationFormSetting.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }
        resMes = constants.RESERVATION_FORM_SETTING_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.ReservationFormSetting,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetReservationFormSetting = async function (req, res) {
    try {
        const dbReservationFormSetting = await db.ReservationFormSetting.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        if (dbReservationFormSetting) dbReservationFormSetting.DocumentJSON = JSON.parse(dbReservationFormSetting.DocumentJSON);

        auditLog.addAuditLogs(
            AuditModules.ReservationFormSetting,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbReservationFormSetting,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Manage Student Reservation Form
exports.ManageStudentReservationForm = async function (req, res) {
    try {
        if (!req.token.StudentAcademicYearMappingId && req.body.IsDeleted != true) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Only students can perform this action.',
            });
        }
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, reservationFormSettingModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        var objToManage = new Object({
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId ? req.token.StudentAcademicYearMappingId : null,
            DocumentJSON: JSON.stringify(req.body.DocumentJSON),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.StudentReservationForm.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            resMes = objToManage.IsDeleted ? constants.STUDENT_RESERVATION_FORM_DELETED : constants.STUDENT_RESERVATION_FORM_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.STUDENT_RESERVATION_FORM_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.StudentReservationForm.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        common.createNotification(
            req,
            {
                Title: notifications.ReservationForm.Title,
                Description: notifications.ReservationForm.Body,
                Module: notifications.ReservationForm.Module,
            },
            notifications.ReservationForm.Permissions,
            notifications.ReservationForm.Value,
            notifications.ReservationForm.UserRoles,
            [],
            [],
            [],
            [],
            [],
            [],
            []
        );

        auditLog.addAuditLogs(
            AuditModules.ReservationForm,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Student Reservation Form
exports.GetAllStudentReservationForm = async function (req, res) {
    try {
        // set filters
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };
        let customFilter = [];
        let sectionFiler = [];

        // if student login
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            matchCond.StudentAcademicYearMappingId = req.token.StudentAcademicYearMappingId;
        }

        var studentCond = [];
        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        // custom sort
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'StudentName') {
                sort = [
                    { model: db.StudentAcademicYearMapping, as: 'StudentAcademicYearMapping' },
                    { model: db.Student, as: 'Student' },
                    Sequelize.fn('concat', Sequelize.col('Student.FirstName'), ' ', Sequelize.col('Student.LastName')),
                    req.body.state.sort[0].dir,
                ];
            }
            if (req.body.state.sort[0].field == 'RollNo') {
                sort = [
                    { model: db.StudentAcademicYearMapping, as: 'StudentAcademicYearMapping' },
                    { model: db.Student, as: 'Student' },
                    'RollNo',
                    req.body.state.sort[0].dir,
                ];
            }
            if (req.body.state.sort[0].field == 'LocationName') {
                sort = [
                    { model: db.StudentAcademicYearMapping, as: 'StudentAcademicYearMapping' },
                    { model: db.Location, as: 'Location' },
                    'Name',
                    req.body.state.sort[0].dir,
                ];
            }
            if (req.body.state.sort[0].field == 'ClassName') {
                sort = [
                    { model: db.StudentAcademicYearMapping, as: 'StudentAcademicYearMapping' },
                    { model: db.Class, as: 'Class' },
                    'Name',
                    req.body.state.sort[0].dir,
                ];
            }
            if (req.body.state.sort[0].field == 'BoardName') {
                sort = [
                    { model: db.StudentAcademicYearMapping, as: 'StudentAcademicYearMapping' },
                    { model: db.Student, as: 'Student' },
                    { model: db.Board, as: 'Board' },
                    'Name',
                    req.body.state.sort[0].dir,
                ];
            }
        }

        if (req.body.customFilters.Name) {
            studentCond.push(
                studentCond.push(
                    Sequelize.where(
                        Sequelize.fn(
                            'concat',
                            Sequelize.col('StudentAcademicYearMapping.Student.FirstName'),
                            ' ',
                            Sequelize.col('StudentAcademicYearMapping.Student.LastName')
                        ),
                        {
                            $eq: req.body.customFilters.Name,
                        }
                    )
                )
            );
        }

        if (req.body.customFilters.LocationId) req.body.customFilters.LocationIds = [req.body.customFilters.LocationId];
        if (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0) {
            customFilter.push({ '$StudentAcademicYearMapping.Location.Id$': { $in: req.body.customFilters.LocationIds } });
        }

        if (req.body.customFilters.BoardId) req.body.customFilters.BoardIds = [req.body.customFilters.BoardId];
        if (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds.length > 0) {
            customFilter.push({ '$StudentAcademicYearMapping.Student.Board.Id$': { $in: req.body.customFilters.BoardIds } });
        }

        if (req.body.customFilters.ClassId) req.body.customFilters.ClassIds = [req.body.customFilters.ClassId];
        if (req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) {
            customFilter.push({ '$StudentAcademicYearMapping.Class.Id$': { $in: req.body.customFilters.ClassIds } });
        }

        if (req.body.customFilters.SectionId) req.body.customFilters.SectionIds = [req.body.customFilters.SectionId];
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
            sectionFiler.push({
                '$StudentAcademicYearMapping.StudentAcademicYearSectionMappings.SectionId$': { $in: req.body.customFilters.SectionIds },
            });
        }

        let responseData = await db.StudentReservationForm.findAndCountAll({
            where: {
                $and: [matchCond, filters, studentCond, customFilter],
            },
            attributes: [
                'Id',
                'DocumentJSON',
                'CreatedOn',
                'StudentAcademicYearMappingId',
                [
                    Sequelize.fn(
                        'CONCAT',
                        Sequelize.col('StudentAcademicYearMapping.Student.FirstName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.LastName')
                    ),
                    'StudentName',
                ],
                [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'RollNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
            ],
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMapping',
                    required: true,
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            as: 'Student',
                            attributes: [],
                            include: [
                                {
                                    model: db.Board,
                                    as: 'Board',
                                    attributes: [],
                                },
                            ],
                        },
                        {
                            model: db.Class,
                            as: 'Class',
                            attributes: [],
                        },
                        {
                            model: db.Location,
                            as: 'Location',
                            attributes: [],
                        },
                    ],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        responseData = JSON.parse(JSON.stringify(responseData));

        if (responseData.rows.length > 0) {
            const studentSections = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: responseData.rows.map((i) => i.StudentAcademicYearMappingId),
                },
                include: [
                    {
                        model: db.Section,
                        as: 'Section',
                        attributes: ['Id', 'Name'],
                    },
                ],
                raw: true,
            });
            responseData.rows.forEach((row) => {
                row.SectionName = studentSections
                    .filter((i) => i.StudentAcademicYearMappingId === row.StudentAcademicYearMappingId)
                    .map((i) => i['Section.Name'])
                    ?.join(', ');
                row.DocumentJSON = JSON.parse(row.DocumentJSON);
            });
        }
        auditLog.addAuditLogs(
            AuditModules.ReservationForm,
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

//Get Student Reservation Form By Id
exports.GetStudentReservationFormById = async function (req, res) {
    try {
        const responseData = await db.StudentReservationForm.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                StudentAcademicYearMappingId: Number(req.token.StudentAcademicYearMappingId),
                IsDeleted: false,
            },
            raw: true,
        });
        responseData.DocumentJSON = JSON.parse(responseData.DocumentJSON);

        auditLog.addAuditLogs(
            AuditModules.ReservationForm,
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

// bulk delete - Reservation Form
exports.BulkDeleteReservationForm = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, deleteReservationModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // delete SuperStar
        await db.StudentReservationForm.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.ReservationForm,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            null
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.STUDENT_RESERVATION_FORM_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
