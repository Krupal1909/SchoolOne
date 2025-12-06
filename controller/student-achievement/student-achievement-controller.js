const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const studentAchievementModel = {
    Name: 'required',
};

// Manage StudentAchievement
exports.ManageStudentAchievement = async function (req, res) {
    try {
        // if (!req.token.StudentId) {
        //     return res.status(HttpStatusCode.BAD_REQUEST).json({
        //         status: HttpStatusCode.BAD_REQUEST,
        //         message: 'Only students can perform this action.',
        //     });
        // }

        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, studentAchievementModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Date: req.body.Date,
            From: req.body.From,
            BranchId: Number(req.token.BranchId),
            StudentId: req?.body?.StudentId ? Number(req?.body?.StudentId) : Number(req.token.StudentId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.StudentAchievement.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.STUDENT_ACHIEVEMENT_DELETED : con.STUDENT_ACHIEVEMENT_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.STUDENT_ACHIEVEMENT_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.StudentAchievement.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.StudentAchievement,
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

//Get all Student Achievement
exports.GetAllStudentAchievement = async function (req, res) {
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
        let responseData = await db.StudentAchievement.findAndCountAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                ...whereCondition,
            },
            attributes: ['Id', 'Name', 'Date', 'From'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.StudentAchievement,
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

//Get all StudentAchievement
exports.GetAllStudentAchievementName = async function (req, res) {
    try {
        if (!req.token.StudentId) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Only students can perform this action.',
            });
        }

        let responseData = await db.StudentAchievement.findAll({
            where: { BranchId: Number(req.token.BranchId), StudentId: Number(req.token.StudentId), IsDeleted: false },
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get StudentAchievement By Id
exports.GetStudentAchievementById = async function (req, res) {
    try {
        const responseData = await db.StudentAchievement.findOne({
            where: {
                Id: Number(req.params.id),
                StudentId: Number(req.token.StudentId),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.StudentAchievement,
            enums.AuditAction.Viewed.key,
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
