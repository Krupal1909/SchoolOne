const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const studentEducationModel = {
    Degree: 'required',
    PassingYear: 'required',
    University: 'required',
};

// Manage Student Education
exports.ManageStudentEducation = async function (req, res) {
    try {
        // if (!req.token.StudentId) {
        //     return res.status(HttpStatusCode.BAD_REQUEST).json({
        //         status: HttpStatusCode.BAD_REQUEST,
        //         message: 'Only students can perform this action.',
        //     });
        // }

        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, studentEducationModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Degree: req.body.Degree,
            PassingYear: req.body.PassingYear,
            University: req.body.University,
            BranchId: Number(req.token.BranchId),
            StudentId: req?.body?.StudentId ? Number(req?.body?.StudentId) : Number(req.token.StudentId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.StudentEducation.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.STUDENT_EDUCATION_DELETED : con.STUDENT_EDUCATION_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.STUDENT_EDUCATION_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.StudentEducation.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.StudentEducation,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Student Education
exports.GetAllStudentEducation = async function (req, res) {
    try {
        // if (!req.token.StudentId) {
        //     return res.status(HttpStatusCode.BAD_REQUEST).json({
        //         status: HttpStatusCode.BAD_REQUEST,
        //         message: 'Only students can perform this action.',
        //     });
        // }

        var whereCondition = {};
        if (req?.body?.StudentId) {
            whereCondition.StudentId = req?.body?.StudentId;
        }

        if (req?.token?.StudentId) {
            whereCondition.StudentId = req?.token?.StudentId;
        }

        let responseData = await db.StudentEducation.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false, ...whereCondition },
            attributes: [
                'Id',
                'Degree',
                'PassingYear',
                'University',
                'CreatedOn',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.StudentEducation,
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

//Get StudentEducation By Id
exports.GetStudentEducationById = async function (req, res) {
    try {
        const responseData = await db.StudentEducation.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                StudentId: Number(req.token.StudentId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.StudentEducation,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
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
