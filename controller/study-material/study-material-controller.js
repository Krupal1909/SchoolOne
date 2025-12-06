var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
const enums = require('../../enum');
const db = require('../../models');
var con = require('../../constant');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const studyMaterialModel = {
    Description: 'required',
    ClassId: 'required',
    SectionIds: 'required',
    SubjectIds: 'required',
};

//user study material manage
exports.ManageStudyMaterial = async function (req, res) {
    try {
        var resMes = '';
        let auditAction;

        let { isValidate, validationError } = await validator(req.body, studyMaterialModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let objToManage = new Object({
            Description: req.body.Description,
            ClassId: req.body.ClassId,
            SectionIds: JSON.stringify(req.body.SectionIds),
            SubjectIds: JSON.stringify(req.body.SubjectIds),
            DocumentJson: JSON.stringify(req.body.DocumentJson),
            IsDeleted: req.body.IsDeleted,
            BranchId: Number(req.token.BranchId),
        });

        let uploadedDocument;
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = con.STUDY_MATERIAL_DELETED;
            else resMes = con.STUDY_MATERIAL_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            uploadedDocument = await db.StudyMaterial.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.STUDY_MATERIAL_UPLOADED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            uploadedDocument = await db.StudyMaterial.create(objToManage);
            auditAction = enums.AuditAction.Created.key;

            // notification
            common.createNotification(
                req,
                {
                    Title: notifications.StudyMaterial.Title,
                    Description: notifications.StudyMaterial.Body,
                    Module: notifications.StudyMaterial.Module,
                },
                notifications.StudyMaterial.Permissions,
                notifications.StudyMaterial.Value,
                notifications.StudyMaterial.UserRoles,
                [],
                [],
                [],
                [req.body.ClassId],
                JSON.parse(JSON.stringify(req.body.SectionIds)),
                JSON.parse(JSON.stringify(req.body.SubjectIds)),
                []
            );
        }

        auditLog.addAuditLogs(
            AuditModules.StudyMaterial,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Description
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
            data: uploadedDocument,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all user documents
exports.GetAllStudyMaterial = async function (req, res) {
    try {
        let facultySubjectIds = [];
        let matchCond = {
            BranchId: parseInt(req.token.BranchId),
            IsDeleted: false,
        };
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
        }
        if (req.token.UserRoleId == enums.UserRole.Student.value) matchCond.ClassId = Number(req.token.ClassId);
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            facultySubjectIds = await common.getFacultySubjectIdsByToken(req);
            matchCond.ClassId = { $in: await common.getFacultyClassIdsByToken(req) };
        }

        let dbStudyMaterials = await db.StudyMaterial.findAndCountAll({
            where: matchCond,
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
                {
                    model: db.Class,
                    attributes: [],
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
                ],
            },
            order: [['CreatedOn', 'DESC']],
        });        

        var dbSubject = await db.ClassSubjectMapping.findAll({
            where: {
                ClassId: { $in: dbStudyMaterials.rows.map((i) => i.ClassId) },
            },
            attributes:['Id','SubjectId','ClassId'],
            include: [
                {
                    model: db.Subject,
                    attributes:['Id','Name']
                }
            ],
            raw: true,
            nest:true

        })        

        var dbSection = await db.ClassSectionMapping.findAll({
            where: {
                ClassId: { $in: dbStudyMaterials.rows.map((i) => i.ClassId) },
            },
            include: [
                {
                    model: db.Section,
                    attributes:['Id','Name']
                }
            ],
            raw: true,
            nest:true

        }) 

        let subjectMap = {};
        dbSubject.forEach((item) => {
            if (!subjectMap[item.SubjectId]) {
                subjectMap[item.SubjectId] = new Set();
            }
            subjectMap[item.SubjectId].add(item.Subject.Name);
        });

        Object.keys(subjectMap).forEach((key) => {
            subjectMap[key] = Array.from(subjectMap[key]).join(', '); // Convert to comma-separated string
        });

        let sectionMap = {};
        dbSection.forEach((item) => {
            if (!sectionMap[item.SectionId]) {
                sectionMap[item.SectionId] = new Set();
            }
            sectionMap[item.SectionId].add(item.Section.Name);
        });

        Object.keys(sectionMap).forEach((key) => {
            sectionMap[key] = Array.from(sectionMap[key]).join(', '); // Convert to comma-separated string
        });

        let responseData = [];
        dbStudyMaterials.rows.forEach((data) => {
            data.dataValues.DocumentJson = JSON.parse(data.dataValues.DocumentJson);
            data.dataValues.SectionIds = JSON.parse(data.dataValues.SectionIds);
            data.dataValues.SubjectIds = JSON.parse(data.dataValues.SubjectIds);
            data.dataValues.SubjectNames = data.dataValues.SubjectIds.map((id) => subjectMap[id] || '');
            data.dataValues.SectionNames = data.dataValues.SectionIds.map((id) => sectionMap[id] || '');
            // if ((req.token.UserRoleId != enums.UserRole.Student.value) || data.dataValues.SectionIds.includes(Number(req.token.Section))) {
            let IsFacultyAllowed = false;
            facultySubjectIds.forEach((e) => {
                if (data.SubjectIds.includes(e)) IsFacultyAllowed = true;
            });
            if (IsFacultyAllowed || req.token.UserRoleId != enums.UserRole.Faculty.value) responseData.push(data);
            // }
        });

        auditLog.addAuditLogs(
            AuditModules.StudyMaterial,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all user documents
exports.GetStudyMaterialById = async function (req, res) {
    try {
        let responseData = await db.StudyMaterial.findOne({
            where: {
                Id: Number(req.params.studyMaterialId),
            },
        });
        responseData.dataValues.DocumentJson = JSON.parse(responseData.dataValues.DocumentJson);
        responseData.dataValues.SectionIds = JSON.parse(responseData.dataValues.SectionIds);
        responseData.dataValues.SubjectIds = JSON.parse(responseData.dataValues.SubjectIds);

        auditLog.addAuditLogs(
            AuditModules.StudyMaterial,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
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
