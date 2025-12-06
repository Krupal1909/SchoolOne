
const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const FeesCategoryModel = {
    Name: 'required',
};

// create, update and delete - FeesCategory
exports.ManageFeesCategory = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, FeesCategoryModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_FeesCategory, ['Name']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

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

            await db.FeesCategory.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.FEES_CATEGORY_DELETED : constants.FEES_CATEGORY_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.FeesCategory.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.FEES_CATEGORY_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.FeesCategory,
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

async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbFeesCategoryConflict = await db.Fees.findAll({
            where: {
                FeesCategoryId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false
            },
        });
        if (dbFeesCategoryConflict.length > 0)
            dbFeesCategoryConflict.forEach((Fees) => {
                errResponseData.push(
                    constants.ERR_FEES_CATEGORY_ASSOCIATE.replace(
                        'NAME',
                        `${Fees.dataValues.Title}`
                    )
                );
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all FeesCategory for listing
exports.GetAllFeesCategory = async function (req, res) {
    try {
        let responseData = await db.FeesCategory.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.FeesCategory,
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


// get all FeesCategory for dropdown
exports.GetAllFeesCategoryName = async function (req, res) {
    try {
        let responseData =  await db.FeesCategory.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes:['Id','Name']
        });

        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get FeesCategory by Id for edit
exports.GetFeesCategoryById = async function (req, res) {
    try {
        let responseData = await db.FeesCategory.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.FeesCategory,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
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