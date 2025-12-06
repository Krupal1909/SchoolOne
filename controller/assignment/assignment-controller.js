var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const excelJS = require('exceljs');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const awsS3 = require('../../utilities/aws-s3');
const db = require('../../models');
var con = require('../../constant');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const notifications = require('../../constants/notifications.js');
const { Op } = require('sequelize');

const AssignmentModal = {
    CategoryId: 'required',
    ClassId: 'required',
    SubjectId: 'required',
    DueDate: 'required',
};

// Get New Assignment Number
exports.GetNewAssignmentNumber = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let newNumber = await common.getNewNumberBasedOnDbRecords(con.TABLE_Assignment, 'AssignmentNo', Number(req.token.BranchId));
        if (!newNumber) newNumber = 'Assignment-1';
        return res.json({
            status: HttpStatusCode.OK,
            data: { AssignmentNo: newNumber },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//manage Assignment
exports.ManageAssignment = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, AssignmentModal);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        var notificationAction = '';
        let newNumber = await common.getNewNumberBasedOnDbRecords(con.TABLE_Assignment, 'AssignmentNo', Number(req.token.BranchId));
        if (!newNumber) newNumber = 'Assignment-1';

        let notificationData = {
            Module: notifications.Assignment.Module,
        };
        let objToManage = new Object({
            Name: req.body.Name,
            CategoryId: req.body.CategoryId,
            AssignmentNo: req.body.Id ? req.body.AssignmentNo : newNumber,
            Title: req.body.Title,
            ClassId: req.body.ClassId,
            SubjectId: req.body.SubjectId,
            LocationId: req.body.LocationId,
            IsForSpecificStudent: req.body.IsForSpecificStudent,
            StudentCount: req.body.StudentCount || 0,
            Introduction: req.body.Introduction,
            Task: req.body.Task,
            Submission: req.body.Submission,
            Deadline: req.body.Deadline,
            Assessment: req.body.Assessment,
            DueDate: req.body.DueDate,
            AttachmentsJson: JSON.stringify(req.body.AttachmentsJson),
            ScoreOutOf: req.body.ScoreOutOf,
            Visibility: req.body.Visibility,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            CreatedOn: req.body.CreatedOn, // CreatedOn = Assigned Date Of Assignment
        });
        let resMes = '';
        let auditAction = '';

        let classIds = [];
        let sectionIds = [];
        var userIds = [];

        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = con.ASSIGNMENT_DELETED;
            else resMes = con.ASSIGNMENT_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Assignment.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            await updateMappingEntries(req.body, res);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            notificationAction = objToManage.IsDeleted ? 'Deleted' : 'Updated';
            sectionIds = typeof req.body.SectionIds == 'string' ? JSON.parse(req.body.SectionIds) : req.body.SectionIds;
            let studentIds =
                typeof req.body.StudentIds == 'string' && req.body.StudentIds != '[]'
                    ? JSON.parse(req.body.StudentIds)
                    : req.body.StudentIds;

            let studentUserIds = [];
            if (studentIds && req.body.StudentIds != '[]') {
                studentUserIds = await common.getStudentUserIds(studentIds);
            }

            classIds = studentUserIds.length > 0 ? null : [req.body.ClassId];
            sectionIds = studentUserIds.length > 0 ? null : sectionIds;
            userIds = studentUserIds;

            (notificationData.Title = common.replaceString(notifications.Assignment.Title, { '{{Action}}': notificationAction })),
                (notificationData.Description = common.replaceString(notifications.Assignment.Body, {
                    '{{Title}}': objToManage.Title,
                    '{{newNumber}}': newNumber,
                    '{{Action}}': notificationAction,
                }));
            notificationData.EntityId = req.body.Id;
        } else {
            resMes = con.ASSIGNMENT_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedAt = moment().format(); // CreatedAt = Assignment Created Date
            let dbAssignment = await db.Assignment.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
            notificationAction = "Created"
            let studentUserIds = [];
            if (req.body.StudentIds) {
                studentUserIds = await common.getStudentUserIds(req.body.StudentIds);
            }

            // eslint-disable-next-line no-unused-vars
            classIds = req.body.StudentIds ? null : [req.body.ClassId];
            // eslint-disable-next-line no-unused-vars
            sectionIds = req.body.StudentIds ? null : req.body.SectionIds;
            userIds = studentUserIds;

            req.body.AssignmentId = dbAssignment.Id;
            await updateMappingEntries(req.body, res);

            (notificationData.Title = common.replaceString(notifications.Assignment.Title, { '{{Action}}': notificationAction })),
                (notificationData.Description = common.replaceString(notifications.Assignment.Body, {
                    '{{Title}}': req.body.Title,
                    '{{newNumber}}': newNumber,
                    '{{Action}}': notificationAction,
                })),
                (notificationData.EntityId = dbAssignment.Id);

            // notification
        }
        common.createNotification(
            req,
            notificationData,
            notifications.Assignment.Permissions,
            notifications.Assignment.Value,
            notifications.Assignment.UserRoles,
            req.body.IsForSpecificStudent == true ? userIds : [],
            req.body.BoardIds,
            [req.body.LocationId],
            [req.body.ClassId],
            req.body.SectionIds,
            [req.body.SubjectId]
        );
        auditLog.addAuditLogs(
            AuditModules.Assignment,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function updateMappingEntries(reqBody, res) {
    try {
        // if assignment deleted
        if (reqBody.IsDeleted) {
            return true;
        }

        // destroy section mapping which deleted
        if (reqBody.Id) {
            reqBody.SectionIdsRemoved = reqBody.OldSectionIds.filter((e) => !reqBody.SectionIds.includes(e.SectionId));
            await db.AssignmentSectionMapping.destroy({
                where: {
                    AssignmentId: reqBody.Id,
                    SectionId: { $in: reqBody.SectionIdsRemoved },
                },
            });
            reqBody.SectionIds = reqBody.SectionIds.filter((e) => !reqBody.OldSectionIds.map((f) => f.SectionId).includes(e));
        }
        // create section mapping entries
        let sectionDataToInsert = reqBody.SectionIds.map(
            (m) =>
                new Object({
                    AssignmentId: reqBody.Id ?? reqBody.AssignmentId,
                    SectionId: m,
                })
        );
        await db.AssignmentSectionMapping.bulkCreate(sectionDataToInsert);

        // destroy board mapping which deleted
        if (reqBody.Id) {
            reqBody.BoardIdsRemoved = reqBody.OldBoardIds.filter((e) => !reqBody.BoardIds.includes(e.BoardId));
            await db.AssignmentBoardMapping.destroy({
                where: {
                    AssignmentId: reqBody.Id,
                    BoardId: { $in: reqBody.BoardIdsRemoved },
                },
            });
            reqBody.BoardIds = reqBody.BoardIds.filter((e) => !reqBody.OldBoardIds.map((f) => f.BoardId).includes(e));
        }
        // create board mapping entries
        let boardDataToInsert = reqBody.BoardIds.map(
            (m) =>
                new Object({
                    AssignmentId: reqBody.Id ?? reqBody.AssignmentId,
                    BoardId: m,
                })
        );
        await db.AssignmentBoardMapping.bulkCreate(boardDataToInsert);

        // destroy student mapping which deleted
        if (!reqBody.StudentIds) reqBody.StudentIds = [];
        if (reqBody.Id) {
            reqBody.StudentIdsRemoved = reqBody.OldStudentIds.filter((e) => !reqBody.StudentIds.includes(e.StudentId));
            await db.AssignmentStudentMapping.destroy({
                where: {
                    AssignmentId: reqBody.Id,
                    StudentAcademicYearMappingId: { $in: reqBody.StudentIdsRemoved },
                },
            });
            reqBody.StudentIds = reqBody.StudentIds.filter((e) => !reqBody.OldStudentIds.map((f) => f.StudentId).includes(e));
        }
        // create student mapping entries
        let studentDataToInsert = reqBody.StudentIds.map(
            (m) =>
                new Object({
                    AssignmentId: reqBody.Id ?? reqBody.AssignmentId,
                    StudentAcademicYearMappingId: m,
                })
        );
        if (reqBody.IsForSpecificStudent) {
            await db.AssignmentStudentMapping.bulkCreate(studentDataToInsert);
        } else {
            await db.AssignmentStudentMapping.destroy({
                where: {
                    AssignmentId: reqBody.Id ?? reqBody.AssignmentId,
                },
            });
        }

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

//get Assignment by id
exports.GetAssignmentById = async function (req, res) {
    try {
        let responseData = await db.Assignment.findOne({
            where: {
                Id: Number(req.params.assignmentId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('SubjectIdData.Name'), 'SubjectName'],
                    [Sequelize.literal('CategoryIdData.Name'), 'CategoryName'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'CreatedByFirstName'],
                    [Sequelize.literal('CreatedByData.LastName'), 'CreatedByLastName'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.AssignmentType,
                    as: 'CategoryIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
            ],
        });

        // get section data
        responseData.dataValues.SectionData = await db.AssignmentSectionMapping.findAll({
            where: {
                AssignmentId: Number(req.params.assignmentId),
            },
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
        });
        responseData.dataValues.SectionIds = responseData.dataValues.SectionData.map((e) => e.SectionId);
        responseData.dataValues.OldSectionIds = responseData.dataValues.SectionData.map((e) => e.SectionId);

        // get student data
        responseData.dataValues.StudentData = await db.AssignmentStudentMapping.findAll({
            where: {
                AssignmentId: Number(req.params.assignmentId),
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                ],
            },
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
        });
        responseData.dataValues.StudentIds = responseData.dataValues.StudentData.map((e) => e.StudentAcademicYearMappingId);
        responseData.dataValues.OldStudentIds = responseData.dataValues.StudentData.map((e) => e.StudentAcademicYearMappingId);

        // get assignment board mapping data
        responseData.dataValues.BoardData = await db.AssignmentBoardMapping.findAll({
            where: {
                AssignmentId: Number(req.params.assignmentId),
            },
            attributes: {
                include: [[Sequelize.literal('BoardIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Board,
                    as: 'BoardIdData',
                    attributes: [],
                },
            ],
        });
        responseData.dataValues.BoardIds = responseData.dataValues.BoardData.map((e) => e.BoardId);
        responseData.dataValues.OldBoardIds = responseData.dataValues.BoardData.map((e) => e.BoardId);
        auditLog.addAuditLogs(
            AuditModules.Assignment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Title,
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

//get Assignment
exports.GetAllAssignment = async function (req, res) {
    try {
        let customFilters = [];
        let assignmentCategoryFilter = [];
        let createdByFilter = [];
        let classFilter = [];
        let subjectFilter;
        let locationFilter = [];
        let facultyLocationIds = [];

        // custom filters
        if (req.body.customFilters.ClassId) customFilters.push({ ClassId: req.body.customFilters.ClassId });
        if (req.body.customFilters.LocationId) customFilters.push({ LocationId: req.body.customFilters.LocationId });
        if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0)
            customFilters.push({ SubjectId: { $in: req.body.customFilters.SubjectIds } });
        if (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds.length > 0) {
            let dbAssBoardMappingData = await db.AssignmentBoardMapping.findAll({
                where: { BoardId: { $in: req.body.customFilters.BoardIds } },
            });
            customFilters.push({ Id: { $in: dbAssBoardMappingData.map((e) => e.AssignmentId) } });
        }
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
            let dbAssSectionMappingData = await db.AssignmentSectionMapping.findAll({
                where: { SectionId: { $in: req.body.customFilters.SectionIds } },
            });
            customFilters.push({ Id: { $in: dbAssSectionMappingData.map((e) => e.AssignmentId) } });
        }

        // if student login
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            // get student year mapping data
            let stuAcaYearMappingData = await db.StudentAcademicYearMapping.findOne({
                where: {
                    StudentId: req.token.StudentId,
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });
            // add class filter for student
            customFilters.push({ ClassId: stuAcaYearMappingData.ClassId }, { Visibility: true });
            // add location filter for student
            customFilters.push({ LocationId: stuAcaYearMappingData.LocationId });

            // get student subject mapping
            let stuAcaYearSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
                },
            });
            // add subject filter for student
            customFilters.push({ SubjectId: { $in: stuAcaYearSubjectMappingData.map((e) => e.SubjectId) } });

            // get student section mapping
            let stuAcaYearSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
                },
            });
            // get assignment section data
            let assignmentSectionMappingData = await db.AssignmentSectionMapping.findAll({
                where: {
                    SectionId: { $in: stuAcaYearSectionMappingData.map((e) => e.SectionId) },
                },
                include: [
                    {
                        model: db.Assignment,
                        attributes: [],
                        where: {
                            ClassId: stuAcaYearMappingData.ClassId,
                        },
                    },
                ],
            });
            // add section filter for student
            let sectionAssignmentFilter = { Id: { $in: assignmentSectionMappingData.map((e) => e.AssignmentId) } };

            // get assignment student data
            let assignmentStudentMappingData = await db.AssignmentStudentMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
                },
            });
            // add section filter for student
            customFilters.push({
                $and: [
                    {
                        $or: [{ Id: { $in: assignmentStudentMappingData.map((e) => e.AssignmentId) } }, { IsForSpecificStudent: false }],
                    },
                    sectionAssignmentFilter,
                ],
            });
        }
        // if faculty login
        else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            // get class of faculty
            let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
            // get subject of faculty
            let facultySubjectIds = await common.getFacultySubjectIds(req.token.FacultyId);
            // apply filter for faculty
            customFilters.push({
                $or: [
                    {
                        // class and subject assigned
                        $and: [
                            {
                                ClassId: {
                                    $in: facultyClassIds,
                                },
                            },
                            {
                                SubjectId: {
                                    $in: facultySubjectIds,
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

            // get location of faculty
            facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);
            // apply location filter for faculty
            customFilters.push({
                LocationId: {
                    $in: facultyLocationIds,
                },
            });
        }
        // if admin login
        else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            // get location of admin
            let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
            // apply location filter for admin
            customFilters.push({
                LocationId: {
                    $in: adminLocationIds,
                },
            });
        }

        // kendo filters and sort
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'CategoryName') {
                    assignmentCategoryFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'CreatedByFirstName') {
                    createdByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LocationName') {
                    locationFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ClassName') {
                    classFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'SubjectName') {
                    subjectFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'CategoryName') {
                sort = [{ model: db.AssignmentCategory, as: 'CategoryIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'CreatedByFirstName') {
                sort = [{ model: db.User, as: 'CreatedByData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'LocationName') {
                sort = [{ model: db.Location }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ClassName') {
                sort = [{ model: db.Location, as: 'ClassIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'SubjectName') {
                sort = [{ model: db.Location, as: 'SubjectIdData' }, 'Name', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.Assignment.findAndCountAll({
            where: {
                $and: [
                    { BranchId: Number(req.token.BranchId) },
                    { IsDeleted: false },
                    { AcademicYearId: Number(req.token.AcademicYearId) },
                    customFilters,
                    filters,
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('SubjectIdData.Name'), 'SubjectName'],
                    [Sequelize.literal('CategoryIdData.Name'), 'CategoryName'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'CreatedByFirstName'],
                    [Sequelize.literal('CreatedByData.LastName'), 'CreatedByLastName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: ['Id'],
                    where: classFilter,
                },
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: ['Id'],
                    required: subjectFilter ? true : false,
                    where: subjectFilter,
                },
                {
                    model: db.AssignmentType,
                    as: 'CategoryIdData',
                    attributes: ['Id'],
                    where: assignmentCategoryFilter,
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                    where: createdByFilter,
                },
                {
                    model: db.Location,
                    attributes: [],
                    where: locationFilter,
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        let assignmentSubmissionCond = {
            BranchId: Number(req.token.BranchId),
            IsOverWritten: false,
        };

        // if student login
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            assignmentSubmissionCond.StudentAcademicYearMappingId = req.token.StudentAcademicYearMappingId;
        }
        let dbAssignmentSubmission = await db.AssignmentSubmission.findAll({
            where: assignmentSubmissionCond,
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    required: facultyLocationIds.length > 0 ? true : false,
                    where: { LocationId: { $in: facultyLocationIds } },
                },
            ],
        });

        // get section data
        let dbAssignmentSectionMapping = await db.AssignmentSectionMapping.findAll({
            where: {
                AssignmentId: { $in: responseData.rows.map((e) => e.Id) },
            },
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
        });

        // get board data
        let dbAssignmentBoardMapping = await db.AssignmentBoardMapping.findAll({
            where: {
                AssignmentId: { $in: responseData.rows.map((e) => e.Id) },
            },
            attributes: {
                include: [[Sequelize.col('Board.Name'), 'BoardName']],
            },
            include: [
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
        });

        // get student data
        let dbAssignmentStudentMapping = await db.AssignmentStudentMapping.findAll({
            where: {
                AssignmentId: { $in: responseData.rows.map((e) => e.Id) },
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                ],
            },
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
        });

        responseData.rows.forEach((data) => {
            let sectionData = dbAssignmentSectionMapping.filter((e) => e.AssignmentId == data.Id);
            data.dataValues.SectionIds = sectionData.map((e) => e.SectionId);
            data.dataValues.OldSectionIds = data.dataValues.SectionIds;
            data.dataValues.SectionNames = sectionData.map((e) => e.dataValues.SectionName).join(', ');

            let boardData = dbAssignmentBoardMapping.filter((e) => e.AssignmentId == data.Id);
            data.dataValues.BoardIds = boardData.map((e) => e.BoardId);
            data.dataValues.OldBoardIds = data.dataValues.BoardIds;
            data.dataValues.BoardNames = boardData.map((e) => e.dataValues.BoardName).join(', ');

            let studentData = dbAssignmentStudentMapping.filter((e) => e.AssignmentId == data.Id);
            data.dataValues.StudentIds = studentData.map((e) => e.StudentAcademicYearMappingId);
            data.dataValues.OldStudentIds = data.dataValues.StudentIds;
            data.dataValues.StudentNames = studentData
                .map((e) => e.dataValues.StudentFirstName + ' ' + e.dataValues.StudentFirstName)
                .join(', ');

            data.dataValues.PublishCount = dbAssignmentSubmission.filter(
                (ele) => ele.IsPublish && data.dataValues.Id == ele.AssignmentId
            ).length;
            data.dataValues.EvaluatedCount = dbAssignmentSubmission.filter(
                (ele) => ele.IsDraft && data.dataValues.Id == ele.AssignmentId
            ).length;
            data.dataValues.NewSubmissionCount = dbAssignmentSubmission.filter(
                (ele) => ele.IsNewSubmission && data.dataValues.Id == ele.AssignmentId
            ).length;
            if (req.token.UserRoleId == enums.UserRole.Student.value) {
                let dbAssignmentSubmitted = dbAssignmentSubmission.find((ele) => data.dataValues.Id == ele.AssignmentId);
                data.dataValues.IsSubmitted = dbAssignmentSubmitted ? true : false;
                data.dataValues.SubmissionList = dbAssignmentSubmission.filter((ele) => data.dataValues.Id == ele.AssignmentId);
                if (dbAssignmentSubmitted) {
                    data.dataValues.Score = dbAssignmentSubmitted.Score;
                    data.dataValues.Feedback = dbAssignmentSubmitted.Feedback;
                    data.dataValues.WorkFlowStatusId = dbAssignmentSubmitted.WorkFlowStatusId;
                }
            }
        });
        auditLog.addAuditLogs(
            AuditModules.Assignment,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // save grid filters
        common.saveGridFilters(con.GRID_ASSIGNMENT, req.body, req.token.UserId);

        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Assignment for Drop-down
exports.GetAllAssignmentName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let matchCond = {
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            IsDeleted: false,
        };

        // set filters
        if (req.body.ClassId) {
            matchCond.ClassId = req.body.ClassId;
        }
        if (req.body.SubjectId) {
            matchCond.SubjectId = req.body.SubjectId;
        } else if (req.body.SubjectIds) {
            matchCond.SubjectId = { $in: req.body.SubjectIds };
        }
        if (req.body.LocationId) {
            matchCond.LocationId = req.body.LocationId;
        }
        if (req.body.AssignmentTypeId) {
            matchCond.CategoryId = req.body.AssignmentTypeId;
        }
        // get attendance section mapping
        let attendanceIdsToInclude = [];
        if (req.body.SectionId) {
            let assignmentSectionMappingData = await db.AssignmentSectionMapping.findAll({
                where: {
                    SectionId: req.body.SectionId,
                },
                include: [
                    {
                        model: db.Assignment,
                        required: true,
                        where: {
                            BranchId: Number(req.token.BranchId),
                            AcademicYearId: Number(req.token.AcademicYearId),
                            IsDeleted: false,
                        },
                    },
                ],
            });
            attendanceIdsToInclude = assignmentSectionMappingData.map((e) => e.AssignmentId);
        }
        // get attendance board mapping
        if (req.body.BoardIds) {
            let assignmentBoardMappingData = await db.AssignmentBoardMapping.findAll({
                where: {
                    BoardId: { $in: req.body.BoardIds },
                },
                include: [
                    {
                        model: db.Assignment,
                        required: true,
                        where: {
                            BranchId: Number(req.token.BranchId),
                            AcademicYearId: Number(req.token.AcademicYearId),
                            IsDeleted: false,
                        },
                    },
                ],
            });
            if (req.body.SectionId) {
                attendanceIdsToInclude = await common.getSameValuesFromArrays([
                    attendanceIdsToInclude,
                    assignmentBoardMappingData.map((e) => e.AssignmentId),
                ]);
            } else {
                attendanceIdsToInclude = assignmentBoardMappingData.map((e) => e.AssignmentId);
            }
        }

        // set attendance Id Filter
        if (req.body.SectionId && req.body.BoardIds) {
            matchCond.Id = { $in: attendanceIdsToInclude };
        }

        // get all assignment
        let responseData = await db.Assignment.findAll({
            where: matchCond,
            attributes: ['Id', 'Title'],
            order: [['Title', 'ASC']],
        });
        return res.json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get students for assignment remark
exports.GetStudentsForAssignmentRemark = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let stuAcaYearMappingCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            IsActive: true,
            IsDeleted: false,
        };

        // get assignment details
        let dbAssignment = await db.Assignment.findOne({
            where: {
                Id: req.body.AssignmentId,
            },
        });
        let dbAssignmentSectionMapping = await db.AssignmentSectionMapping.findAll({
            where: {
                AssignmentId: req.body.AssignmentId,
            },
        });
        let assignmentSectionIds = dbAssignmentSectionMapping.map((e) => e.SectionId);
        let dbAssignmentBoardMapping = await db.AssignmentBoardMapping.findAll({
            where: {
                AssignmentId: req.body.AssignmentId,
            },
        });
        let assignmentBoardIds = dbAssignmentBoardMapping.map((e) => e.BoardId);

        // get students
        stuAcaYearMappingCond.ClassId = dbAssignment.ClassId;
        stuAcaYearMappingCond.LocationId = dbAssignment.LocationId;
        let sectionIds = await common.getSameValuesFromArrays([assignmentSectionIds, [req.body.SectionId]]);
        let boardIds = await common.getSameValuesFromArrays([assignmentBoardIds, req.body.BoardIds || []]);

        // get student academic year subject mapping
        let stuAcaYearSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
            where: { SubjectId: dbAssignment.SubjectId },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: stuAcaYearMappingCond,
                },
            ],
        });
        // get student academic year section mapping
        let stuAcaYearSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
            where: { SectionId: { $in: sectionIds } },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: stuAcaYearMappingCond,
                },
            ],
        });

        if (stuAcaYearSubjectMappingData.length > 0 && stuAcaYearSectionMappingData.length > 0) {
            stuAcaYearMappingCond.Id = {
                $in: await common.getSameValuesFromArrays([
                    stuAcaYearSubjectMappingData.map((e) => e.StudentAcademicYearMappingId),
                    stuAcaYearSectionMappingData.map((e) => e.StudentAcademicYearMappingId),
                ]),
            };
        }

        // get student academic year mapping
        let responseData = await db.StudentAcademicYearMapping.findAll({
            where: stuAcaYearMappingCond,
            include: [
                {
                    model: db.Student,
                    required: true,
                    where: {
                        BoardId: { $in: boardIds },
                        IsDeleted: false,
                        IsStudentLeft: false,
                        // IsInActive: false,
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.FirstName'), 'FirstName'],
                    [Sequelize.col('Student.LastName'), 'LastName'],
                ],
            },
            order: [[{ model: db.Student }, 'FirstName', 'ASC']],
        });

        // get student assignment submission data
        let studentAssignmentSubmitted = [];
        if (responseData.length > 0) {
            studentAssignmentSubmitted = await db.AssignmentSubmission.findAll({
                where: {
                    StudentAcademicYearMappingId: { $in: responseData.map((e) => e.Id) },
                    AssignmentId: req.body.AssignmentId,
                },
            });
        }

        // set submitted assignment data to student
        responseData.forEach((data) => {
            let assignmentSubmitted = studentAssignmentSubmitted.find((e) => e.StudentAcademicYearMappingId == data.Id);
            data.dataValues.AssignmentId = req.body.AssignmentId;
            data.dataValues.AssignmentSubmissionId = assignmentSubmitted ? assignmentSubmitted.Id : null;
            data.dataValues.Score = assignmentSubmitted ? assignmentSubmitted.Score : null;
            data.dataValues.Feedback = assignmentSubmitted ? assignmentSubmitted.Feedback : null;
            data.dataValues.WorkFlowStatusId = assignmentSubmitted ? assignmentSubmitted.WorkFlowStatusId : null;
        });

        return res.json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// insert Assignment remark
exports.BulkInsertAssignmentRemark = async function (req, res) {
    try {
        // set data to insert
        let dataToInsert = [];
        let currentDate = await common.getDate();
        await req.body.forEach(async (data) => {
            if (data.AssignmentSubmissionId) {
                await db.AssignmentSubmission.update(
                    {
                        Score: data.Score,
                        Feedback: data.Feedback,
                        WorkFlowStatusId: data.WorkFlowStatusId,
                    },
                    {
                        where: {
                            Id: data.AssignmentSubmissionId,
                        },
                    }
                );
            } else {
                dataToInsert.push({
                    StudentAcademicYearMappingId: data.Id,
                    AssignmentId: data.AssignmentId,
                    Score: data.Score,
                    Feedback: data.Feedback,
                    WorkFlowStatusId: data.WorkFlowStatusId,
                    BranchId: Number(req.token.BranchId),
                    IsPublish: true,
                    IsDraft: false,
                    IsNewSubmission: false,
                    SubmittedOn: currentDate,
                    AttachmentsJson: '[]',
                });
            }
        });

        await db.AssignmentSubmission.bulkCreate(dataToInsert);

        // notification
        let dbAssignment = await db.Assignment.findOne({ where: { Id: req.body[0].AssignmentId } });
        let dbAssignmentSections = await db.AssignmentSectionMapping.findAll({ where: { AssignmentId: req.body[0].AssignmentId } });
        let dbAssignmentBoards = await db.AssignmentBoardMapping.findAll({ where: { AssignmentId: req.body[0].AssignmentId } });

        let notificationData = {
            Title: notifications.AssignmentRemarks.Title,
            Description: notifications.AssignmentRemarks.Body,
            Module: notifications.AssignmentRemarks.Module,
            EntityId: dbAssignment.Id,
        };
        common.createNotification(
            req,
            notificationData,
            notifications.AssignmentRemarks.Permissions, // Permissions
            notifications.AssignmentRemarks.Value, // Entity Name
            notifications.AssignmentRemarks.UserRoles, // UserRoles
            [],
            dbAssignmentBoards.map((e) => e.BoardId),
            [dbAssignment.LocationId],
            [dbAssignment.ClassId],
            dbAssignmentSections.map((e) => e.SectionId),
            [dbAssignment.SubjectId]
        );
        auditLog.addAuditLogs(
            AuditModules.AssignmentRemarks,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );

        return res.json({
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelAssignment = async function (req, res) {
    try {
        // generate excel
        generateExcelFile(req);
        return res.json({
            message: con.FILE_GENERATION_IN_PROGRESS,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function generateExcelFile(req) {
    let dbReportHistory = {};
    try {
        const dbAssignments = await db.Assignment.findAll({
            where: {
                IsDeleted: false,
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                CreatedOn: { $gte: req.body.StartDate, $lte: req.body.EndDate },
            },
            raw: true,
        });

        const dbAssignmentsIds = dbAssignments.map((i) => i.Id);
        dbAssignmentsIds.push(0);

        // get assignment submitted by student
        let dbAssignmentSubmission = await db.AssignmentSubmission.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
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
                                },
                            ],
                        },
                    ],
                },
                {
                    model: db.Assignment,
                    attributes: [],
                    include: [
                        {
                            model: db.Class,
                            attributes: [],
                        },
                        {
                            model: db.Location,
                            attributes: [],
                        },
                        {
                            model: db.Subject,
                            attributes: [],
                        },
                        // {
                        //     model: db.AssignmentType,
                        //     attributes: []
                        // },
                    ],
                    required: true,
                    where: {
                        Id: { $in: dbAssignmentsIds },
                        // IsDeleted: false,
                        // AcademicYearId: Number(req.token.AcademicYearId),
                        // BranchId: Number(req.token.BranchId),
                        // CreatedOn: { $gte: req.body.StartDate, $lte: req.body.EndDate },
                    },
                },
                {
                    model: db.WorkFlowStatus,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('WorkFlowStatus.Name'), 'WorkFlowStatusName'],
                    [Sequelize.col('Assignment.DueDate'), 'DueDate'],
                    [Sequelize.col('Assignment.Title'), 'AssignmentTitle'],
                    [Sequelize.col('Assignment.AssignmentNo'), 'AssignmentNo'],
                    [Sequelize.col('Assignment.CreatedOn'), 'AssignedDate'],
                    [Sequelize.col('Assignment.Subject.Name'), 'SubjectName'],
                    [Sequelize.col('Assignment.Class.Name'), 'ClassName'],
                    [Sequelize.col('Assignment.Location.Name'), 'LocationName'],
                    // [Sequelize.col('Assignment.AssignmentType.Name'), 'AssignmentType'],
                    [Sequelize.col('StudentAcademicYearMapping.StudentIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.StudentIdData.LastName'), 'StudentLastName'],
                    // [Sequelize.col('StudentAcademicYearMapping.StudentIdData.RollNo'), 'StudentRollNo'],
                    [Sequelize.col('StudentAcademicYearMapping.StudentIdData.EnrolmentNo'), 'StudentEnrolmentNo'],
                    [Sequelize.col('StudentAcademicYearMapping.StudentIdData.UserIdData.Username'), 'StudentUsername'],
                ],
            },
            order: [[{ model: db.Assignment }, 'CreatedOn', 'ASC']],
            raw: true,
        });

        // get assignment section mapping data
        let dbAssSectionMappingData = await db.AssignmentSectionMapping.findAll({
            where: {
                AssignmentId: { $in: dbAssignmentsIds },
                // AssignmentId: { $in: dbAssignmentSubmission.map(e => e.AssignmentId) }
            },
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            raw: true,
        });

        // get assignment Board mapping data
        let dbAssBoardMappingData = await db.AssignmentBoardMapping.findAll({
            where: {
                AssignmentId: { $in: dbAssignmentsIds },
                // AssignmentId: { $in: dbAssignmentSubmission.map(e => e.AssignmentId) }
            },
            attributes: {
                include: [[Sequelize.col('Board.Name'), 'BoardName']],
            },
            include: [
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
            raw: true,
        });

        // set section and board data into assignment submissions
        // dbAssignmentSubmission.forEach(data => {
        //     // add section data
        //     data.SectionNames = [...new Set(dbAssSectionMappingData.filter(e => e.AssignmentId == data.AssignmentId).map(e => e.SectionName))].join(', ')
        //     // add board data
        //     data.BoardNames = [...new Set(dbAssBoardMappingData.filter(e => e.AssignmentId == data.AssignmentId).map(e => e.BoardName))].join(', ')
        // })

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Locations'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            // { header: "Sr No", key: "SrNo" },
            { header: 'Location', key: 'Location' },
            { header: 'Board(s)', key: 'BoardNames' },
            { header: 'Class', key: 'Class' },
            { header: 'Section(s)', key: 'SectionNames' },
            { header: 'Subject', key: 'Subject' },
            { header: 'Assigned Date', key: 'AssignedDate' },
            { header: 'Due Date', key: 'DueDate' },
            { header: 'Assignment Title', key: 'AssignmentTitle' },
            { header: 'Assignment No', key: 'AssignmentNo' },
            { header: 'Username', key: 'Username' },
            // { header: "Assignment Type", key: "AssignmentType" },
            { header: 'Student Enrolment No', key: 'StudentEnrolmentNo' },
            { header: 'Student Name', key: 'StudentName' },
            { header: 'Status', key: 'Status' },
            // { header: "Feedback", key: "Feedback" },
            // { header: "Score", key: "Score" },
            // { header: "Is Draft", key: "IsDraft" },
            // { header: "Is Publish", key: "IsPublish" },
            // { header: "SubmittedOn", key: "SubmittedOn" },
        ];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.header.length < 12 ? 12 : column.header.length;
        });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(1).font = { bold: true };

        // Dump all the data into Excel
        // let counter = 1
        await dbAssignmentSubmission.forEach(async (data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.

            data.SectionNames = [
                ...new Set(dbAssSectionMappingData.filter((e) => e.AssignmentId == data.AssignmentId).map((e) => e.SectionName)),
            ].join(', ');

            data.BoardNames = [
                ...new Set(dbAssBoardMappingData.filter((e) => e.AssignmentId == data.AssignmentId).map((e) => e.BoardName)),
            ].join(', ');

            worksheet.addRow({
                // SrNo: counter,
                Location: data.LocationName,
                BoardNames: data.BoardNames,
                Class: data.ClassName,
                SectionNames: data.SectionNames,
                Subject: data.SubjectName,
                AssignedDate: data.AssignedDate,
                DueDate: await common.getFromFormat(data.DueDate, 'dd/mm/yyyy'),
                AssignmentTitle: data.AssignmentTitle,
                AssignmentNo: data.AssignmentNo,
                Username: data.StudentUsername,
                StudentEnrolmentNo: data.StudentEnrolmentNo,
                StudentName: (data.StudentFirstName ?? '') + ' ' + (data.StudentLastName ?? ''),
                Status: data.WorkFlowStatusName,
                // AssignmentType: data.AssignmentType,
                // Feedback: data.Feedback,
                // Score: data.Score,
                // IsDraft: data.IsDraft ? "yes" : "no",
                // IsPublish: data.IsPublish ? "yes" : "no",
                // SubmittedOn: data.SubmittedOn,
            });
            // counter++;
        });
        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_hh:ii');
        let fileName = 'Assignment_Remarks_Exported_On' + currentDate + '_' + Math.random().toString(36).slice(-8) + '.xlsx';
        let extension = fileName.split('.').pop();

        // report history entry
        dbReportHistory = await db.ReportHistory.create({
            ReportName: 'Assignment Export',
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            TotalDownload: 0,
            FileName: fileName,
            FileExtension: extension,
            ValidUpTo: await common.addDaysSetHours(7),
            Status: enums.ReportStatus.Pending.value,
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: await common.getDate(),
        });

        auditLog.addAuditLogs(
            AuditModules.AssignmentSubmission,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        const buffer = await workbook.xlsx.writeBuffer();
        let fileUrl = await awsS3.uploadFile('report' + '/' + fileName, buffer);

        // report history entry
        await db.ReportHistory.update(
            {
                DownloadUrl: fileUrl,
                Status: enums.ReportStatus.Generated.value,
                UpdatedBy: req.token.UserId,
                UpdatedOn: await common.getDate(),
            },
            {
                where: { Id: dbReportHistory.Id },
            }
        );

        return true;
    } catch (error) {
        await db.ReportHistory.update(
            {
                Status: enums.ReportStatus.Failed.value,
            },
            {
                where: { Id: dbReportHistory.Id },
            }
        );
        common.throwException(error);
    }
}

exports.GetAllAssignmentByAssignmentType = async function (req, res) {
    try {
        let customFilters = [];
        let assignmentCategoryFilter = [];
        let createdByFilter = [];
        let classFilter = [];
        let subjectFilter;
        let locationFilter = [];
        let facultyLocationIds = [];

        // custom filters
        if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0)
            customFilters.push({ SubjectId: { $in: req.body.customFilters.SubjectIds } });

        if (req.body.customFilters.StartDate && req.body.customFilters.EndDate) {
            customFilters.push({
                DueDate: {
                    [Op.between]: [new Date(req.body.customFilters.StartDate), new Date(req.body.customFilters.EndDate)],
                },
            });
        }

        // if student login
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            // get student year mapping data
            let stuAcaYearMappingData = await db.StudentAcademicYearMapping.findOne({
                where: {
                    StudentId: req.token.StudentId,
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });
            // add class filter for student
            customFilters.push({ ClassId: stuAcaYearMappingData.ClassId }, { Visibility: true });
            // add location filter for student
            customFilters.push({ LocationId: stuAcaYearMappingData.LocationId });

            // get student subject mapping
            let stuAcaYearSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
                },
            });
            // add subject filter for student
            customFilters.push({ SubjectId: { $in: stuAcaYearSubjectMappingData.map((e) => e.SubjectId) } });

            // get student section mapping
            let stuAcaYearSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
                },
            });
            // get assignment section data
            let assignmentSectionMappingData = await db.AssignmentSectionMapping.findAll({
                where: {
                    SectionId: { $in: stuAcaYearSectionMappingData.map((e) => e.SectionId) },
                },
                include: [
                    {
                        model: db.Assignment,
                        attributes: [],
                        where: {
                            ClassId: stuAcaYearMappingData.ClassId,
                        },
                    },
                ],
            });
            // add section filter for student
            let sectionAssignmentFilter = { Id: { $in: assignmentSectionMappingData.map((e) => e.AssignmentId) } };

            // get assignment student data
            let assignmentStudentMappingData = await db.AssignmentStudentMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
                },
            });
            // add section filter for student
            customFilters.push({
                $and: [
                    {
                        $or: [{ Id: { $in: assignmentStudentMappingData.map((e) => e.AssignmentId) } }, { IsForSpecificStudent: false }],
                    },
                    sectionAssignmentFilter,
                ],
            });
        }
        // if faculty login
        else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            // get class of faculty
            let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
            // get subject of faculty
            let facultySubjectIds = await common.getFacultySubjectIds(req.token.FacultyId);
            // apply filter for faculty
            customFilters.push({
                $or: [
                    {
                        // class and subject assigned
                        $and: [
                            {
                                ClassId: {
                                    $in: facultyClassIds,
                                },
                            },
                            {
                                SubjectId: {
                                    $in: facultySubjectIds,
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

            // get location of faculty
            facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);
            // apply location filter for faculty
            customFilters.push({
                LocationId: {
                    $in: facultyLocationIds,
                },
            });
        }
        // if admin login
        else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            // get location of admin
            let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
            // apply location filter for admin
            customFilters.push({
                LocationId: {
                    $in: adminLocationIds,
                },
            });
        }

        // let page = parseInt(req.body.state.skip);
        // let pageSize = parseInt(req.body.state.take);
        let page, pageSize;
       if (req?.body?.state?.skip != null && req?.body?.state?.take != null) {
            page = parseInt(req.body.state.skip);
            pageSize = parseInt(req.body.state.take);
        }

        let responseData = await db.Assignment.findAndCountAll({
            where: {
                $and: [
                    { BranchId: Number(req.token.BranchId) },
                    { IsDeleted: false },
                    { AcademicYearId: Number(req.token.AcademicYearId) },
                    { CategoryId: req.params.assignmentTypeId },
                    customFilters,
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.literal('SubjectIdData.Name'), 'SubjectName'],
                    [Sequelize.literal('CategoryIdData.Name'), 'CategoryName'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'CreatedByFirstName'],
                    [Sequelize.literal('CreatedByData.LastName'), 'CreatedByLastName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: ['Id'],
                    where: classFilter,
                },
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: ['Id'],
                    required: subjectFilter ? true : false,
                    where: subjectFilter,
                },
                {
                    model: db.AssignmentType,
                    as: 'CategoryIdData',
                    attributes: ['Id'],
                    where: assignmentCategoryFilter,
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                    where: createdByFilter,
                },
                {
                    model: db.Location,
                    attributes: [],
                    where: locationFilter,
                },
            ],
            order:[['CreatedOn','DESC']],
            offset: page,
            limit: pageSize,
        });

        let assignmentSubmissionCond = {
            BranchId: Number(req.token.BranchId),
            IsOverWritten: false,
        };

        // if student login
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            assignmentSubmissionCond.StudentAcademicYearMappingId = req.token.StudentAcademicYearMappingId;
        }
        let dbAssignmentSubmission = await db.AssignmentSubmission.findAll({
            where: assignmentSubmissionCond,
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    required: facultyLocationIds.length > 0 ? true : false,
                    where: { LocationId: { $in: facultyLocationIds } },
                },
            ],
        });

        // get section data
        let dbAssignmentSectionMapping = await db.AssignmentSectionMapping.findAll({
            where: {
                AssignmentId: { $in: responseData.rows.map((e) => e.Id) },
            },
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
        });

        // get board data
        let dbAssignmentBoardMapping = await db.AssignmentBoardMapping.findAll({
            where: {
                AssignmentId: { $in: responseData.rows.map((e) => e.Id) },
            },
            attributes: {
                include: [[Sequelize.col('Board.Name'), 'BoardName']],
            },
            include: [
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
        });

        // get student data
        let dbAssignmentStudentMapping = await db.AssignmentStudentMapping.findAll({
            where: {
                AssignmentId: { $in: responseData.rows.map((e) => e.Id) },
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                ],
            },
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
        });

        responseData.rows.forEach((data) => {
            let sectionData = dbAssignmentSectionMapping.filter((e) => e.AssignmentId == data.Id);
            data.dataValues.SectionIds = sectionData.map((e) => e.SectionId);
            data.dataValues.OldSectionIds = data.dataValues.SectionIds;
            data.dataValues.SectionNames = sectionData.map((e) => e.dataValues.SectionName).join(', ');

            let boardData = dbAssignmentBoardMapping.filter((e) => e.AssignmentId == data.Id);
            data.dataValues.BoardIds = boardData.map((e) => e.BoardId);
            data.dataValues.OldBoardIds = data.dataValues.BoardIds;
            data.dataValues.BoardNames = boardData.map((e) => e.dataValues.BoardName).join(', ');

            let studentData = dbAssignmentStudentMapping.filter((e) => e.AssignmentId == data.Id);
            data.dataValues.StudentIds = studentData.map((e) => e.StudentAcademicYearMappingId);
            data.dataValues.OldStudentIds = data.dataValues.StudentIds;
            data.dataValues.StudentNames = studentData
                .map((e) => e.dataValues.StudentFirstName + ' ' + e.dataValues.StudentFirstName)
                .join(', ');

            data.dataValues.PublishCount = dbAssignmentSubmission.filter(
                (ele) => ele.IsPublish && data.dataValues.Id == ele.AssignmentId
            ).length;
            data.dataValues.EvaluatedCount = dbAssignmentSubmission.filter(
                (ele) => ele.IsDraft && data.dataValues.Id == ele.AssignmentId
            ).length;
            data.dataValues.NewSubmissionCount = dbAssignmentSubmission.filter(
                (ele) => ele.IsNewSubmission && data.dataValues.Id == ele.AssignmentId
            ).length;
            if (req.token.UserRoleId == enums.UserRole.Student.value) {
                let dbAssignmentSubmitted = dbAssignmentSubmission.find((ele) => data.dataValues.Id == ele.AssignmentId);
                data.dataValues.IsSubmitted = dbAssignmentSubmitted ? true : false;
                data.dataValues.SubmissionList = dbAssignmentSubmission.filter((ele) => data.dataValues.Id == ele.AssignmentId);
                if (dbAssignmentSubmitted) {
                    data.dataValues.Score = dbAssignmentSubmitted.Score;
                    data.dataValues.Feedback = dbAssignmentSubmitted.Feedback;
                    data.dataValues.WorkFlowStatusId = dbAssignmentSubmitted.WorkFlowStatusId;
                }
            }
        });
        auditLog.addAuditLogs(
            AuditModules.Assignment,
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