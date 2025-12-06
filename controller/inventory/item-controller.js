var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
const db = require('../../models');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const itemCategoryModel = {
    Name: 'required',
    Code: 'required',
};
const itemModel = {
    Name: 'required',
    StoreId: 'required',
    CategoryId: 'required',
    TotalQuantity: 'required',
    UnitPrice: 'required',
    Tax: 'required',
    BatchNo: 'required',
};

//Manage Item Category
exports.ManageItemCategory = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, itemCategoryModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventoryItemCategory, ['Name', 'Code']);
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
                let dbStoreItems = await common.getAssociatedData(
                    constants.TABLE_InventoryItem,
                    { CategoryId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbStoreItems.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.STORE_ITEM_ASSOCIATED_WITH_ITEM_CATEGORY,
                    });
                }
                resMes = constants.ITEM_CATEGORY_DELETED;
            } else resMes = constants.ITEM_CATEGORY_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventoryItemCategory.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.ITEM_CATEGORY_CREATED;
            objToManage.CreatedBy = 1; // req.token.UserId;
            objToManage.CreatedOn = moment().format();
            await db.InventoryItemCategory.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.ItemCat,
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

//Manage store Items
exports.ManageItem = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, itemModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventoryItem, ['Name', 'Code']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        let objToManage = new Object({
            Name: req.body.Name,
            Code: req.body.Code,
            StoreId: req.body.StoreId,
            CategoryId: req.body.CategoryId,
            Tag: req.body.Tag,
            Description: req.body.Description,
            UnitPrice: req.body.UnitPrice,
            Tax: req.body.Tax,
            TotalQuantity: req.body.TotalQuantity,
            MinLevel: req.body.MinLevel,
            AvailableQuantity: req.body.AvailableQuantity,
            BatchNo: req.body.BatchNo,
            IsSellable: req.body.IsSellable,
            ExpiryDate: req.body.ExpiryDate,
            BranchId: parseInt(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.SUPPLIER_DELETED;
            else resMes = constants.SUPPLIER_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventoryItem.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            auditLog;
            resMes = constants.SUPPLIER_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = 0;
            await db.InventoryItem.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.Item,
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

//Get all item category
exports.GetAllItemCategory = async function (req, res) {
    try {
        // let { filters, sort, page, pageSize } = common.getKendoObject(req)
        let responseData = await db.InventoryItemCategory.findAndCountAll({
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
            AuditModules.ItemCat,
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

//Get all item
exports.GetAllItem = async function (req, res) {
    try {
        let storeNameFilter = [];

        // custom filter
        let customFilters = [];
        if (req.body.customFilters.StoreIds && req.body.customFilters.StoreIds.length > 0) {
            customFilters.push({ StoreId: { $in: req.body.customFilters.StoreIds } });
        }
        if (req.body.customFilters.CategoryIds && req.body.customFilters.CategoryIds.length > 0) {
            customFilters.push({ CategoryId: { $in: req.body.customFilters.CategoryIds } });
        }

        if (req.body.state.filter) {
            for (let i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters[i].filters[0].field == 'Store') {
                    storeNameFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    req.body.state.filter.filters.splice(i, 1);
                }
            }
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'Store') {
                sort = [{ model: db.InventoryStore, as: 'StoreIdData' }, 'Name', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.InventoryItem.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters, customFilters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('StoreIdData.Name'), 'Store'],
                    [Sequelize.literal('CategoryIdData.Name'), 'Category'],
                ],
            },
            include: [
                {
                    model: db.InventoryStore,
                    as: 'StoreIdData',
                    attributes: ['Id'],
                    where: storeNameFilter,
                },
                {
                    model: db.InventoryItemCategory,
                    as: 'CategoryIdData',
                    attributes: ['Id'],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.Item,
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

//get all item names
exports.GetAllItemName = async function (req, res) {
    try {
        let responseData = await db.InventoryItem.findAll({
            where: {
                IsDeleted: false,
                StoreId: parseInt(req.params.storeId),
            },
            order: [['Name', 'ASC']],
        });
        return res.json({
            data: responseData,
            message: constants.ITEM_GET_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
