const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const AuditModules = require('../../constants/AuditModules.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const _ = require('lodash');
const ideaCategoryModel = {
    Name: 'required',
    Code: 'required',
};

// Manage AcademicBranch
exports.ManageAcademicBranch = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, ideaCategoryModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const isDuplicate = await common.checkDuplicateName(req, con.TABLE_AcademicBranch, ['Name', 'Code']);
        if (isDuplicate) {
            return res.json({
                status: 201,
                data: con.ERR_ENTITY_DUPLICATION,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Code: req.body.Code,
            Description: req.body.Description,
            BranchId: Number(req.token.BranchId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0) {
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
                }
            }

            await db.AcademicBranch.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                },
            });

            resMes = objToManage.IsDeleted ? con.ACADEMIC_BRANCH_DELETED : con.ACADEMIC_BRANCH_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.ACADEMIC_BRANCH_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.AcademicBranch.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.AcademicBranch,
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

//Get all AcademicBranch
exports.GetAllAcademicBranch = async function (req, res) {
    try {
        var whereCondition = {};

        if (req?.query?.LocationId) {
            whereCondition.LocationId = req?.query?.LocationId;
        }

        if (req?.query?.AcademicYearId) {
            whereCondition.AcademicYearId = req?.query?.AcademicYearId;
        }
        let responseData = await db.AcademicBranch.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name', 'Code', 'Description'],
            include: [
                {
                    model: db.LocationAcademicBranchMapping,
                    as: 'LocationAcademicBranchMappings',
                    attributes: [],
                    where: {
                        IsDeleted: false,
                        ...whereCondition,
                    },
                },
            ],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        const uniqueBranches = _.uniqBy(responseData.rows, 'Name');

        auditLog.addAuditLogs(
            AuditModules.AcademicBranch,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: uniqueBranches,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all AcademicBranch
exports.GetAllAcademicBranchList = async function (req, res) {
    try {
        let responseData = await db.AcademicBranch.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name', 'Code', 'Description', 'CreatedOn'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.AcademicBranch,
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

//Get all AcademicBranch
exports.GetAllAcademicBranchName = async function (req, res) {
    try {
        let responseData = await db.AcademicBranch.findAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name', 'Code'],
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

exports.GetAcademicBranchByLocationId = async function (req, res) {
    try {
        const locationId = Number(req.params.id);

        const locationData = await db.Location.findOne({
            where: { Id: locationId },
            raw: true,
        });

        if (!locationData) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                message: 'Location not found',
            });
        }

        const academicBranches = await db.AcademicBranch.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            include: [
                {
                    model: db.LocationAcademicBranchMapping,
                    as: 'LocationAcademicBranchMappings',
                    where: {
                        LocationId: locationId,
                        AcademicYearId: Number(req.token.AcademicYearId),
                    },
                    attributes: [],
                },
            ],
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.AcademicBranch,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: academicBranches,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get AcademicBranch By Id
exports.GetAcademicBranchById = async function (req, res) {
    try {
        const responseData = await db.AcademicBranch.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.AcademicBranch,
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

// bulk delete AcademicBranch
exports.BulkDeleteAcademicBranch = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        await db.AcademicBranch.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.AcademicBranch,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.ACADEMIC_BRANCH_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbLocationConflict = await db.Location.findAll({
            where: {
                IsDeleted: false,
            },
            include: [
                {
                    model: db.LocationAcademicBranchMapping,
                    as: 'LocationAcademicBranchMappings',
                    where: {
                        AcademicBranchId: { $in: dataToDelete.map((e) => e.Id) },
                    },
                },
            ],
        });
        if (dbLocationConflict.length > 0)
            errResponseData.push(
                con.ERR_ACADEMIC_BRANCH_ASSSOCIATE_LOCATION.replace('LOCATION', dbLocationConflict.map((e) => e.Name).join(', '))
            );
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
