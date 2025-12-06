const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const expenseCategoryModel = {
    Name: 'required',
};

// create, update and delete - ExpenseCategory
exports.ManageExpenseCategory = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, expenseCategoryModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_ExpenseCategory);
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

            await db.ExpenseCategory.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.EXPENSE_CATEGORY_DELETED : constants.EXPENSE_CATEGORY_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbCasteCategory = await db.ExpenseCategory.create(objToManage);
            req.body.CasteCategoryId = dbCasteCategory.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.CASTE_CATEGORY_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.ExpenseCategory,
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
        // validate feesPayment
        let dbExpenses = await db.ExpenseCategoryMapping.findAll({
            where: {
                ExpenseCategoryId: { $in: dataToDelete.map((e) => e.Id) },
            },
        });
        if (dbExpenses.length > 0) {
            errResponseData.push(constants.ERR_EXPENSES_ASSOCIATE_EXPENSE_CATEGORY);
        }

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all ExpenseCategory for listing
exports.GetAllExpenseCategory = async function (req, res) {
    try {
        let responseData = await db.ExpenseCategory.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.ExpenseCategory,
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

// get all ExpenseCategory for dropdown
exports.GetAllExpenseCategoryName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.ExpenseCategory.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['Name', 'ASC']],
        });

        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
