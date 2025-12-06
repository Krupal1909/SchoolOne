const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const ptmModel = {
    Topic: 'required',
};

// create, update and delete - Ptm
exports.ManagePtm = async function (req, res) {
    try {
        let notificationAction = 'scheduled';
        let notificationData = {
            Title: notifications.PTM.Title,
            Module: notifications.PTM.Module,
        };
        // validate request data
        let { isValidate, validationError } = await validator(req.body, ptmModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let ptmStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_PTM);
        let ptmScheduledStatusId = ptmStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_SCHEDULED).StatusId;

        let dbClassSectionMapping = await db.ClassSectionMapping.findAll({
            where: {
                ClassId: { $in: req.body.ClassIds },
                SectionId: { $in: req.body.SectionIds },
            },
            raw: true,
            nest: true,
        });
        req.body.ClassSectionMappingIds = dbClassSectionMapping.map((i) => i.Id);
        // create object from request data
        let objToManage = new Object({
            Topic: req.body.Topic,
            Description: req.body.Description,
            Date: req.body.Date,
            StartTime: req.body.StartTime,
            EndTime: req.body.EndTime,
            OrganizerUserId: req.token.UserId,
            WorkFlowStatusId: req.body.WorkFlowStatusId ?? ptmScheduledStatusId,
        });

        // it will update existing record
        let resMes, auditAction;
        let ptmDate = await common.getFromFormat(objToManage.Date, 'dd/mm/yyyy');
        let ptmStartTime = await common.convertTimFormatFrom24To12(objToManage.StartTime);

        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            await db.Ptm.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            await updateMappingEntries(req, res);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.PTM_DELETED : con.PTM_UPDATED;

            // notification

            notificationData.EntityId = req.body.Id;

            notificationAction = objToManage.IsDeleted ? 'cancelled' : 'rescheduled';
        }

        // it will create new record
        else {
            objToManage.BranchId = Number(req.token.BranchId);
            objToManage.AcademicYearId = Number(req.token.AcademicYearId);
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbPtm = await db.Ptm.create(objToManage);
            req.body.PtmId = dbPtm.Id;
            await updateMappingEntries(req, res);

            auditAction = enums.AuditAction.Created.key;
            resMes = con.PTM_CREATED;
            notificationData.EntityId = dbPtm.Id;
        }

        const ptmSchedule = `on ${ptmStartTime}, ${ptmDate}`;
        notificationData.Title = common.replaceString(notifications.PTM.Title, { '{{Action}}': notificationAction });
        notificationData.Description = common.replaceString(notifications.PTM.Body, {
            '{{Action}}': notificationAction,
            '{{Date}}': req.body.IsDeleted ? '' : ptmSchedule,
        });

        common.createNotification(
            req,
            notificationData,
            notifications.PTM.Permissions,
            notifications.PTM.Value,
            notifications.PTM.UserRoles,
            [],
            [],
            [],
            req.body.ClassIds,
            req.body.SectionIds,
            [],
            req.body.StudentAcademicYearMappingIds
        );

        auditLog.addAuditLogs(
            AuditModules.PTM,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Topic
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function updateMappingEntries(req, res) {
    try {
        // if edit
        if (req.body.Id) {
            // CLASS SECTION MAPPING
            // destroy old mapping entries
            await db.PtmClassSectionMapping.destroy({
                where: {
                    PtmId: req.body.Id,
                },
            });

            // STUDENT
            // destroy old mapping entries
            await db.PtmStudentMapping.destroy({
                where: {
                    PtmId: req.body.Id,
                },
            });
        }

        // create class section mapping entries
        let classSectionMappingToCreate = req.body.ClassSectionMappingIds.map(
            (e) =>
                new Object({
                    ClassSectionMappingId: e,
                    PtmId: req.body.Id ?? req.body.PtmId,
                })
        );
        // create student mapping entries
        let studentAcademicYearMappingToCreate = req.body.StudentAcademicYearMappingIds.map(
            (e) =>
                new Object({
                    StudentAcademicYearMappingId: e,
                    PtmId: req.body.Id ?? req.body.PtmId,
                })
        );

        if (classSectionMappingToCreate.length > 0) await db.PtmClassSectionMapping.bulkCreate(classSectionMappingToCreate);
        if (studentAcademicYearMappingToCreate.length > 0) await db.PtmStudentMapping.bulkCreate(studentAcademicYearMappingToCreate);

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all Ptm
exports.GetAllPtm = async function (req, res) {
    try {
        let workFlowStatusFilter;
        let userFilter;
        let customFilters = [];

        // kendo filters
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'WorkFlowStatus') {
                    workFlowStatusFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'OrganizerFirstName') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'OrganizerLastName') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        // kendo filters set
        let { filters, sort, page, pageSize } = await common.getKendoObject(req);

        // kendo sort
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'WorkFlowStatus') {
                sort = [{ model: db.WorkFlowStatus, as: 'WorkFlowStatusIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'OrganizerFirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'OrganizerLastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.Ptm.findAndCountAll({
            where: {
                $and: [
                    { BranchId: Number(req.token.BranchId) },
                    { AcademicYearId: Number(req.token.AcademicYearId) },
                    { IsDeleted: false },
                    filters,
                    customFilters,
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('OrganizerUserIdData.FirstName'), 'OrganizerFirstName'],
                    [Sequelize.literal('OrganizerUserIdData.LastName'), 'OrganizerLastName'],
                    [Sequelize.literal('OrganizerUserIdData.UserRoleId'), 'OrganizerUserRoleId'],
                ],
            },
            include: [
                {
                    model: db.WorkFlowStatus,
                    as: 'WorkFlowStatusIdData',
                    attributes: [],
                    required: workFlowStatusFilter ? true : false,
                    where: workFlowStatusFilter,
                },
                {
                    model: db.User,
                    as: 'OrganizerUserIdData',
                    attributes: [],
                    required: userFilter ? true : false,
                    where: userFilter,
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        // add mapping data
        let dbPtmStudentMapping = await db.PtmStudentMapping.findAll({
            where: { PtmId: { $in: responseData.rows.map((e) => e.dataValues.Id) } },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                ],
            },
        });
        let dbPtmClassSectionMapping = await db.PtmClassSectionMapping.findAll({
            where: { PtmId: { $in: responseData.rows.map((e) => e.dataValues.Id) } },
            include: [
                {
                    model: db.ClassSectionMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Class,
                            attributes: [],
                        },
                        {
                            model: db.Section,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('ClassSectionMapping.Class.Id'), 'ClassId'],
                    [Sequelize.col('ClassSectionMapping.Class.Name'), 'ClassName'],
                    [Sequelize.col('ClassSectionMapping.Section.Id'), 'SectionId'],
                    [Sequelize.col('ClassSectionMapping.Section.Name'), 'SectionName'],
                ],
            },
        });

        // set mapping data
        // responseData.rows.forEach((data) => {
        //     data.dataValues.StudentNames = dbPtmStudentMapping
        //         .filter((e) => e.PtmId == data.Id)
        //         .map((e) => e.dataValues.StudentFirstName + ' ' + e.dataValues.StudentLastName)
        //         .join(', ');
        //     data.dataValues.ClassNames = [
        //         ...new Set(dbPtmClassSectionMapping.filter((e) => e.PtmId == data.Id).map((e) => e.dataValues.ClassName)),
        //     ].join(', ');
        //     data.dataValues.SectionNames = [
        //         ...new Set(dbPtmClassSectionMapping.filter((e) => e.PtmId == data.Id).map((e) => e.dataValues.SectionName)),
        //     ].join(', ');
        //     data.dataValues.ClassIds = [
        //         ...new Set(dbPtmClassSectionMapping.filter((e) => e.PtmId == data.Id).map((e) => e.dataValues.ClassId)),
        //     ];
        //     data.dataValues.SectionIds = [
        //         ...new Set(dbPtmClassSectionMapping.filter((e) => e.PtmId == data.Id).map((e) => e.dataValues.SectionId)),
        //     ];
        //     data.dataValues.StudentAcademicYearMappingIds = dbPtmStudentMapping
        //         .filter((e) => e.PtmId == data.Id)
        //         .map((e) => e.dataValues.StudentAcademicYearMappingId);
        // });
        responseData.rows.forEach((data) => {
            data.dataValues.StudentNames = dbPtmStudentMapping
                .filter((e) => e.PtmId == data.Id)
                .map((e) => {
                    const firstName = e.dataValues.StudentFirstName || '';
                    const lastName = e.dataValues.StudentLastName || '';
                    const fullName = `${firstName} ${lastName}`.trim();
                    return fullName !== '' ? fullName : null;
                })
                .filter((name) => name !== null)
                .join(', ');


            data.dataValues.ClassNames = [
                ...new Set(
                    dbPtmClassSectionMapping
                        .filter((e) => e.PtmId == data.Id)
                        .map((e) => e.dataValues.ClassName)
                ),
            ].join(', ');

            data.dataValues.SectionNames = [
                ...new Set(
                    dbPtmClassSectionMapping
                        .filter((e) => e.PtmId == data.Id)
                        .map((e) => e.dataValues.SectionName)
                ),
            ].join(', ');

            data.dataValues.ClassIds = [
                ...new Set(
                    dbPtmClassSectionMapping
                        .filter((e) => e.PtmId == data.Id)
                        .map((e) => e.dataValues.ClassId)
                ),
            ];

            data.dataValues.SectionIds = [
                ...new Set(
                    dbPtmClassSectionMapping
                        .filter((e) => e.PtmId == data.Id)
                        .map((e) => e.dataValues.SectionId)
                ),
            ];

            data.dataValues.StudentAcademicYearMappingIds = dbPtmStudentMapping
                .filter((e) => e.PtmId == data.Id)
                .map((e) => e.dataValues.StudentAcademicYearMappingId);
        });

        // Filter only relevant PTMs for student
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            responseData.rows = responseData.rows.filter((data) =>
                data.dataValues.StudentAcademicYearMappingIds.includes(req.token.StudentAcademicYearMappingId)
            );
            responseData.count = responseData.rows.length;
        }


        auditLog.addAuditLogs(
            AuditModules.PTM,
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

// get Ptm by Id
exports.GetPtmById = async function (req, res) {
    try {
        let responseData = await db.Ptm.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('OrganizerUserIdData.FirstName'), 'FacultyFirstName'],
                    [Sequelize.literal('OrganizerUserIdData.LastName'), 'FacultyLastName'],
                    [Sequelize.literal('OrganizerUserIdData.UserRoleId'), 'FacultyUserRoleId'],
                ],
            },
            include: [
                {
                    model: db.WorkFlowStatus,
                    as: 'WorkFlowStatusIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'OrganizerUserIdData',
                    attributes: [],
                },
            ],
        });

        // add mapping data
        let dbPtmStudentMapping = await db.PtmStudentMapping.findAll({
            where: { PtmId: responseData.Id },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                ],
            },
        });
        responseData.dataValues.StudentAcademicYearMappingIds = dbPtmStudentMapping.map((e) => e.StudentAcademicYearMappingId);
        responseData.dataValues.OldStudentAcademicYearMappingIds = dbPtmStudentMapping.map((e) => e.StudentAcademicYearMappingId);

        let dbPtmClassSectionMapping = await db.PtmClassSectionMapping.findAll({
            where: { PtmId: responseData.Id },
            include: [
                {
                    model: db.ClassSectionMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Class,
                            attributes: [],
                        },
                        {
                            model: db.Section,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('ClassSectionMapping.Class.Name'), 'ClassName'],
                    [Sequelize.col('ClassSectionMapping.Section.Name'), 'SectionName'],
                    [Sequelize.col('ClassSectionMapping.Section.Id'), 'SectionId'],
                    [Sequelize.col('ClassSectionMapping.Class.Id'), 'ClassId'],
                ],
            },
            raw: true,
        });
        responseData.dataValues.ClassSectionMappingIds = dbPtmClassSectionMapping.map((e) => e.ClassSectionMappingId);
        responseData.dataValues.OldClassSectionMappingIds = dbPtmClassSectionMapping.map((e) => e.ClassSectionMappingId);
        responseData.dataValues.ClassIds = [
            ...new Set(dbPtmClassSectionMapping.map((e) => e.ClassId))
        ];
        responseData.dataValues.SectionIds = dbPtmClassSectionMapping.map((e) => e.SectionId);

        auditLog.addAuditLogs(
            AuditModules.PTM,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Topic,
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

exports.getMyPTM = async function (req, res) {
    try {
        var whereCondition = {};
        if (req?.token?.StudentAcademicYearMappingId) {
            whereCondition.StudentAcademicYearMappingId = req.token.StudentAcademicYearMappingId;
        }
        const responseData = await db.Ptm.findAll({
            where: {
                IsDeleted: false,
                AcademicYearId: req.token.AcademicYearId,
                Date: { $gte: new Date() },
            },
            include: [
                {
                    model: db.PtmStudentMapping,
                    attributes: [],
                    where: {
                        ...whereCondition
                    },
                    // where: {
                    //     StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                    // },
                },
            ],
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
