const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const bankModel = {
    Name: 'required',
};

// create, update and delete - Bank
exports.ManageBank = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, bankModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Bank);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            Code: req.body.Code,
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

            await db.Bank.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BANK_DELETED : constants.BANK_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbBank = await db.Bank.create(objToManage);
            req.body.BankId = dbBank.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BANK_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Bank,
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

// bulk delete - Bank
exports.BulkDeleteBank = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete bank
        await db.Bank.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Bank,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.BANK_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate feesPayment
        // let dbFeesPaymentConflict = await db.FeesPayment.findAll({
        //     where: {
        //         BankId: { $in: dataToDelete.map(e => e.Id) }
        //     },
        // })
        // if (dbFeesPaymentConflict.length > 0)
        //     dbFeesPaymentConflict.forEach(feesPayment => {
        //         errResponseData.push(constants.ERR_FEES_PAYMENT_ASSOCIATE_BANK)
        //     })

        return errResponseData;
    } catch (error) {
        common.throwException(error);
    }
}

// get all Bank for listing
exports.GetAllBank = async function (req, res) {
    try {
        let responseData = await db.Bank.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Bank,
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

// get all Bank for dropdown
exports.GetAllBankName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.Bank.findAll({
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

// get Bank by Id for edit
exports.GetBankById = async function (req, res) {
    try {
        let responseData = await db.Bank.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Bank,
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
