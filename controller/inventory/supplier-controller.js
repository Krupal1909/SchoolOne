var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
const db = require('../../models');
var constants = require('../../constant');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const supplierModel = {
    SupplierTypeId: 'required',
    Name: 'required',
    ContactNumber: 'required',
};
const supplierTypeModel = {
    Name: 'required',
    Code: 'required',
};

//Manage Supplier Type
exports.ManageSupplierType = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, supplierTypeModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventorySupplierType, ['Name', 'Code']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        let objToManage = new Object({
            Name: req.body.Name,
            Code: req.body.Code,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) {
                let dbInventorySuppliers = await common.getAssociatedData(
                    constants.TABLE_InventorySupplier,
                    { SupplierTypeId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbInventorySuppliers.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.SUPPLIER_ASSOCIATED_WITH_SUPPLIER_TYPE,
                    });
                }
                let dbInventoryPO = await common.getAssociatedData(
                    constants.TABLE_InventoryPO,
                    { SupplierTypeId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbInventoryPO.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.PO_ASSOCIATED_WITH_SUPPLIER_TYPE,
                    });
                }
                resMes = constants.SUPPLIER_TYPE_DELETED;
            } else resMes = constants.SUPPLIER_TYPE_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventorySupplierType.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.SUPPLIER_TYPE_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            await db.InventorySupplierType.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.SupplierType,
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

//Manage store Suppliers
exports.ManageSupplier = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, supplierModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventorySupplier, ['Name'], {
            SupplierTypeId: req.body.SupplierTypeId,
        });
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        let objToManage = new Object({
            Name: req.body.Name,
            SupplierTypeId: req.body.SupplierTypeId,
            ContactNumber: '+91 ' + req.body.ContactNumber,
            Address: req.body.Address,
            TINNo: req.body.TINNo,
            Regin: req.body.Regin,
            HelpDesk: req.body.HelpDesk,
            BranchId: parseInt(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) {
                let dbInventoryPO = await common.getAssociatedData(
                    constants.TABLE_InventoryPO,
                    { SupplierId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbInventoryPO.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.PO_ASSOCIATED_WITH_SUPPLIER,
                    });
                }
                resMes = constants.SUPPLIER_DELETED;
            } else resMes = constants.SUPPLIER_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventorySupplier.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.SUPPLIER_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = 0;
            await db.InventorySupplier.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.Supplier,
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

//Get all supplier type
exports.GetAllSupplierType = async function (req, res) {
    try {
        // let { filters, sort, page, pageSize } = common.getKendoObject(req)
        let responseData = await db.InventorySupplierType.findAndCountAll({
            where: {
                $and: [
                    { BranchId: parseInt(req.token.BranchId) },
                    { IsDeleted: false },
                    // filters
                ],
            },
            // order: [
            //     sort
            // ],
            // offset: page, limit: pageSize
        });
        auditLog.addAuditLogs(
            AuditModules.SupplierType,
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

//Get all supplier
exports.GetAllSupplier = async function (req, res) {
    try {
        let supplierTypeFilter = [];

        if (req.body.state.filter) {
            for (let i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters[i].filters[0].field == 'Type') {
                    supplierTypeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    req.body.state.filter.filters.splice(i, 1);
                }
            }
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'Type') {
                sort = [{ model: db.InventorySupplierType, as: 'SupplierTypeIdData' }, 'Name', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.InventorySupplier.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            attributes: {
                include: [[Sequelize.literal('SupplierTypeIdData.Name'), 'Type']],
            },
            include: [
                {
                    model: db.InventorySupplierType,
                    as: 'SupplierTypeIdData',
                    attributes: ['Id'],
                    where: supplierTypeFilter,
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.Supplier,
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

//get all supplier type names
exports.GetAllSupplierTypeName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.InventorySupplierType.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            order: [['Name', 'ASC']],
        });
        return res.json({
            data: responseData,
            message: constants.SUPPLIER_GET_TYPE_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get all supplier names
exports.GetAllSupplierName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.InventorySupplier.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name', 'SupplierTypeId'],
            order: [['Name', 'ASC']],
        });
        return res.json({
            data: responseData,
            message: constants.SUPPLIER_GET_TYPE_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
