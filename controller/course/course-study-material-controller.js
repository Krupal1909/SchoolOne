var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
const enums = require('../../enum');
const db = require('../../models');
var con = require('../../constant');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const courseStudyMaterialModel = {
    Name: 'required',
    CourseId: 'required',
};

//user study material manage
exports.ManageCourseStudyMaterial = async function (req, res) {
    try {
        var resMes = '';
        let auditAction;
        let { isValidate, validationError } = await validator(req.body, courseStudyMaterialModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let objToManage = new Object({
            Name: req.body.Name,
            CourseId: req.body.CourseId,
            DocumentURL: JSON.stringify(req.body.DocumentURL),
        });
        let uploadedDocument;
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = con.STUDY_MATERIAL_DELETED;
            else resMes = con.STUDY_MATERIAL_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            uploadedDocument = await db.CourseStudyMaterial.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.STUDY_MATERIAL_UPLOADED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            uploadedDocument = await db.CourseStudyMaterial.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.CourseStudyMaterial,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name,
            false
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
exports.GetAllCourseStudyMaterial = async function (req, res) {
    try {
        let responseData = await db.CourseStudyMaterial.findAndCountAll({
            where: {
                IsDeleted: false,
                CourseId: req.body.CourseId,
            },
            attributes: {
                include: [
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('CreatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('CreatedByData.LastName')
                        ),
                        'CreatedByName',
                    ],
                    [Sequelize.col('Course.Title'), 'CourseName'],
                ],
            },
            include: [
                {
                    model: db.Course,
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
        });
        responseData = JSON.parse(JSON.stringify(responseData));
        responseData.rows.forEach((row) => {
            row.DocumentURL = JSON.parse(row.DocumentURL);
        });
        auditLog.addAuditLogs(
            AuditModules.CourseStudyMaterial,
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

//Get all user documents
exports.GetCourseStudyMaterialById = async function (req, res) {
    try {
        let responseData = await db.CourseStudyMaterial.findOne({
            where: {
                Id: Number(req.params.id),
            },
            raw: true,
        });
        responseData.DocumentURL = JSON.parse(responseData.DocumentURL);
        auditLog.addAuditLogs(
            AuditModules.CourseStudyMaterial,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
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
