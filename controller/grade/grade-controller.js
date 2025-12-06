var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var moment = require('moment');
const db = require('../../models');
var constants = require('../../constant');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const gradeSetRuleModel = {
    Title: 'required',
    BranchId: 'required',
};
const gradeRangeRuleModel = {
    Title: 'required',
    StartMark: 'required',
    EndMark: [{ greaterThan: 'StartMark' }],
    GradeSetId: 'required:',
};

//Create Grade Set
exports.CreateGradeSet = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, gradeSetRuleModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let dbGradeSet = await db.GradeSet.findOne({
            where: {
                Title: req.body.Title,
                IsDeleted: false,
                BranchId: req.body.BranchId,
            },
        });
        if (dbGradeSet)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.GRADE_TITLE_DUPLICATE,
            });
        let gradeSet = await db.GradeSet.create({
            Title: req.body.Title,
            BranchId: req.body.BranchId,
            CreatedBy: req.token.UserId,
            CreatedOn: moment.utc(),
            UpdatedBy: req.token.UserId,
            UpdatedOn: moment.utc(),
            IsDeleted: 0,
        });
        let auditObj = JSON.parse(JSON.stringify(gradeSet));
        auditLog.addAuditLogs(
            AuditModules.GradeSet,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            auditObj,
            auditObj.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                message: constants.GRADE_SET_CREATED,
                status: HttpStatusCode.OK,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Update Grade Set
exports.UpdateGradeSet = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, gradeSetRuleModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let dbGradeSet = await db.GradeSet.findOne({
            where: {
                Title: req.body.Title,
                IsDeleted: false,
                Id: {
                    $ne: req.body.Id,
                },
                BranchId: req.body.BranchId,
            },
        });
        if (dbGradeSet)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.GRADE_TITLE_DUPLICATE,
            });
        // eslint-disable-next-line no-unused-vars
        let gradeSet = await db.GradeSet.update(
            {
                Title: req.body.Title,
                UpdatedBy: req.token.UserId,
                UpdatedOn: moment.utc(),
            },
            {
                where: {
                    Id: req.body.Id,
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.GradeSet,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body,
            req.body.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                message: constants.GRADE_SET_UPDATED,
                status: HttpStatusCode.OK,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Delete Grade Set
exports.DeleteGradeSet = async function (req, res) {
    try {
        let dbGradeSet = await common.getAssociatedData(constants.TABLE_Exam, { GradeSetId: req.params.id }, Number(req.token.BranchId));
        if (dbGradeSet.length > 0) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_REMOVE_GRADESET,
            });
        }
        let gradeSet = await db.GradeSet.update(
            {
                UpdatedBy: req.token.UserId,
                UpdatedOn: moment.utc(),
                IsDeleted: 1,
            },
            {
                where: {
                    Id: req.params.id,
                },
                returning: true,
                plain: true,
            }
        );
        gradeSet = JSON.parse(JSON.stringify(gradeSet[1]));
        auditLog.addAuditLogs(
            AuditModules.GradeSet,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            gradeSet,
            gradeSet.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                message: constants.GRADE_SET_DELETED,
                status: HttpStatusCode.OK,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Grade Set
exports.GetAllGradeSet = async function (req, res) {
    try {
        let responseData = await db.GradeSet.findAndCountAll({
            where: {
                BranchId: req.token.BranchId,
                IsDeleted: false,
            },
            order: [['CreatedOn', 'DESC']],
        });
        auditLog.addAuditLogs(
            AuditModules.GradeSet,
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

//Get all Grade Set Name
exports.GetAllGradeSetName = async function (req, res) {
    try {
        let responseData = await db.GradeSet.findAll({
            where: {
                BranchId: req.token.BranchId,
                IsDeleted: false,
            },
            attributes:['Id','Title'],
            order: [['CreatedOn', 'DESC']],
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Grade Set
exports.GetAllGradeSetList = async function (req, res) {
    try {
        let responseData = await db.GradeSet.findAndCountAll({
            where: {
                BranchId: parseInt(req.params.branchId),
                IsDeleted: false,
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Create Grade Range
exports.CreateGradeRange = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, gradeRangeRuleModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let dbGradeRange = await db.GradeRange.findOne({
            where: {
                GradeSetId: req.body.GradeSetId,
                Title: req.body.Title,
                IsDeleted: false,
            },
        });
        if (dbGradeRange)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.GRADE_TITLE_DUPLICATE,
            });
        const rangeFilter = common.getRangeFilter('StartMark', 'EndMark', req.body.StartMark, req.body.EndMark);
        dbGradeRange = await db.GradeRange.findOne({
            where: {
                $and: [{ GradeSetId: req.body.GradeSetId }, { IsDeleted: false }, rangeFilter],
            },
        });
        if (dbGradeRange)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.GRADE_RANGE_CONFLICT,
            });
        let gradeRange = await db.GradeRange.create({
            Title: req.body.Title,
            GradeSetId: req.body.GradeSetId,
            StartMark: req.body.StartMark,
            EndMark: req.body.EndMark,
            CreatedBy: req.token.UserId,
            CreatedOn: moment.utc(),
            UpdatedBy: req.token.UserId,
            UpdatedOn: moment.utc(),
            IsDeleted: 0,
        });
        let auditObj = JSON.parse(JSON.stringify(gradeRange));
        auditLog.addAuditLogs(
            AuditModules.GradeRange,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            auditObj,
            auditObj.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                message: constants.GRADE_RANGE_CREATED,
                status: HttpStatusCode.OK,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Update Grade Range
exports.UpdateGradeRange = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, gradeRangeRuleModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let dbGradeRange = await db.GradeRange.findOne({
            where: {
                GradeSetId: req.body.GradeSetId,
                Title: req.body.Title,
                IsDeleted: false,
                Id: {
                    $ne: req.body.Id,
                },
            },
        });
        if (dbGradeRange)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.GRADE_TITLE_DUPLICATE,
            });
        const rangeFilter = common.getRangeFilter('StartMark', 'EndMark', req.body.StartMark, req.body.EndMark);
        dbGradeRange = await db.GradeRange.findOne({
            where: {
                $and: [
                    { GradeSetId: req.body.GradeSetId },
                    { IsDeleted: false },
                    {
                        Id: {
                            $ne: req.body.Id,
                        },
                    },
                    rangeFilter,
                ],
            },
        });
        if (dbGradeRange)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.GRADE_RANGE_CONFLICT,
            });
        await db.GradeRange.update(
            {
                Title: req.body.Title,
                StartMark: req.body.StartMark,
                EndMark: req.body.EndMark,
                UpdatedBy: req.token.UserId,
                UpdatedOn: moment.utc(),
            },
            {
                where: {
                    Id: req.body.Id,
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.GradeRange,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body,
            req.body.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                message: constants.GRADE_RANGE_CREATED,
                status: HttpStatusCode.OK,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Delete Grade Set
exports.DeleteGradeRange = async function (req, res) {
    try {
        await db.GradeRange.update(
            {
                UpdatedBy: req.token.UserId,
                UpdatedOn: moment.utc(),
                IsDeleted: 1,
            },
            {
                where: {
                    Id: req.params.id,
                },
                returning: true,
                plain: true,
            }
        );
        auditLog.addAuditLogs(
            AuditModules.GradeRange,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            auditLog,
            auditLog.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: {
                message: constants.GRADE_RANGE_DELETED,
                status: HttpStatusCode.OK,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Grade Range
exports.GetAllGradeRange = async function (req, res) {
    try {
        let responseData = await db.GradeRange.findAndCountAll({
            where: {
                GradeSetId: parseInt(req.body.GradeSetId),
                IsDeleted: false,
            },
            order: [['CreatedOn', 'DESC']],
        });
        auditLog.addAuditLogs(
            AuditModules.GradeRange,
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
