const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const casteCategoryModel = {
    Name: 'required',
};

// create, update and delete - CasteCategory
exports.ManageCasteCategory = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, casteCategoryModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_CasteCategory);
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
                if (errResponseData && errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
            }

            await db.CasteCategory.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.CASTE_CATEGORY_DELETED : constants.CASTE_CATEGORY_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbCasteCategory = await db.CasteCategory.create(objToManage);
            req.body.CasteCategoryId = dbCasteCategory.Id;

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.CASTE_CATEGORY_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.CasteCategory,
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

// bulk delete - CasteCategory
exports.BulkDeleteCasteCategory = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete casteCategory
        await db.CasteCategory.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.CasteCategory,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.CASTE_CATEGORY_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete) {
    let errResponseData = null;
    // validate feesPayment
    let dbStudents = await db.Student.findAll({
        attributes: [
            'Id',
            [Sequelize.fn('CONCAT', Sequelize.col('Student.FirstName'), ' ', Sequelize.col('Student.LastName')), 'StudentName'],
        ],
        where: {
            CasteCategoryId: { $in: dataToDelete.map((e) => e.Id) },
        },
        raw: true,
    });

    if (dbStudents.length > 0) errResponseData = constants.ERR_STUDENT_ASSOCIATE_CASTE_CATEGORY.replace('{{COUNT}}', dbStudents.length);
    // if (dbStudents.length > 0)
    //     dbStudents.forEach(student => {
    //         errResponseData.push(constants.ERR_STUDENT_ASSOCIATE_CASTE_CATEGORY.replace('{{STUDENT}}', student.StudentName))
    //     })

    return errResponseData;
}

// get all CasteCategory for listing
exports.GetAllCasteCategory = async function (req, res) {
    try {
        let responseData = await db.CasteCategory.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.CasteCategory,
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

//bulk import caste category
exports.BulkImportCasteCategory = async function (req, res) {
    try {
        // validate data to import
        let errResponseData = await validateCasteCategoryData(req, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // set import data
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

        // create bulk caste category entries
        await db.CasteCategory.bulkCreate(dataToImport);

        // update setup assistant data if needed
        if (req.body.IsUpdateSetupAssistant) {
            await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Caste Categories');
        }

        auditLog.addAuditLogs(
            AuditModules.CasteCategory,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        res.json({
            status: HttpStatusCode.OK,
            data: constants.CASTE_CATEGORY_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }  
};

async function validateCasteCategoryData(req, res) {
    try {
        let dbCasteCategory = await db.CasteCategory.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Name),
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbCasteCategory = JSON.parse(JSON.stringify(dbCasteCategory));

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            
            // Check for duplicate name (case-insensitive)
            if (dbCasteCategory.map((e) => e.Name.toLowerCase().trim()).includes(data.Name.toLowerCase().trim())) {
                errObj.error.push(constants.ERR_CASTE_CATEGORY_EXIST.replace('NAME', data.Name));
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


// get all CasteCategory for dropdown
exports.GetAllCasteCategoryName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.CasteCategory.findAll({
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

// get CasteCategory by Id for edit
exports.GetCasteCategoryById = async function (req, res) {
    try {
        let responseData = await db.CasteCategory.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.CasteCategory,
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
