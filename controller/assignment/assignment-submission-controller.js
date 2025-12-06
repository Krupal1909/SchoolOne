var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
var constants = require('../../constant');
const Sequelize = require('sequelize');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const AuditModules = require('../../constants/AuditModules.js');

// req data validation modal
const AssignmentSubmissionModal = {
    AssignmentId: 'required',
    // AttachmentsJson: 'required',
};

//Manage Assignment Submission
exports.UploadAssignment = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, AssignmentSubmissionModal);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let objToManage = new Object({
            AssignmentId: req.body.AssignmentId,
            StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            AttachmentsJson: req.body.AttachmentsJson != null ? JSON.stringify(req.body.AttachmentsJson) : null,
            Comment: req.body.Comment,
            BranchId: Number(req.token.BranchId),
            SubmittedOn: moment().format(),
            IsNewSubmission: true,
        });

        await db.AssignmentSubmission.update(
            {
                IsOverwritten: true,
            },
            {
                where: {
                    AssignmentId: req.body.AssignmentId,
                    StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                },
            }
        );

        await db.AssignmentSubmission.create(objToManage);

        auditLog.addAuditLogs(
            AuditModules.Assignment,
            enums.AuditAction.Submitted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );

        // Notification
        // let assignmentDetail = await common.getAssignmentDetail(req.body.AssignmentId)
        // common.createNotification(req, {
        //     Title: assignmentDetail.AssignmentNo + " submitted by " + req.token.FirstName + " " + req.token.LastName,
        //     Description: assignmentDetail.AssignmentNo + " submitted by " + req.token.FirstName + " " + req.token.LastName,
        //     Type: constants.NOTIFICATION_EVENT,
        //     Module: constants.MODULE_ASSIGNMENTS,
        //     EntityId: req.body.Id,
        //     UserId: assignmentDetail.CreatedBy
        // })

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ASSIGNMENT_SUBMITTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get Assignment by id
exports.GetAssignmentById = async function (req, res) {
    try {
        let responseData = await db.AssignmentSubmission.findOne({
            where: {
                Id: Number(req.params.submissionId),
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'StudentRollNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'StudentEnrolmentNo'],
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
        auditLog.addAuditLogs(
            AuditModules.Assignment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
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

//get all Assignment History by Assignment Id
exports.GetAllAssignmentHistory = async function (req, res) {
    try {
        let responseData = await db.AssignmentSubmission.findAll({
            where: {
                AssignmentId: Number(req.query.assignmentId),
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'StudentRollNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'StudentEnrolmentNo'],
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
        auditLog.addAuditLogs(
            AuditModules.AssignmentHistory,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
            message: constants.GET_ASSIGNMENT_HISTORY,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get all Assignment submissions by Assignment Id
exports.GetSubmissionsByAssignmentId = async function (req, res) {
    try {
        let responseData = await db.AssignmentSubmission.findAll({
            where: {
                AssignmentId: Number(req.params.assignmentId),
                IsOverwritten: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'StudentRollNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'StudentEnrolmentNo'],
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
        auditLog.addAuditLogs(
            AuditModules.AssignmentSubmission,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
            message: constants.GET_ASSIGNMENT_SUBMISSIONS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//view submissions for Faculty
exports.ViewSubmission = async function (req, res) {
    try {
        let responseData = await db.AssignmentSubmission.findOne({
            where: {
                Id: Number(req.params.submissionId),
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'StudentRollNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'StudentEnrolmentNo'],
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
                {
                    model: db.Assignment,
                    as: 'AssignmentIdData',
                },
            ],
        });
        await db.AssignmentSubmission.update(
            {
                IsNewSubmission: false,
            },
            {
                where: {
                    Id: Number(req.params.submissionId),
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.AssignmentSubmission,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
            message: constants.GET_ASSIGNMENT_SUBMISSIONS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Review and Submit by Faculty
exports.ReviewAssignment = async function (req, res) {
    try {
        let responseData = await db.AssignmentSubmission.update(
            {
                WorkFlowStatusId: req.body.WorkFlowStatusId,
                Feedback: req.body.Feedback,
                Score: req.body.Score,
                IsDraft: req.body.IsDraft,
                IsPublish: req.body.IsPublish,
                UpdatedBy: req.token.UserId,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: req.body.Id,
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.AssignmentSubmission,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
            message: constants.ASSIGNMENT_REVIEWED_SUCCESSFULLY,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
