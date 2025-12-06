const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
var moment = require('moment');
const notifications = require('../../constants/notifications.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const manageModel = {
    IsGeneral: 'required|boolean',
    Remarks: 'required|string',
};

async function customValidation(body) {
    var isValidate = true,
        validationError = null;
    if (body.IsGeneral) {
        if (!body.IsForAll) {
            if (!body.ClassIds || body.ClassIds.length === 0) validationError = 'ClassIds is required';
            else if (!body.SectionIds || body.SectionIds.length === 0) validationError = 'SectionIds is required';
        }
    } else {
        if (!body.StudentAcademicYearMappingId) {
            validationError = 'StudentAcademicYearMappingId is required';
        } else if (!body.TreatmentDate) {
            validationError = 'TreatmentDate is required.';
        }
    }

    if (validationError) isValidate = false;

    return { isValidate, validationError };
}

// Manage ManageHealthAndMedical
exports.ManageHealthAndMedical = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        var resMes = '';
        let notificationAction = '';
        let notificationData = {
            Module: notifications.HealthAndMedical.Module,
            // Title: notifications.Survey.Title,
        };

        let { isValidate, validationError } = await validator(req.body, manageModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const cValidation = await customValidation(req.body);
        if (!cValidation.isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: cValidation.validationError,
            });
        }

        let objToManage = new Object({
            IsGeneral: req.body.IsGeneral,
            IsForAll: req.body.IsForAll || false,
            Remarks: req.body.Remarks,
            DocumentJSON: req.body.DocumentJSON ? JSON.stringify(req.body.DocumentJSON) : null,
            StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
            TreatmentDate: req.body.TreatmentDate,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted === true ? true : false;

            await db.HealthAndMedical.update(objToManage, {
                where: {
                    Id: req.body.Id,
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
                transaction,
            });

            resMes = objToManage.IsDeleted ? con.HEALTH_AND_MEDICAL_DELETED : con.HEALTH_AND_MEDICAL_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
        } else {
            resMes = con.HEALTH_AND_MEDICAL_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            const createRes = await db.HealthAndMedical.create(objToManage, { transaction });

            req.body.Id = createRes.Id;

            auditAction = enums.AuditAction.Created.key;
            notificationAction = 'added';
        }

        await createMapping(req.body, transaction);
        await transaction.commit();
        notificationData.Title = common.replaceString(notifications.HealthAndMedical.Title, { '{{Action}}': notificationAction });
        notificationData.Description = common.replaceString(notifications.HealthAndMedical.Body, { '{{Action}}': notificationAction });
        if (req.body.IsGeneral == true) {
            common.createNotification(
                req,
                notificationData,
                notifications.HealthAndMedical.Permissions,
                notifications.HealthAndMedical.Value, // Entity Name
                notifications.HealthAndMedical.UserRoles,
                [],
                [],
                req.body.IsForAll == true ? [] : req.body.ClassIds,
                req.body.IsForAll == true ? [] : req.body.SectionIds,
                [],
                [],
                []
            );
        } else {
            common.createNotification(
                req,
                notificationData,
                notifications.HealthAndMedical.Permissions,
                notifications.HealthAndMedical.Value, // Entity Name
                notifications.HealthAndMedical.UserRoles,
                [],
                [],
                [],
                [],
                [],
                [],
                [req.body.StudentAcademicYearMappingId]
            );
        }

        // Audit log
        auditLog.addAuditLogs(
            AuditModules.HealthAndMedical,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Remarks
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);

        return common.throwException(error, res);
    }
};

async function createMapping(body, transaction = null) {
    if (body.IsDeleted) return;
    await db.HealthAndMedicalClassMapping.destroy({
        where: {
            HealthAndMedicalId: body.Id,
        },
        transaction,
    });

    await db.HealthAndMedicalSectionMapping.destroy({
        where: {
            HealthAndMedicalId: body.Id,
        },
        transaction,
    });

    if (body.ClassIds && body.ClassIds.length > 0) {
        await db.HealthAndMedicalClassMapping.bulkCreate(
            body.ClassIds.map(
                (i) =>
                    new Object({
                        HealthAndMedicalId: body.Id,
                        ClassId: i,
                    })
            ),
            {
                transaction,
            }
        );
    }
    if (body.SectionIds && body.SectionIds.length > 0) {
        await db.HealthAndMedicalSectionMapping.bulkCreate(
            body.SectionIds.map(
                (i) =>
                    new Object({
                        HealthAndMedicalId: body.Id,
                        SectionId: i,
                    })
            ),
            {
                transaction,
            }
        );
    }
}

//Get all HealthAndMedical
// exports.GetAllHealthAndMedical = async function (req, res) {
//     try {
//         let responseData = await db.HealthAndMedical.findAndCountAll({
//             where: { IsDeleted: false },
//             order: [['CreatedOn', 'DESC']],
//             include: [
//                 {
//                     model: db.HealthAndMedicalClassMapping,
//                     as: 'HealthAndMedicalClassMappings',
//                     required: false,
//                     include: [
//                         {
//                             model: db.Class,
//                             as: 'Class',
//                             attributes: ['Id', 'Name'],
//                         },
//                     ],
//                 },
//                 {
//                     model: db.HealthAndMedicalSectionMapping,
//                     as: 'HealthAndMedicalSectionMappings',
//                     required: false,
//                     include: [
//                         {
//                             model: db.Section,
//                             as: 'Section',
//                             attributes: ['Id', 'Name'],
//                         },
//                     ],
//                 },
//                 {
//                     model: db.StudentAcademicYearMapping,
//                     as: 'StudentAcademicYearMapping',
//                     required: false,
//                     include: [
//                         {
//                             model: db.Student,
//                             as: 'Student',
//                             attributes: ['Id', 'FirstName','LastName'],
//                         },
//                     ],
//                 },
//             ],
//         });
//         responseData = JSON.parse(JSON.stringify(responseData));

//         responseData.count = responseData.rows.length;
//         responseData.rows.forEach((data) => {
//             data.ClassIds = [];
//             data.ClassNames = [];
//             data.SectionIds = [];
//             data.SectionNames = [];

//             if (data.HealthAndMedicalClassMappings)
//                 data.HealthAndMedicalClassMappings.forEach((i) => {
//                     data.ClassIds.push(i.ClassId);
//                     data.ClassNames.push(i?.Class?.Name);
//                 });

//             if (data.HealthAndMedicalSectionMappings)
//                 data.HealthAndMedicalSectionMappings.forEach((i) => {
//                     data.SectionIds.push(i.SectionId);
//                     data.SectionNames.push(i.Section.Name);
//                 });

//             if (data.DocumentJSON) data.DocumentJSON = JSON.parse(data.DocumentJSON);
//             data.ClassNames = data.ClassNames.join(',');
//             data.SectionNames = data.SectionNames.join(',');
//             data.StudentNames = data.StudentAcademicYearMapping && data.StudentAcademicYearMapping?.Student?.FirstName + ' ' + data.StudentAcademicYearMapping && data.StudentAcademicYearMapping?.Student?.LastName
//         });

//         return res.status(HttpStatusCode.OK).json({
//             data: responseData.rows,
//             total: responseData.count,
//         });
//     } catch (error) {
//         common.throwException(error, res);
//     }
// };

// old api
// exports.GetAllHealthAndMedical = async function (req, res) {
//     try {
//         // set filters
//         var studentCond = [];
//         var reportCond = {};
//         var sectionCond = [];
//         let isReportFilter = false;
//         let matchCond = {
//             IsDeleted: false,
//             BranchId: Number(req.token.BranchId),
//             AcademicYearId: Number(req.token.AcademicYearId),
//         };

//         // if admin login
//         // if (req.token.UserRoleId == enums.UserRole.Admin.value) {
//         //     isReportFilter = true;
//         //     let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
//         //     reportCond.push({ LocationId: { $in: adminLocationIds } });
//         // // } // if faculty login
//         //  if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
//         //     isReportFilter = true;
//         //     let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
//         //     reportCond.push({
//         //         $or: [
//         //             {
//         //                 // class and subject assigned
//         //                 $and: [
//         //                     {
//         //                         ClassId: {
//         //                             $in: facultyClassIds,
//         //                         },
//         //                     },
//         //                 ],
//         //             },
//         //             // class of class-teacher
//         //             {
//         //                 ClassId: req.token.ClassTeacherOfClassId,
//         //             },
//         //         ],
//         //     });
//         // }
//         // // if student login
//         // else if (req.token.UserRoleId == enums.UserRole.Student.value) {
//         //     studentCond.push({ StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId });
//         // }

//         let userFilter;

//         if (req.body.state.filter) {
//             let removeValFromIndex = [];
//             for (i = 0; i < req.body.state.filter.filters.length; i++) {
//                 if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'FirstName') {
//                     userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
//                     removeValFromIndex.push(i);
//                 }
//                 if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LastName') {
//                     // eslint-disable-next-line no-unused-vars
//                     userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
//                     removeValFromIndex.push(i);
//                 }
//             }
//             for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
//         }

//         let { filters, sort, page, pageSize } = common.getKendoObject(req);

//         // custom sort
//         if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
//             if (req.body.state.sort[0].field == 'StudentName') {
//                 sort = [
//                     // { model: db.StudentAcademicYearMapping, as: 'StudentAcademicYearMapping' },
//                     // { model: db.Student, as: 'Student' },
//                     // Sequelize.fn('concat', Sequelize.col('Student.FirstName'), ' ', Sequelize.col('Student.LastName')),
//                     Sequelize.literal(
//                         `concat([StudentAcademicYearMapping->Student].[FirstName],' ', [StudentAcademicYearMapping->Student].[LastName])`
//                     ),
//                     req.body.state.sort[0].dir,
//                 ];
//             }

//             if (req.body.state.sort[0].field == 'ClassName') {
//                 sort = [
//                     { model: db.HealthAndMedicalClassMapping, as: 'HealthAndMedicalClassMapping' },
//                     { model: db.Class, as: 'Class' },
//                     'Name',
//                     req.body.state.sort[0].dir,
//                 ];
//             }
//         }

//         if (req.body.customFilters.Name) {
//             studentCond.push(
//                 Sequelize.where(
//                     Sequelize.fn(
//                         'concat',
//                         Sequelize.col('StudentAcademicYearMapping.Student.FirstName'),
//                         ' ',
//                         Sequelize.col('StudentAcademicYearMapping.Student.LastName')
//                     ),
//                     {
//                         $eq: req.body.customFilters.Name,
//                     }
//                 )
//             );
//         }

//         if (req.body.customFilters.ClassId) {
//             isReportFilter = true;
//             reportCond.ClassId = req.body.customFilters.ClassId;
//         }
//         if (req.body.customFilters.SectionId) req.body.customFilters.SectionIds = [req.body.customFilters.SectionId];
//         if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
//             isReportFilter = true;
//             sectionCond.push({ SectionId: { $in: req.body.customFilters.SectionIds } });
//         }
//         if (req.body.customFilters.TreatMentDate) {
//             // eslint-disable-next-line no-unused-vars
//             isReportFilter = true;
//             matchCond.TreatMentDate = moment(new Date(req.body?.customFilters?.TreatMentDate)).format('YYYY-MM-DD');
//         }
//         let responseData = await db.HealthAndMedical.findAndCountAll({
//             where: {
//                 $and: [filters, matchCond],
//             },
//             include: [
//                 {
//                     model: db.HealthAndMedicalClassMapping,
//                     as: 'HealthAndMedicalClassMappings',
//                     required: false,
//                     where: {
//                         ...reportCond,
//                     },
//                     include: [
//                         {
//                             model: db.Class,
//                             as: 'Class',
//                             attributes: ['Id', 'Name'],
//                         },
//                     ],
//                 },
//                 {
//                     model: db.HealthAndMedicalSectionMapping,
//                     as: 'HealthAndMedicalSectionMappings',
//                     required: false,
//                     where: {
//                         $and: sectionCond,
//                     },
//                     include: [
//                         {
//                             model: db.Section,
//                             as: 'Section',
//                             attributes: ['Id', 'Name'],
//                         },
//                     ],
//                 },
//                 {
//                     model: db.StudentAcademicYearMapping,
//                     as: 'StudentAcademicYearMapping',
//                     required: false,
//                     include: [
//                         {
//                             model: db.Student,
//                             as: 'Student',
//                             attributes: ['Id', 'FirstName', 'LastName'],
//                         },
//                     ],
//                 },
//             ],
//             order: [sort],
//             offset: page,
//             limit: pageSize,
//         });
//         responseData = JSON.parse(JSON.stringify(responseData));

//         responseData.count = responseData.rows.length;
//         responseData.rows.forEach((data) => {
//             data.ClassIds = [];
//             data.ClassNames = [];
//             data.SectionIds = [];
//             data.SectionNames = [];

//             if (data.HealthAndMedicalClassMappings)
//                 data.HealthAndMedicalClassMappings.forEach((i) => {
//                     data.ClassIds.push(i.ClassId);
//                     data.ClassNames.push(i?.Class?.Name);
//                 });

//             if (data.HealthAndMedicalSectionMappings)
//                 data.HealthAndMedicalSectionMappings.forEach((i) => {
//                     data.SectionIds.push(i.SectionId);
//                     data.SectionNames.push(i.Section.Name);
//                 });

//             if (data.DocumentJSON) data.DocumentJSON = JSON.parse(data.DocumentJSON);
//             data.ClassNames = data.ClassNames.join(',');
//             data.SectionNames = data.SectionNames.join(',');
//             data.StudentName = null;
//             if (data.StudentAcademicYearMapping?.Student?.FirstName) {
//                 data.StudentName = data.StudentAcademicYearMapping?.Student?.FirstName;
//             }
//             if (data.StudentAcademicYearMapping?.Student?.LastName) {
//                 data.StudentName += ` ${data.StudentAcademicYearMapping?.Student?.LastName}`;
//             }
//         });

//         auditLog.addAuditLogs(
//             AuditModules.HealthAndMedical,
//             enums.AuditAction.Visited.key,
//             req.token.UserId,
//             req.token.BranchId,
//             req.token.FirstName + ' ' + req.token.LastName,
//             null,
//             null,
//             false
//         );
//         return res.status(HttpStatusCode.OK).json({
//             data: responseData.rows,
//             total: responseData.count,
//         });
//     } catch (error) {
//         common.throwException(error, res);
//     }
// };

exports.GetAllHealthAndMedical = async function (req, res) {
    try {
        // set filters
        var studentCond = [];
        var reportCond = {};
        var sectionCond = [];
        let isReportFilter = false;
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };

        // if admin login
        // if (req.token.UserRoleId == enums.UserRole.Admin.value) {
        //     isReportFilter = true;
        //     let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
        //     reportCond.push({ LocationId: { $in: adminLocationIds } });
        // // } // if faculty login
        //  if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
        //     isReportFilter = true;
        //     let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
        //     reportCond.push({
        //         $or: [
        //             {
        //                 // class and subject assigned
        //                 $and: [
        //                     {
        //                         ClassId: {
        //                             $in: facultyClassIds,
        //                         },
        //                     },
        //                 ],
        //             },
        //             // class of class-teacher
        //             {
        //                 ClassId: req.token.ClassTeacherOfClassId,
        //             },
        //         ],
        //     });
        // }
        // // if student login
        // else if (req.token.UserRoleId == enums.UserRole.Student.value) {
        //     studentCond.push({ StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId });
        // }

        let userFilter;

        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'FirstName') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LastName') {
                    // eslint-disable-next-line no-unused-vars
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        // custom sort
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'StudentName') {
                sort = [
                    // { model: db.StudentAcademicYearMapping, as: 'StudentAcademicYearMapping' },
                    // { model: db.Student, as: 'Student' },
                    // Sequelize.fn('concat', Sequelize.col('Student.FirstName'), ' ', Sequelize.col('Student.LastName')),
                    Sequelize.literal(
                        `concat([StudentAcademicYearMapping->Student].[FirstName],' ', [StudentAcademicYearMapping->Student].[LastName])`
                    ),
                    req.body.state.sort[0].dir,
                ];
            }

            if (req.body.state.sort[0].field == 'ClassName') {
                sort = [
                    { model: db.HealthAndMedicalClassMapping, as: 'HealthAndMedicalClassMapping' },
                    { model: db.Class, as: 'Class' },
                    'Name',
                    req.body.state.sort[0].dir,
                ];
            }
        }

        if (req.body.customFilters.Name) {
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
            );
        }

        if (req.body.customFilters.ClassId) {
            isReportFilter = true;
            reportCond.ClassId = req.body.customFilters.ClassId;
        }
        if (req.body.customFilters.SectionId) req.body.customFilters.SectionIds = [req.body.customFilters.SectionId];
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
            isReportFilter = true;
            sectionCond.push({ SectionId: { $in: req.body.customFilters.SectionIds } });
        }
        if (req.body.customFilters.TreatMentDate) {
            // eslint-disable-next-line no-unused-vars
            isReportFilter = true;
            matchCond.TreatMentDate = moment(new Date(req.body?.customFilters?.TreatMentDate)).format('YYYY-MM-DD');
        }
        let responseData = await db.HealthAndMedical.findAndCountAll({
            where: {
                $and: [filters, matchCond],
            },
            include: [
                {
                    model: db.HealthAndMedicalClassMapping,
                    as: 'HealthAndMedicalClassMappings',
                    required: false,
                    where: {
                        ...reportCond,
                    },
                    include: [
                        {
                            model: db.Class,
                            as: 'Class',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
                {
                    model: db.HealthAndMedicalSectionMapping,
                    as: 'HealthAndMedicalSectionMappings',
                    required: false,
                    where: {
                        $and: sectionCond,
                    },
                    include: [
                        {
                            model: db.Section,
                            as: 'Section',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMapping',
                    required: false,
                    include: [
                        {
                            model: db.Student,
                            as: 'Student',
                            attributes: ['Id', 'FirstName', 'LastName'],
                        },
                    ],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        responseData = JSON.parse(JSON.stringify(responseData));

        let classId = req.token.ClassId;

        let sectionIds = req.token.SectionIds;

        if (req.token.StudentUserId) {
            classId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);

            sectionIds = await common.getStudentSectionIds(req.token.StudentAcademicYearMappingId);
        }

        if (req.token.UserRoleId === enums.UserRole.Student.value) {
            responseData.rows = responseData.rows.filter((data) => {
                const isForGeneral = data.IsGeneral === true && data.IsForAll === true && data.StudentAcademicYearMappingId == null;

                const isForClass =
                    data.IsGeneral === true &&
                    data.IsForAll === false &&
                    data.StudentAcademicYearMappingId == null &&
                    classId &&
                    Array.isArray(sectionIds) &&
                    Array.isArray(data.HealthAndMedicalClassMappings) &&
                    data.HealthAndMedicalClassMappings.some((classMapping) => {
                        const classMatches = classMapping.ClassId === classId;

                        if (!classMatches) return false;

                        const sectionMappings = data.HealthAndMedicalSectionMappings;

                        if (!Array.isArray(sectionMappings) || sectionMappings.length === 0) {
                            return true;
                        }

                        return sectionMappings.some((sectionMapping) => sectionIds.includes(sectionMapping.SectionId));
                    });

                const isStudentSpecific = data.StudentAcademicYearMappingId === req.token.StudentAcademicYearMappingId;

                return isForGeneral || isForClass || isStudentSpecific;
            });
        }

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.ClassIds = [];
            data.ClassNames = [];
            data.SectionIds = [];
            data.SectionNames = [];

            if (data.HealthAndMedicalClassMappings)
                data.HealthAndMedicalClassMappings.forEach((i) => {
                    data.ClassIds.push(i.ClassId);
                    data.ClassNames.push(i?.Class?.Name);
                });

            if (data.HealthAndMedicalSectionMappings)
                data.HealthAndMedicalSectionMappings.forEach((i) => {
                    data.SectionIds.push(i.SectionId);
                    data.SectionNames.push(i.Section.Name);
                });

            if (data.DocumentJSON) data.DocumentJSON = JSON.parse(data.DocumentJSON);
            data.ClassNames = data.ClassNames.join(',');
            data.SectionNames = data.SectionNames.join(',');
            data.StudentName = null;
            if (data.StudentAcademicYearMapping?.Student?.FirstName) {
                data.StudentName = data.StudentAcademicYearMapping?.Student?.FirstName;
            }
            if (data.StudentAcademicYearMapping?.Student?.LastName) {
                data.StudentName += ` ${data.StudentAcademicYearMapping?.Student?.LastName}`;
            }
        });

        auditLog.addAuditLogs(
            AuditModules.HealthAndMedical,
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

//Get HealthAndMedical By Id
exports.GetHealthAndMedicalById = async function (req, res) {
    try {
        var responseData = await db.HealthAndMedical.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.HealthAndMedicalClassMapping,
                    as: 'HealthAndMedicalClassMappings',
                    required: false,
                    include: [
                        {
                            model: db.Class,
                            as: 'Class',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
                {
                    model: db.HealthAndMedicalSectionMapping,
                    as: 'HealthAndMedicalSectionMappings',
                    required: false,
                    include: [
                        {
                            model: db.Section,
                            as: 'Section',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
            ],
        });
        responseData = JSON.parse(JSON.stringify(responseData));

        responseData.ClassIds = [];
        responseData.ClassNames = [];
        responseData.SectionIds = [];
        responseData.SectionNames = [];

        if (responseData.HealthAndMedicalClassMappings)
            responseData.HealthAndMedicalClassMappings.forEach((i) => {
                responseData.ClassIds.push(i.ClassId);
                responseData.ClassNames.push(i.Class.Name);
            });

        if (responseData.HealthAndMedicalSectionMappings)
            responseData.HealthAndMedicalSectionMappings.forEach((i) => {
                responseData.SectionIds.push(i.SectionId);
                responseData.SectionNames.push(i.Section.Name);
            });

        if (responseData.DocumentJSON) responseData.DocumentJSON = JSON.parse(responseData.DocumentJSON);

        responseData.ClassNames = responseData.ClassNames.join(',');
        responseData.SectionNames = responseData.SectionNames.join(',');

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
