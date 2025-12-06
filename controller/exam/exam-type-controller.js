const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const examTypeModel = {
    Name: 'required',
};

// create, update and delete - ExamType
exports.ManageExamType = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        // validate request data
        let { isValidate, validationError } = await validator(req.body, examTypeModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_ExamType);
        if (isDuplicate){
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
            }

            await db.ExamType.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.EXAM_TYPE_DELETED : constants.EXAM_TYPE_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.ExamType.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.EXAM_TYPE_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.ExamType,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
// bulk delete - ExamType
exports.BulkDeleteExamType = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // let tokenData = await common.getTokenData(req);
        // delete examType
        await db.ExamType.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.ExamType,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.EXAM_TYPE_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbExamConflict = await db.Exam.findAll({
            where: {
                ExamTypeId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false,
            },
            attributes: {
                include: [[Sequelize.literal('ExamTypeIdData.Name'), 'ExamType']],
            },
            include: [
                {
                    model: db.ExamType,
                    as: 'ExamTypeIdData',
                    attributes: ['Id'],
                },
            ],
        });
        if (dbExamConflict.length > 0)
            dbExamConflict.forEach((ass) => {
                errResponseData.push(constants.ERR_EXAM_ASSOCIATE_EXAM_TYPE.replace('NAME', ass.Name));
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all examTypes for listing
exports.GetAllExamType = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.ExamType.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.ExamType,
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

// get all examTypes for dropdown
exports.GetAllExamTypeName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.ExamType.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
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

exports.GetExamTypeById = async function (req, res) {
    try {
        let responseData = await db.ExamType.findOne({
            where: {
                Id: parseInt(req.params.id),
            },
        });

        // let tokenData = await common.getTokenData(req);
        auditLog.addAuditLogs(
            AuditModules.ExamType,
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
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.createDefualtExamType = async function (req, res) {
    try {
        let currentDate = await common.getDate();
        let examTypes = [
            {
                Name: 'Half',
            },
            {
                Name: 'Yearly',
            },
            {
                Name: 'Internal',
            },
        ];

        let dbExamType = await db.ExamType.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        let ExamTypeToCreate = [];
        examTypes.forEach((et) => {
            let dbType = dbExamType.find((i) => i.Name.toLowerCase() == et.Name.toLowerCase());
            if (!dbType) {
                ExamTypeToCreate.push({
                    Name: et.Name,
                    BranchId: Number(req.token.BranchId),
                    CreatedBy: req.token.UserId,
                    CreatedOn: currentDate,
                });
            }
        });

        if (ExamTypeToCreate?.length == 0) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'All Exam Type already exist',
            });
        }

        await db.ExamType.bulkCreate(ExamTypeToCreate);
        return res.status(200).json({
            data: `${ExamTypeToCreate.map((i) => i.Name).join(',')} Exam Type`,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
