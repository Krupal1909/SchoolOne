var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
var con = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
var Sequelize = require('sequelize');

const onlineLectureModel = {
    Title: 'required',
    StartTime: 'required',
    EndTime: 'required',
    Date: 'required',
    Link: 'required',
};

// Manage Online-Lecture
exports.ManageOnlineLecture = async function (req, res) {
    try {
        let resMes = '';
        let auditAction = '';

        // validate request data
        let { isValidate, validationError } = await validator(req.body, onlineLectureModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let objToManage = new Object({
            Title: req.body.Title,
            StartTime: req.body.StartTime,
            EndTime: req.body.EndTime,
            Date: req.body.Date,
            Link: req.body.Link,
            AcademicYearId: Number(req.token.AcademicYearId),
            BranchId: Number(req.token.BranchId),
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            ClassId: req.body.ClassId,
            SectionId: req.body.SectionId,
            SubjectId: req.body.SubjectId,
        });

        // update
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.OnlineLecture.update(objToManage, {
                where: { Id: Number(req.body.Id) },
            });

            resMes = objToManage.IsDeleted ? con.ONLINE_LECTURE_DELETED : con.ONLINE_LECTURE_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        }
        // create
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;

            await db.OnlineLecture.create(objToManage);

            resMes = con.ONLINE_LECTURE_CREATED;
            auditAction = enums.AuditAction.Created.key;

        }

        // audit log
        auditLog.addAuditLogs(
            AuditModules.OnlineLecture,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );

        // response
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Online Lecture By Id
exports.GetOnlineLectureById = async function (req, res) {
    try {
        let responseData = await db.OnlineLecture.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId : Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
        });

        // audit log
        auditLog.addAuditLogs(
            AuditModules.OnlineLecture,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Question,
            false
        );

        // response
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: con.SUCCESS_ONLINE_LECTURE_BY_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get All Online-Lecture
exports.GetAllOnlineLecture = async function (req, res) {
    try {

        let matchCond = {
            BranchId: Number(req.token.BranchId),
            AcademicYearId : Number(req.token.AcademicYearId),
            IsDeleted: false,
        };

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
            matchCond.ClassId = stuAcaYearMappingData.ClassId;
            // add location filter for student
            matchCond.LocationId = stuAcaYearMappingData.LocationId;

            // get student subject mapping
            let stuAcaYearSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
                },
            });
            // add subject filter for student
            matchCond.SubjectId = { $in: stuAcaYearSubjectMappingData.map((e) => e.SubjectId) };

            // get student section mapping
            let stuAcaYearSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: stuAcaYearMappingData.Id,
                },
            });

            // add section filter for student
            matchCond.SectionId = { $in: stuAcaYearSectionMappingData.map((e) => e.SectionId) };

        }

        // if faculty login
        else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            // get class of faculty
            let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);

            // add class filter for faculty
            matchCond.ClassId = { $in: facultyClassIds };

            // get subject of faculty
            let facultySubjectIds = await common.getFacultySubjectIds(req.token.FacultyId);

            // add class filter for faculty
            matchCond.SubjectId = { $in: facultySubjectIds };

            // get location of faculty
            facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);

            // add location filter for faculty
            matchCond.LocationId = { $in: facultyLocationIds };
        }
        // if admin login
        else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            // get location of admin
            let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
            // apply location filter for admin
            matchCond.LocationId = { $in: adminLocationIds };
        }


        // get dbOnlineLecture
        let dbOnlineLectures = await db.OnlineLecture.findAndCountAll({
            where: matchCond,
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
                    [Sequelize.col('LocationIdData.Name'), 'LocationName'],
                    [Sequelize.col('ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('BoardIdData.Name'), 'BoardName'],
                    [Sequelize.col('SectionIdData.Name'), 'SectionName'],
                    [Sequelize.col('SubjectIdData.Name'), 'SubjectName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.Location,
                    as: "LocationIdData",
                    attributes: [],
                },
                {
                    model: db.Class,
                    as: "ClassIdData",
                    attributes: [],
                },
                {
                    model: db.Board,
                    as: "BoardIdData",
                    attributes: [],
                },
                {
                    model: db.Section,
                    as: "SectionIdData",
                    attributes: [],
                },
                {
                    model: db.Subject,
                    as: "SubjectIdData",
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });


        auditLog.addAuditLogs(
            AuditModules.OnlineLecture,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // response
        return res.status(HttpStatusCode.OK).json({
            data: dbOnlineLectures.rows,
            total: dbOnlineLectures.count,
        });

    } catch (error) {
        common.throwException(error, res);
    }
};