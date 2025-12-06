const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
var moment = require('moment');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const medicationAdministrationModel = {
    Message: 'required',
};

// Manage MedicationAdministration
exports.ManageMedicationAdministration = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, medicationAdministrationModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // if (!req.token.StudentAcademicYearMappingId) {
        //     return res.json({
        //         status: HttpStatusCode.BAD_REQUEST,
        //         data: 'Student Academic Year Not Found',
        //     });
        // }
        let objToManage = new Object({
            Message: req.body.Message,
            StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId ? Number(req.token.StudentAcademicYearMappingId) : null,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.MedicationAdministration.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.IDEA_CATEGORY_DELETED : con.IDEA_CATEGORY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.IDEA_CATEGORY_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.MedicationAdministration.create(objToManage);

            auditAction = enums.AuditAction.Created.key;

            // notification
            let notificationData = {
                Module: notifications.MedicalAdministrator.Module,
                Title: notifications.MedicalAdministrator.Title,
                Description: notifications.MedicalAdministrator.Body,
            };
            common.createNotification(
                req,
                notificationData,
                [],
                notifications.MedicalAdministrator.Value, // Entity Name
                notifications.MedicalAdministrator.UserRoles,
                [],
                [],
                [],
                [],
                [],
                [],
                []
            );
        }

        // Audit log
        auditLog.addAuditLogs(
            AuditModules.MedicalAdministration,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Message
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all MedicationAdministration
exports.GetAllMedicationAdministration = async function (req, res) {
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
                    Sequelize.literal(
                        `concat([StudentAcademicYearMapping->Student].[FirstName],' ', [StudentAcademicYearMapping->Student].[LastName])`
                    ),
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
        if (req.body.customFilters.LocationIds.length > 0) {
            customFilter.push({ '$StudentAcademicYearMapping.Location.Id$': { $in: req.body.customFilters.LocationIds } });
        }

        if (req.body.customFilters.BoardId) req.body.customFilters.BoardIds = [req.body.customFilters.BoardId];
        if (req.body.customFilters.BoardIds.length > 0) {
            customFilter.push({ '$StudentAcademicYearMapping.Student.Board.Id$': { $in: req.body.customFilters.BoardIds } });
        }

        if (req.body.customFilters.ClassId) req.body.customFilters.ClassIds = [req.body.customFilters.ClassId];
        if (req.body.customFilters?.ClassIds?.length > 0) {
            customFilter.push({ '$StudentAcademicYearMapping.Class.Id$': { $in: req.body.customFilters.ClassIds } });
        }

        if (req.body.customFilters.SectionId) req.body.customFilters.SectionIds = [req.body.customFilters.SectionId];
        if (req.body.customFilters.SectionIds.length > 0) {
            sectionFiler.push({
                '$StudentAcademicYearMapping.StudentAcademicYearSectionMappings.SectionId$': { $in: req.body.customFilters.SectionIds },
            });
        }

        let responseData = await db.MedicationAdministration.findAndCountAll({
            where: {
                $and: [matchCond, filters, studentCond, customFilter],
            },
            attributes: [
                'Id',
                'Message',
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
            });
        }

        auditLog.addAuditLogs(
            AuditModules.MedicalAdministration,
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

//Get MedicationAdministration By Id
exports.GetMedicationAdministrationById = async function (req, res) {
    try {
        const responseData = await db.MedicationAdministration.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                StudentAcademicYearMappingId: Number(req.token.StudentAcademicYearMappingId),
                IsDeleted: false,
            },
            raw: true,
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk delete
exports.BulkDeleteMedicalAdministration = async function (req, res) {
    try {
        await db.MedicationAdministration.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.MedicalAdministration,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: con.MONTHLY_HEALTH_REPORT_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
