const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const studentPastExperienceModel = {
    Designation: 'required',
    CompanyName: 'required',
    StartDate: 'required',
    EndDate: 'required',
};

// Manage Student Past Experience
exports.ManageStudentPastExperience = async function (req, res) {
    try {
        // if (!req.token.StudentId) {
        //     return res.status(HttpStatusCode.BAD_REQUEST).json({
        //         status: HttpStatusCode.BAD_REQUEST,
        //         message: 'Only students can perform this action.',
        //     });
        // }

        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, studentPastExperienceModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Designation: req.body.Designation,
            CompanyName: req.body.CompanyName,
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            Location: req.body.Location,
            BranchId: Number(req.token.BranchId),
            StudentId: req?.body?.StudentId ? Number(req?.body?.StudentId) : Number(req.token.StudentId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.StudentPastExperience.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.STUDENT_PAST_EXPERIENCE_DELETED : con.STUDENT_PAST_EXPERIENCE_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.STUDENT_PAST_EXPERIENCE_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.StudentPastExperience.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.StudentPastExperience,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Designation
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Student Past Experience
exports.GetAllStudentPastExperience = async function (req, res) {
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

        let responseData = await db.StudentPastExperience.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                ...whereCondition,
            },
            attributes: ['Id', 'Designation', 'CompanyName', 'StartDate', 'EndDate', 'Location'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.StudentPastExperience,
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

//Get StudentPastExperience By Id
exports.GetStudentPastExperienceById = async function (req, res) {
    try {
        if (!req.token.StudentId) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Only students can perform this action.',
            });
        }

        const responseData = await db.StudentPastExperience.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                StudentId: Number(req.token.StudentId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.StudentPastExperience,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Designation,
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
