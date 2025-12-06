const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const common = require('../../utilities/common-function.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const moment = require('moment');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const healthReportModel = {
    LocationId: 'required',
    BoardIds: 'required|array|min:1',
    'BoardIds.*': 'integer',
    ClassId: 'required',
    SectionId: 'required',
    Month: 'required|integer',
    DataToInsert: 'required|array|min:1',
    'DataToInsert.*': {
        Height: 'required|string',
        Weight: 'required|string',
        remarks: 'nullable|string',
    },
};

const updateReportModel = {
    Id: 'required|integer',
    Height: 'required|string',
    Weight: 'required|string',
    remarks: 'nullable|string',
};

const deleteReportModel = {
    DataToDelete: 'required|array|min:1',
    'DataToDelete.*': {
        Id: 'required|integer',
    },
};

// get users for filter
exports.GetUsersForMonthlyHealthReport = async function (req, res) {
    try {
        let studentData = [];
        // get user details
        let matchCond = {
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
            UserRoleId: enums.UserRole.Student.value,
        };

        // set student filter
        let studentMatchCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            IsDeleted: false,
            IsActive: true,
        };
        if (req.body.ClassId) studentMatchCond.ClassId = req.body.ClassId;
        if (req.body.LocationId) studentMatchCond.LocationId = req.body.LocationId;

        // board filter
        let studentFilter = {
            IsInActive: false,
        };
        if (req.body.BoardIds) {
            studentFilter.BoardId = { $in: req.body.BoardIds };
        }

        // get students
        let dbStudentYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: studentMatchCond,
            include: [
                {
                    model: db.Student,
                    as: 'StudentIdData',
                    attributes: ['Id', 'FatherName', 'SchoolSrNo', 'RollNo'],
                    required: studentFilter ? true : false,
                    where: studentFilter,
                },
            ],
            attributes: {
                include: [[Sequelize.literal('StudentIdData.UserId'), 'StudentUserId']],
            },
        });

        // section filter
        if (req.body.SectionId) {
            let studentSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: { $in: dbStudentYearMapping.map((e) => e.dataValues.Id) },
                    SectionId: req.body.SectionId,
                },
            });
            dbStudentYearMapping = dbStudentYearMapping.filter((e) =>
                studentSectionMappingData.map((f) => f.StudentAcademicYearMappingId).includes(e.dataValues.Id)
            );
        }

        // // subject filter
        // if (req.body.SubjectId) {
        //     let studentSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
        //         where: {
        //             StudentAcademicYearMappingId: { $in: dbStudentYearMapping.map((e) => e.dataValues.Id) },
        //             SubjectId: req.body.SubjectId,
        //         },
        //     });
        //     dbStudentYearMapping = dbStudentYearMapping.filter((e) =>
        //         studentSubjectMappingData.map((f) => f.StudentAcademicYearMappingId).includes(e.dataValues.Id)
        //     );
        // }

        // set student's UserId
        let uniqueStudentUserIds = [...new Set(dbStudentYearMapping.map((e) => e.dataValues.StudentUserId))];
        matchCond.Id = { $in: uniqueStudentUserIds };
        studentData = [...studentData, ...dbStudentYearMapping];

        const dbMonthlyHealthReport = await db.MonthlyHealthReport.findOne({
            where: {
                ClassId: req.body.ClassId,
                SectionId: req?.body?.SectionId ? req?.body?.SectionId : null,
                LocationId: req.body.LocationId,
                Month: req.body.Month,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            include: [
                {
                    model: db.MonthlyHealthReportBoardMapping,
                    as: 'MonthlyHealthReportBoardMappings',
                    where: {
                        BoardId: { $in: req.body.BoardIds },
                    },
                },
            ],
        });

        var dbStudentMonthlyReport = [];
        if (dbMonthlyHealthReport) {
            dbStudentMonthlyReport = await db.MonthlyHealthReportStudentMapping.findAll({
                where: {
                    MonthlyHealthReportId: dbMonthlyHealthReport.Id,
                    IsDeleted: false,
                },
                raw: true,
            });
        }

        // get user detail
        let responseData = await db.User.findAll({
            where: matchCond,
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
            ],
            attributes: ['Id', 'FirstName', 'LastName'],
            order: [['FirstName', 'ASC']],
        });
        responseData = JSON.parse(JSON.stringify(responseData));

        responseData.forEach((user) => {
            let student = studentData.find((e) => e.dataValues.StudentUserId === user.Id);
            user.StudentId = student ? student.StudentId : null;
            user.StudentAcademicYearMappingId = student ? student.Id : null;
            user.FatherName = student ? student?.StudentIdData?.FatherName : null;
            user.SchoolSrNo = student ? student?.StudentIdData?.SchoolSrNo : null;
            user.RollNo = student ? student?.StudentIdData?.RollNo : null;

            const studentReport = dbStudentMonthlyReport.find((i) => i.StudentAcademicYearMappingId === student.Id);
            if (studentReport) {
                user.Academic = studentReport.Academic;
                user.AcademicScore = studentReport.AcademicScore;
                user.Attitude = studentReport.Attitude;
                user.AttitudeScore = studentReport.AttitudeScore;
                user.Skill = studentReport.Skill;
                user.SkillScore = studentReport.SkillScore;
                user.Feedback = studentReport.Feedback;
                user.Height = studentReport.Height;
                user.Weight = studentReport.Weight;
                user.Remarks = studentReport.Remarks;
            }
        });

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Insert HealthReport
exports.InsertHealthReport = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, healthReportModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let currentDate = moment().format();

        var dbMonthlyHealthReport = await db.MonthlyHealthReport.findOne({
            where: {
                ClassId: req.body.ClassId,
                SectionId: req?.body?.SectionId ? req?.body?.SectionId : null,
                LocationId: req.body.LocationId,
                Month: req.body.Month,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            include: [
                {
                    model: db.MonthlyHealthReportBoardMapping,
                    as: 'MonthlyHealthReportBoardMappings',
                    where: {
                        BoardId: { $in: req.body.BoardIds },
                    },
                },
            ],
        });
        if (dbMonthlyHealthReport) {
            dbMonthlyHealthReport.set({
                UpdatedOn: currentDate,
                UpdatedBy: req.token.UserId,
            });

            await dbMonthlyHealthReport.save({
                transaction,
            });
        }

        let dataToUpdate = [];
        let dataToCreate = [];
        var dbStudentMonthlyReport = [];
        if (dbMonthlyHealthReport) {
            dbStudentMonthlyReport = await db.MonthlyHealthReportStudentMapping.findAll({
                where: {
                    MonthlyHealthReportId: dbMonthlyHealthReport.Id,
                    IsDeleted: false,
                    // BranchId: Number(req.token.BranchId),
                    // AcademicYearId: Number(req.token.AcademicYearId),
                },
                raw: true,
            });
        }

        if (!dbMonthlyHealthReport) {
            dbMonthlyHealthReport = await db.MonthlyHealthReport.create(
                {
                    ClassId: req.body.ClassId,
                    SectionId: req.body.SectionId,
                    LocationId: req.body.LocationId,
                    Month: req.body.Month,
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                    MonthlyHealthReportBoardMappings: req.body.BoardIds.map(
                        (board) =>
                            new Object({
                                BoardId: board,
                            })
                    ),
                    CreatedOn: currentDate,
                    CreatedBy: req.token.UserId,
                },
                {
                    include: [
                        {
                            model: db.MonthlyHealthReportBoardMapping,
                            as: 'MonthlyHealthReportBoardMappings',
                        },
                    ],
                    transaction,
                }
            );
        }

        req.body.DataToInsert.forEach((rd) => {
            const studentReport = dbStudentMonthlyReport.find(
                (smr) => smr.StudentAcademicYearMappingId === rd.StudentAcademicYearMappingId
            );

            const rpData = {
                StudentAcademicYearMappingId: rd.StudentAcademicYearMappingId,
                Remarks: rd.Remarks,
                Height: rd.Height,
                Weight: rd.Weight,
            };
            if (studentReport) {
                dataToUpdate.push({
                    Id: studentReport.Id,
                    StudentAcademicYearMappingId: studentReport.StudentAcademicYearMappingId,
                    UpdatedOn: currentDate,
                    UpdatedBy: req.token.UserId,
                    ...rpData,
                });
            } else {
                dataToCreate.push({
                    ...rpData,
                    MonthlyHealthReportId: dbMonthlyHealthReport.Id,
                    CreatedOn: currentDate,
                    CreatedBy: req.token.UserId,
                });
            }
        });

        await db.MonthlyHealthReportStudentMapping.bulkCreate(dataToCreate, {
            transaction,
        });

        let PromiseArray = dataToUpdate.map((row) => {
            return db.MonthlyHealthReportStudentMapping.update(row, {
                where: {
                    Id: row.Id,
                    MonthlyHealthReportId: dbMonthlyHealthReport.Id,
                },
                transaction,
            });
        });

        await Promise.all(PromiseArray);
        // notification
        common.createNotification(
            req,
            {
                Title: notifications.MonthlyHealthReport.Title,
                Description: notifications.MonthlyHealthReport.Body,
                Module: notifications.MonthlyHealthReport.Module,
            },
            notifications.MonthlyHealthReport.Permissions,
            notifications.MonthlyHealthReport.Value,
            notifications.MonthlyHealthReport.UserRoles,
            [],
            req.body.BoardIds,
            [req.body.LocationId],
            [req.body.ClassId],
            [req.body.SectionId],
            [],
            []
        );

        auditLog.addAuditLogs(
            AuditModules.MonthlyHealthReport,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: con.MONTHLY_HEALTH_REPORT_ADDED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        return common.throwException(error, res);
    }
};

// get all Health Report for listing and dropdown
exports.GetAllHealthReport = async function (req, res) {
    try {
        // set filters
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };
        var studentCond = [];

        let reportCond = [
            {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        ];
        let isReportFilter = false;

        // if admin login
        if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            isReportFilter = true;
            let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
            reportCond.push({ LocationId: { $in: adminLocationIds } });
        }
        // if faculty login
        else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            isReportFilter = true;
            let facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);
            reportCond.push({ LocationId: { $in: facultyLocationIds } });
            let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
            reportCond.push({
                $or: [
                    {
                        // class and subject assigned
                        $and: [
                            {
                                ClassId: {
                                    $in: facultyClassIds,
                                },
                            },
                        ],
                    },
                    // class of class-teacher
                    {
                        ClassId: req.token.ClassTeacherOfClassId,
                    },
                ],
            });
        }
        // if student login
        else if (req.token.UserRoleId == enums.UserRole.Student.value) {
            studentCond.push({ StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId });
        }

        let userFilter;
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'FirstName') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LastName') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        // custom sort
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'FirstName') {
                sort = [
                    { model: db.StudentAcademicYearMapping, as: 'StudentAcademicYearMappingIdData' },
                    { model: db.Student, as: 'StudentIdData' },
                    { model: db.User, as: 'UserIdData' },
                    'FirstName',
                    req.body.state.sort[0].dir,
                ];
            } else if (req.body.state.sort[0].field == 'LastName') {
                sort = [
                    { model: db.StudentAcademicYearMapping, as: 'StudentAcademicYearMappingIdData' },
                    { model: db.Student, as: 'StudentIdData' },
                    { model: db.User, as: 'UserIdData' },
                    'LastName',
                    req.body.state.sort[0].dir,
                ];
            }
        }

        if (req.body.customFilters.ClassId) req.body.customFilters.ClassIds = [req.body.customFilters.ClassId];
        if (req.body.customFilters.ClassIds  && req.body.customFilters.ClassIds > 0) {
            isReportFilter = true;
            reportCond.push({ ClassId: {$in : req.body.customFilters.ClassIds} });
        }
        if (req.body.customFilters.Month) {
            isReportFilter = true;
            reportCond.push({ Month: req.body.customFilters.Month });
        }
        if (req.body.customFilters.LocationId) req.body.customFilters.LocationIds = [req.body.customFilters.LocationId];
        if (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds > 0) {
            isReportFilter = true;
            reportCond.push({ LocationId:{$in: req.body.customFilters.LocationIds} });
        }
        if (req.body.customFilters.SectionId) req.body.customFilters.SectionIds = [req.body.customFilters.SectionId];
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds > 0) {
            // eslint-disable-next-line no-unused-vars
            isReportFilter = true;
            reportCond.push({ SectionId: {$in : req.body.customFilters.SectionIds} });
        }
        var userIdCond = {}


        if (req.body.customFilters.BoardId) req.body.customFilters.BoardIds = [req.body.customFilters.BoardId];
        if (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds > 0) {
            let dbBoardStudents = await db.Student.findAll({
                where: {
                    IsDeleted: false,
                    IsStudentLeft: false,
                    BoardId: { $in: req.body.customFilters.BoardIds },
                },
                attributes: ['UserId'],
            });

            // userIdCond.Id = { $in: dbBoardStudents.map((e) => e.UserId) };
        }

        // get details
        let responseData = await db.MonthlyHealthReportStudentMapping.findAndCountAll({
            where: {
                IsDeleted: false,
                $and: [filters, studentCond],
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMappingIdData.StudentIdData.UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.StudentIdData.UserIdData.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.StudentIdData.RollNo'), 'RollNo'],
                    [Sequelize.col('MonthlyHealthReport.Month'), 'Month'],
                    [Sequelize.col('MonthlyHealthReport.ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('MonthlyHealthReport.SectionIdData.Name'), 'SectionName'],
                    [Sequelize.col('MonthlyHealthReport.Location.Name'), 'LocationName'],
                ],
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            as: 'StudentIdData',
                            attributes: [],
                            include: [
                                {
                                    model: db.User,
                                    as: 'UserIdData',
                                    attributes: [],
                                    where: { ...userFilter, ...userIdCond },
                                    required: userFilter ? true : false,
                                },
                            ],
                        },
                    ],
                },
                {
                    model: db.MonthlyHealthReport,
                    as: 'MonthlyHealthReport',
                    attributes: [],
                    required: true,
                    where: { $and: reportCond, ...matchCond },
                    include: [
                        {
                            model: db.Class,
                            as: 'ClassIdData',
                            attributes: [],
                        },
                        {
                            model: db.Section,
                            as: 'SectionIdData',
                            attributes: [],
                        },
                        {
                            model: db.Location,
                            attributes: [],
                        },
                        ...(req.token?.StudentAcademicYearMappingId
                            ? []
                            : [
                                  {
                                      model: db.MonthlyHealthReportBoardMapping,
                                      attributes: [],
                                      where: {
                                          BoardId: {
                                              [Sequelize.Op.in]: req.body.customFilters.BoardIds,
                                          },
                                      },
                                      required: req.body?.customFilters?.BoardIds?.length > 0 ? true : false,
                                  },
                              ]),
                    ],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        // get board mapping data
        let dbMonthlyStudyReportBoardMapping = await db.MonthlyHealthReportBoardMapping.findAll({
            where: {
                MonthlyHealthReportId: { $in: responseData.rows.map((e) => e.MonthlyHealthReportId) },
            },
            include: [
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Board.Name'), 'BoardName']],
            },
        });

        // set board data
        responseData.rows.forEach((data) => {
            if (data.dataValues.Date) {
                data.dataValues.Date =
                    data.dataValues.Date.substring(8, 11) +
                    '-' +
                    data.dataValues.Date.substring(5, 8) +
                    data.dataValues.Date.substring(0, 4);
            }

            data.dataValues.BoardIds = dbMonthlyStudyReportBoardMapping
                .filter((e) => e.MonthlyHealthReportId == data.MonthlyHealthReportId)
                .map((e) => e.BoardId);
            data.dataValues.BoardNames = dbMonthlyStudyReportBoardMapping
                .filter((e) => e.MonthlyHealthReportId == data.MonthlyHealthReportId)
                .map((e) => e.dataValues.BoardName)
                .join(', ');
        });

        auditLog.addAuditLogs(
            AuditModules.MonthlyHealthReport,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // save grid filters
        common.saveGridFilters(con.GRID_STUDY_REPORTS, req.body, req.token.UserId);

        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.UpdateHealthReport = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, updateReportModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        const dbMonthlyHealthReportStudentMapping = db.MonthlyHealthReportStudentMapping.findOne({
            where: {
                Id: req.body.Id,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.MonthlyHealthReport,
                    as: 'MonthlyHealthReport',
                    where: {
                        BranchId: Number(req.token.BranchId),
                        AcademicYearId: Number(req.token.AcademicYearId),
                    },
                },
            ],
        });

        if (!dbMonthlyHealthReportStudentMapping) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.MONTHLY_HEALTH_REPORT_NOT_FOUND,
            });
        }

        dbMonthlyHealthReportStudentMapping.set({
            Remarks: req.body.Remarks,
            Height: req.body.Height,
            Weight: req.body.Weight,
        });

        await dbMonthlyHealthReportStudentMapping.save();

        return res.json({
            status: HttpStatusCode.OK,
            data: con.MONTHLY_HEALTH_REPORT_UPDATED,
        });
    } catch (error) {
        return common.throwException(error, res);
    }
};

// bulk delete
exports.BulkDeleteHealthReport = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, deleteReportModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        await db.MonthlyHealthReportStudentMapping.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.MonthlyHealthReport,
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
