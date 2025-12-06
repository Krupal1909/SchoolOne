const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const constants = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const notifications = require('../../constants/notifications.js');

const syllabusModel = {
    ClassId: 'required',
    SubjectId: 'required',
};

// create, update and delete - Syllabus
exports.ManageSyllabusUpload = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, syllabusModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            ClassId: req.body.ClassId,
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            SubjectId: req.body.SubjectId,
            BranchId: Number(req.token.BranchId),
            File: JSON.stringify(req.body.File),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.SyllabusUpload.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.SYLLABUS_UPLOAD_DELETED : constants.SYLLABUS_UPLOAD_UPDATED;
        }

        // it will create new record
        else {
            objToManage.Status = enums.SyllabusStatus.Pending.value;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbSyllabus = await db.SyllabusUpload.create(objToManage);
            req.body.SyllabusId = dbSyllabus.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.SYLLABUS_UPLOAD_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.SyllabusUpload,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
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


// get all Syllabus Upload for listing and dropdown
exports.GetAllSyllabusUpload = async function (req, res) {
    try {
        let whereCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        };
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            let dbFacultyClassMapping = await db.FacultyClassMapping.findAll({
                where: {
                    FacultyId: req.token.FacultyId,
                },
            });
            whereCond.ClassId = dbFacultyClassMapping.map((i) => i.ClassId);
        }

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
            whereCond.ClassId = req.token.ClassId;
        }

        let responseData = await db.SyllabusUpload.findAndCountAll({
            where: whereCond,
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'Class'],
                    [Sequelize.literal('SubjectIdData.Name'), 'Subject'],
                    [Sequelize.literal('LocationIdData.Name'), 'Location'],
                    [Sequelize.literal('BoardIdData.Name'), 'Board'],

                ],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: [],
                },
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
                 {
                    model: db.Location,
                    as: 'LocationIdData',
                    attributes: [],
                },
                {
                    model: db.Board,
                    as: 'BoardIdData',
                    attributes: [],
                },
            ],
        });

        // set syllabus and subject data in faculties
        await responseData.rows.forEach(async (data) => {
            data.dataValues.File = JSON.parse(data.dataValues.File);
            data.dataValues.SubjectId = data.dataValues.SubjectId;
            data.dataValues.ClassId = data.dataValues.ClassId;
            data.dataValues.LocationId = data.dataValues.LocationId;
            data.dataValues.BoardId = data.dataValues.BoardId;

        });

        auditLog.addAuditLogs(
            AuditModules.SyllabusUpload,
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

// get Syllabus by Id for edit
exports.GetSyllabusUploadById = async function (req, res) {
    try {
        let responseData = await db.SyllabusUpload.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'Class'],
                    [Sequelize.literal('SubjectIdData.Name'), 'Subject'],
                     [Sequelize.literal('LocationIdData.Name'), 'Location'],
                    [Sequelize.literal('BoardIdData.Name'), 'Board'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: [],
                },
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
                 {
                    model: db.Location,
                    as: 'LocationIdData',
                    attributes: [],
                },
                {
                    model: db.Board,
                    as: 'BoardIdData',
                    attributes: [],
                },
            ],
        });

        responseData.dataValues.File = JSON.parse(responseData.dataValues.File);
        auditLog.addAuditLogs(
            AuditModules.SyllabusUpload,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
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


