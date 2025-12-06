const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const { Sequelize } = require('sequelize');
const moment = require('moment');
const notifications = require('../../constants/notifications.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const enums = require('../../enum.js');
const AuditModules = require('../../constants/AuditModules.js');

const superStarModel = {
    LocationId: 'required',
    BoardId: 'required',
    ClassId: 'required',
    SectionId: 'integer',
    StudentAcademicYearMappingId: 'integer',
    Month: 'required|integer',
};
const deleteStarModel = {
    DataToDelete: 'required|array|min:1',
    'DataToInsert.*': {
        Id: 'required|integer',
    },
};

exports.ManageSuperStar = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, superStarModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const currentDate = moment().format();

        let resMes, auditAction;
        var superTitle = '';
        if (req.body.Id) {
            var dataToUpdate = {
                Month: req.body.Month,
                LocationId: req.body.LocationId,
                BoardId: req.body.BoardId,
                ClassId: req.body.ClassId,
                StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
                SectionId: req.body.SectionId,
                IsDeleted: req.body.IsDeleted,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            };

            dataToUpdate.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.SuperStar.update(dataToUpdate, {
                where: {
                    Id: req.body.Id,
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
                transaction,
            });

            auditAction = dataToUpdate.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = dataToUpdate.IsDeleted ? constants.SUPERSTAR_DELETED : constants.SUPERSTAR_UPDATED;
            superTitle = req?.body?.SectionId ? 'Outstanding student of the Section' : 'Outstanding student of the Class';
        } else {
            const dataToCreate = {
                Month: req.body.Month,
                LocationId: req.body.LocationId,
                BoardId: req.body.BoardId,
                ClassId: req.body.ClassId,
                StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
                SectionId: req.body.SectionId,
                IsDeleted: req.body.IsDeleted,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                CreatedOn: currentDate,
                CreatedBy: req.token.UserId,
            };

            const dbSuperStar = await db.SuperStar.create(dataToCreate, { transaction });

            req.body.Id = dbSuperStar.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.SUPERSTAR_CREATED;
            superTitle = req?.body?.SectionId ? 'Outstanding student of the Section' : 'Outstanding student of the Class';
        }

        auditLog.addAuditLogs(
            AuditModules.Superstar,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );

        common.createNotification(
            req,
            {
                Title: notifications.Superstar.Title,
                Module: notifications.Superstar.Module,
                Description: common.replaceString(notifications.Superstar.Body, { '{{SuperTitle}}': superTitle }),
            },
            [],
            notifications.Superstar.Value,
            notifications.Superstar.UserRoles,
            [],
            [],
            [],
            [],
            [],
            [],
            [req.body.StudentAcademicYearMappingId]
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        return common.throwException(error, res);
    }
};

exports.GetAllSuperStar = async function (req, res) {
    try {
        let customFilters = [];
        let ClassFilter = [];
        let SectionFilter = [];
        let BoardFilter = [];
        let LocationFilter = [];
        let StudentFilter = [];

        // Month filter
        if (req.body.customFilters.Month) customFilters.push({ Month: req.body.customFilters.Month });

        // Location filter
        if (req.body.customFilters.LocationId) req.body.customFilters.LocationIds = [req.body.customFilters.LocationId];
        if (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0)
            LocationFilter.push({ Id: { $in: req.body.customFilters.LocationIds } });

        // Board filter
        if (req.body.customFilters.BoardId) req.body.customFilters.BoardIds = [req.body.customFilters.BoardId];
        if (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds.length > 0)
            BoardFilter.push({ Id: { $in: req.body.customFilters.BoardIds } });

        // Class filter
        if (req.body.customFilters.ClassId) req.body.customFilters.ClassIds = [req.body.customFilters.ClassId];
        if (req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0)
            ClassFilter.push({ Id: { $in: req.body.customFilters.ClassIds } });

        // Section filter
        if (req.body.customFilters.SectionId) req.body.customFilters.SectionIds = [req.body.customFilters.SectionId];
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0)
            SectionFilter.push({ Id: { $in: req.body.customFilters.SectionIds } });

        // // if student login
        // if (req.token.UserRoleId == enums.UserRole.Student.value) {
        //     // get student year mapping data
        //     let stuAcaYearMappingData = await db.StudentAcademicYearMapping.findOne({
        //         where: {
        //             StudentId: req.token.StudentId,
        //             AcademicYearId: Number(req.token.AcademicYearId),
        //         },
        //     });

        //     // add class filter for student
        //     StudentFilter.push({ Id: stuAcaYearMappingData.Id });
        // }
        // // if faculty login
        // else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
        //     // get class of faculty
        //     let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
        //     ClassFilter.push({
        //         Id: {
        //             $in: facultyClassIds,
        //         },
        //     });

        //     // get location of faculty
        //     let facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);
        //     LocationFilter.push({
        //         Id: {
        //             $in: facultyLocationIds,
        //         },
        //     });
        // }
        // // if admin login
        // else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
        //     // get location of admin
        //     let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
        //     LocationFilter.push({
        //         Id: {
        //             $in: adminLocationIds,
        //         },
        //     });
        // }

        // kendo filters and sort
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LocationName') {
                    LocationFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LocationName') {
                    BoardFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ClassName') {
                    ClassFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'SubjectName') {
                    SectionFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'FirstName') {
                    StudentFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LastName') {
                    StudentFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'LocationName') {
                sort = [{ model: db.Location }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'BoardName') {
                sort = [{ model: db.Board }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ClassName') {
                sort = [{ model: db.Class }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'SectionName') {
                sort = [{ model: db.Class }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'StudentName') {
                sort = [{ model: db.StudentAcademicYearMapping }, { model: db.Student }, 'FirstName', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.SuperStar.findAll({
            attributes: {
                include: [
                    [Sequelize.col('Location.Name'), 'LocationName'],
                    [Sequelize.col('Board.Name'), 'BoardName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Section.Name'), 'SectionName'],
                    [
                        Sequelize.fn(
                            'CONCAT',
                            Sequelize.col('StudentAcademicYearMapping.Student.FirstName'),
                            ' ',
                            Sequelize.col('StudentAcademicYearMapping.Student.LastName')
                        ),
                        'StudentName',
                    ],
                ],
            },
            where: {
                $and: [
                    { BranchId: Number(req.token.BranchId) },
                    { IsDeleted: false },
                    { AcademicYearId: Number(req.token.AcademicYearId) },
                    customFilters,
                    filters,
                ],
            },
            include: [
                {
                    model: db.Location,
                    as: 'Location',
                    attributes: ['Id', 'Name'],
                    where: { $and: LocationFilter },
                },
                {
                    model: db.Board,
                    as: 'Board',
                    attributes: ['Id', 'Name'],
                    where: { $and: BoardFilter },
                },
                {
                    model: db.Class,
                    as: 'Class',
                    attributes: ['Id', 'Name'],
                    where: { $and: ClassFilter },
                },

                {
                    model: db.Section,
                    as: 'Section',
                    attributes: ['Id', 'Name'],
                    required: SectionFilter.length > 0 ? true : false,
                    where: { $and: SectionFilter },
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMapping',
                    include: [
                        {
                            model: db.Student,
                            as: 'Student',
                            attributes: ['Id', 'FirstName', 'LastName', 'RollNo'],
                        },
                    ],
                    where: { $and: StudentFilter },
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        responseData = JSON.parse(JSON.stringify(responseData));
        auditLog.addAuditLogs(
            AuditModules.Superstar,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            null,
            false
        );
        return res.json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        return common.throwException(error, res);
    }
};

// bulk delete - SuperStar
exports.BulkDeleteSuperStar = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, deleteStarModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // delete SuperStar
        await db.SuperStar.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.Superstar,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            null
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.SUPERSTAR_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
