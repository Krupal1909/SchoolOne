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

const storeCategoryModel = {
    Name: 'required',
    Code: 'required',
};
const storeTypesModel = {
    Name: 'required',
    Code: 'required',
};
const storeModel = {
    Name: 'required',
    Code: 'required',
    StoreTypeId: 'required',
    StoreCategoryId: 'required',
};

//Manage Store Category
exports.ManageStoreCategory = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, storeCategoryModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventoryStoreCategory, ['Name', 'Code']);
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
                let dbStore = await common.getAssociatedData(
                    constants.TABLE_InventoryStore,
                    { StoreCategoryId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbStore.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.REMOVE_STORE_CATEGORY,
                    });
                }
                resMes = constants.STORE_CATEGORY_DELETED;
            } else resMes = constants.STORE_CATEGORY_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            await db.InventoryStoreCategory.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.STORE_CATEGORY_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            await db.InventoryStoreCategory.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.StoreCat,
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

//Manage Store Types
exports.ManageStoreType = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, storeTypesModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventoryStoreType, ['Name', 'Code']);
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
                let dbStore = await common.getAssociatedData(
                    constants.TABLE_InventoryStore,
                    { StoreTypeId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbStore.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.REMOVE_STORE_TYPE,
                    });
                }
                resMes = constants.STORE_TYPE_DELETED;
            } else resMes = constants.STORE_TYPE_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventoryStoreType.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.STORE_TYPE_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            await db.InventoryStoreType.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.StoreType,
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

//Manage Store
exports.ManageStore = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, storeModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventoryStore, ['Name', 'Code']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        let objToManage = new Object({
            Name: req.body.Name,
            Code: req.body.Code,
            StoreTypeId: req.body.StoreTypeId,
            StoreCategoryId: req.body.StoreCategoryId,
            InvoicePrefix: req.body.InvoicePrefix,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) {
                let dbStoreItems = await common.getAssociatedData(
                    constants.TABLE_InventoryItem,
                    { StoreId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbStoreItems.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.ITEM_ASSOCIATED_WITH_STORE,
                    });
                }
                let dbInventoryItemRequest = await common.getAssociatedData(
                    constants.TABLE_InventoryItemRequest,
                    { StoreId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbInventoryItemRequest.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.ITEM_REQUEST_ASSOCIATED_WITH_STORE,
                    });
                }
                let dbInventoryPo = await common.getAssociatedData(
                    constants.TABLE_InventoryPO,
                    { StoreId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbInventoryPo.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.PO_ASSOCIATED_WITH_STORE,
                    });
                }
                resMes = constants.STORE_DELETED;
            } else resMes = constants.STORE_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventoryStore.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.STORE_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            await db.InventoryStore.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.Store,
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

//Get all store category
exports.GetAllStoreCategory = async function (req, res) {
    try {
        // let { filters, sort, page, pageSize } = common.getKendoObject(req)
        let responseData = await db.InventoryStoreCategory.findAndCountAll({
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
            AuditModules.StoreCat,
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

//Get all store type
exports.GetAllStoreType = async function (req, res) {
    try {
        // let { filters, sort, page, pageSize } = common.getKendoObject(req)
        let responseData = await db.InventoryStoreType.findAndCountAll({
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
            AuditModules.StoreType,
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

//Get all store
exports.GetAllStore = async function (req, res) {
    try {
        let storeCategoryFilter = [];
        let storeTypeFilter = [];

        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'StoreCategory') {
                    storeCategoryFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'StoreType') {
                    storeTypeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'StoreCategory') {
                sort = [{ model: db.InventoryStoreCategory, as: 'StoreCategoryIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'StoreType') {
                sort = [{ model: db.InventoryStoreType, as: 'StoreTypeIdData' }, 'Name', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.InventoryStore.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('StoreTypeIdData.Name'), 'StoreType'],
                    [Sequelize.literal('StoreCategoryIdData.Name'), 'StoreCategory'],
                ],
            },
            include: [
                {
                    model: db.InventoryStoreType,
                    as: 'StoreTypeIdData',
                    attributes: ['Id'],
                    where: storeTypeFilter,
                },
                {
                    model: db.InventoryStoreCategory,
                    as: 'StoreCategoryIdData',
                    attributes: ['Id'],
                    where: storeCategoryFilter,
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.Store,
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

//get all store type names
exports.GetAllStoreTypeName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.InventoryStoreType.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            order: [['Name', 'ASC']],
        });
        return res.json({
            data: responseData,
            message: constants.STORE_GET_TYPE_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get all store category names
exports.GetAllStoreCategoryName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.InventoryStoreCategory.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            order: [['Name', 'ASC']],
        });
        return res.json({
            data: responseData,
            message: constants.STORE_GET_CATEGORY_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get all store types and store categories
exports.GetAllStoreTypeAndCategory = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        let responseData = {};
        responseData.StoreTypes = await db.InventoryStoreType.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });
        responseData.StoreCategories = await db.InventoryStoreCategory.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });
        return res.json(responseData);
    } catch (error) {
        common.throwException(error, res);
    }
};

//get all store names
exports.GetAllStoreName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.InventoryStore.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            order: [['Name', 'ASC']],
        });
        return res.json({
            data: responseData,
            message: constants.STORE_GET_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
