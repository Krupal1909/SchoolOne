const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');
const casteModel = {
    Name: 'required',
};

// create, update and delete - Religion
exports.ManageReligion = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, casteModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Religion);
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

            await db.Religion.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.RELIGON_DELETED : constants.RELIGON_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbReligion = await db.Religion.create(objToManage);
            req.body.ReligionId = dbReligion.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.RELIGON_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Religion,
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

// bulk delete - Religion
exports.BulkDeleteReligion = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete caste
        await db.Religion.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Religion,
            enums.AuditAction.BulkDeleted,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.RELIGON_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate feesPayment
        let dbFeesPaymentConflict = await db.Student.findAll({
            where: {
                ReligionId: { $in: dataToDelete.map((e) => e.Id) },
            },
        });
        if (dbFeesPaymentConflict.length > 0)
            dbFeesPaymentConflict.forEach((feesPayment) => {
                errResponseData.push(constants.ERR_RELIGON_ASSOCIATE);
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all Religion for listing
exports.GetAllReligion = async function (req, res) {
    try {
        let responseData = await db.Religion.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Religion,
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

//bulk import Religion 
exports.BulkImportReligion = async function (req, res) {
    try {
        
        let errResponseData = await validateReligionData(req, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        
        let dataToImport = [];
        let currentDate = await common.getDate();
        req.body.DataToImport.forEach((data) => {
            dataToImport.push({
                Name: data.Name,
                BranchId: Number(req.token.BranchId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        
        await db.Religion.bulkCreate(dataToImport);

        if (req.body.IsUpdateSetupAssistant) {
            await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Religions');
        }

        auditLog.addAuditLogs(
            AuditModules.Religion,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        res.json({
            status: HttpStatusCode.OK,
            data: constants.RELIGON_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function validateReligionData(req, res) {
    try {
        let dbReligion = await db.Religion.findAll({
            where: {
                IsDeleted: false,
                Name: {
                     [Op.in]: req.body.DataToImport.map((e) => e.Name),
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbReligion = JSON.parse(JSON.stringify(dbReligion));

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            
            // Check for duplicate name
            if (dbReligion.map((e) => e.Name.toLowerCase().trim()).includes(data.Name.toLowerCase().trim())) {
                errObj.error.push(constants.ERR_RELIGON_EXIST.replace('NAME', data.Name));
            }
            
            if (errObj.error.length > 0) {
                errResponseData.push(errObj);
            }
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}



// get all Religion for dropdown
exports.GetAllReligionName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.Religion.findAll({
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

// get Religion by Id for edit
exports.GetReligionById = async function (req, res) {
    try {
        let responseData = await db.Religion.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Religion,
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
