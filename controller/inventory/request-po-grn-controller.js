var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
3;
const db = require('../../models');
var constants = require('../../constant');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const itemRequestModel = {
    RequestNo: 'required',
    StoreId: 'required',
    ExpectedDate: 'required',
};
const poModel = {
    PONumber: 'required',
    StoreId: 'required',
    Date: 'required',
};
const grnModel = {
    GRNNumber: 'required',
    InvoiceNo: 'required',
    POId: 'required',
    GRNDate: 'required',
    InvoiceDate: 'required',
};

//Manage Item Request
exports.ManageItemRequest = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, itemRequestModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventoryItemRequest, ['RequestNo']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        // Update Available Quantity in Inventory Item
        if (req.body.Status == enums.InventoryStatus.Issued.key) {
            req.body.Items.forEach(async function (ele) {
                let dbItem = await db.InventoryItem.findOne({
                    where: {
                        Id: ele.ItemId,
                    },
                });
                let availableQuantity = dbItem.AvailableQuantity - ele.RequiredQuantity;
                if (availableQuantity < 0) {
                    let valuesToReplace = [Math.abs(availableQuantity), dbItem.Name];
                    return res.json({
                        status: HttpStatusCode.CONFLICT,
                        data: constants.ERR_NEED_PO_TO_ISSUE_REQUEST.replace(/%(\d+)/g, (_, n) => valuesToReplace[+n - 1]),
                    });
                }
                await db.InventoryItem.update(
                    {
                        AvailableQuantity: availableQuantity,
                    },
                    {
                        where: {
                            Id: ele.ItemId,
                        },
                    }
                );
            });
        }
        let objToManage = new Object({
            RequestNo: req.body.RequestNo,
            StoreId: req.body.StoreId,
            ExpectedDate: req.body.ExpectedDate,
            Description: req.body.Description,
            Status: req.body.Status != null && req.body.Status != undefined ? req.body.Status : enums.InventoryStatus.Pending.key,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) {
                let dbInventoryPO = await common.getAssociatedData(
                    constants.TABLE_InventoryPO,
                    { RequestId: req.body.Id },
                    Number(req.token.BranchId)
                );
                if (dbInventoryPO.length > 0) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: constants.PO_ASSOCIATED_WITH_REQUEST,
                    });
                }
                resMes = constants.INVENTORY_REQUEST_DELETED;
            } else resMes = constants.INVENTORY_REQUEST_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventoryItemRequest.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.SUPPLIER_TYPE_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            let createResponse = await db.InventoryItemRequest.create(objToManage);
            req.body.Id = createResponse.Id;
            auditAction = enums.AuditAction.Created.key;
        }
        if (!req.body.IsAction) await UpdateRequestMapping(req.body, res);
        auditLog.addAuditLogs(
            AuditModules.ItemRequest,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.RequestNo
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function UpdateRequestMapping(reqData, res) {
    try {
        await db.InventoryRequestItemMapping.destroy({
            where: {
                RequestId: reqData.Id,
            },
        });
        if (!reqData.IsDeleted) {
            reqData.Items.forEach((ele) => {
                ele.RequestId = reqData.Id;
                delete ele.Id;
            });
            await db.InventoryRequestItemMapping.bulkCreate(reqData.Items);
        }
        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

//Get all item request
exports.GetAllItemRequest = async function (req, res) {
    try {
        let raisedByFilter = [];

        if (req.body.state.filter) {
            for (let i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters[i].filters[0].field == 'RaisedBy') {
                    raisedByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    req.body.state.filter.filters.splice(i, 1);
                }
            }
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'RaisedBy') {
                sort = [{ model: db.User, as: 'CreatedByData' }, 'FirstName', req.body.state.sort[0].dir];
            }
        }

        let facultyFilter = {};
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) facultyFilter = { CreatedBy: req.token.UserId };

        let responseData = await db.InventoryItemRequest.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters, facultyFilter],
            },
            attributes: {
                include: [
                    [Sequelize.literal('StoreIdData.Name'), 'Store'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'RaisedBy'],
                    [Sequelize.literal('UpdatedByData.FirstName'), 'IssuedRejectedBy'],
                ],
            },
            include: [
                {
                    model: db.InventoryStore,
                    as: 'StoreIdData',
                    attributes: ['Id'],
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                    where: raisedByFilter,
                },
                {
                    model: db.User,
                    as: 'UpdatedByData',
                    attributes: ['Id'],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.ItemRequest,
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

// Get Inventory Request Name and Id
exports.GetAllItemRequestName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.InventoryItemRequest.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'RequestNo'],
            order: [['RequestNo', 'ASC']],
        });
        return res.json({
            data: responseData,
            message: constants.INVENTORY_REQUEST_GET_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Items for edit Item Request
exports.GetDataToEditRequest = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = {};
        responseData.Items = await db.InventoryRequestItemMapping.findAll({
            where: {
                RequestId: Number(req.params.requestId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ItemIdData.Name'), 'Name'],
                    [Sequelize.literal('ItemIdData.Code'), 'Code'],
                ],
            },
            include: [
                {
                    model: db.InventoryItem,
                    as: 'ItemIdData',
                    attributes: ['Id'],
                },
            ],
        });
        responseData.StoreList = await db.InventoryStore.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        responseData.RequestDetail = await db.InventoryItemRequest.findOne({
            where: {
                Id: Number(req.params.requestId),
            },
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Manage PO
exports.ManagePurchaseOrder = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, poModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventoryPO, ['PONumber']);
        if (isDuplicate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }
        let objToManage = new Object({
            RequestId: req.body.RequestId,
            StoreId: req.body.StoreId,
            Date: req.body.Date,
            PONumber: req.body.PONumber,
            SupplierTypeId: req.body.SupplierTypeId,
            SupplierId: req.body.SupplierId,
            Reference: req.body.Reference,
            Status: req.body.Status != null && req.body.Status != undefined ? req.body.Status : enums.InventoryStatus.Pending.key,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        let notificationData = {
            Type: constants.NOTIFICATION_LOG,
            Module: constants.MODULE_PURCHASE_ORDER,
            UserId: req.token.UserId,
        };
        let notificationAction;
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.INVENTORY_PO_DELETED;
            else resMes = constants.INVENTORY_PO_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventoryPO.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
        } else {
            resMes = constants.INVENTORY_PO_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            let createResponse = await db.InventoryPO.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
            notificationAction = 'created';
            // Update IsPOGenerated flag of InventoryItemRequest table
            if (req.body.RequestId)
                await db.InventoryItemRequest.update(
                    {
                        IsPOGenerated: true,
                    },
                    {
                        where: {
                            Id: req.body.RequestId,
                        },
                        transaction,
                    }
                );
            req.body.Id = createResponse.Id;
        }
        if (!req.body.IsAction) await UpdatePOItemMapping(req, transaction);

        auditLog.addAuditLogs(
            AuditModules.Po,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.PONumber
        );

        // Notification
        let storeName = await common.getStoreName(req.body.StoreId);
        notificationData.Title =
            'You have ' + notificationAction + ' purchase order(' + req.body.PONumber + ') for store (' + storeName + ')';
        notificationData.Description =
            'You have ' + notificationAction + ' purchase order(' + req.body.PONumber + ') for store (' + storeName + ')';
        notificationData.EntityId = req.body.Id;
        // common.createNotification(req, notificationData)

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
async function UpdatePOItemMapping(req, transaction) {
    try {
        await db.InventoryPOItemMapping.destroy({
            where: {
                POId: req.body.Id,
            },
            transaction,
        });
        if (!req.body.IsDeleted) {
            req.body.Items.forEach((ele) => {
                ele.POId = req.body.Id;
                delete ele.Id;
            });
            await db.InventoryPOItemMapping.bulkCreate(req.body.Items, { transaction });
        }
        return true;
    } catch (error) {
        common.throwException(error);
    }
}

//Get all PO
exports.GetAllPurchaseOrder = async function (req, res) {
    try {
        let storeNameFilter = [];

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

        let responseData = await db.InventoryPO.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('StoreIdData.Name'), 'Store'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'RaisedBy'],
                    [Sequelize.literal('RequestIdData.RequestNo'), 'RequestNo'],
                    [Sequelize.literal('UpdatedByData.FirstName'), 'IssuedRejectedBy'],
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
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
                {
                    model: db.User,
                    as: 'UpdatedByData',
                    attributes: ['Id'],
                },
                {
                    model: db.InventoryItemRequest,
                    as: 'RequestIdData',
                    attributes: ['Id'],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.Po,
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

// Get Inventory PO Name and Id
exports.GetAllPurchaseOrderNameForGRN = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.InventoryPO.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                Status: enums.InventoryStatus.Issued.key,
                IsDeleted: false,
            },
            attributes: ['Id', 'PONumber', 'Date'],
        });
        return res.json({
            data: responseData,
            message: constants.INVENTORY_PO_GET_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Items for edit PO
exports.GetDataToEditPurchaseOrder = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = {};
        responseData.Items = await db.InventoryPOItemMapping.findAll({
            where: {
                POId: Number(req.params.poId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ItemIdData.Name'), 'Name'],
                    [Sequelize.literal('ItemIdData.Code'), 'Code'],
                    [Sequelize.literal('ItemIdData.ExpiryDate'), 'ExpiryDate'],
                ],
            },
            include: [
                {
                    model: db.InventoryItem,
                    as: 'ItemIdData',
                    attributes: ['Id'],
                },
            ],
        });
        responseData.PODetails = await db.InventoryPO.findOne({
            where: {
                Id: Number(req.params.poId),
            },
        });
        responseData.StoreList = await db.InventoryStore.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        responseData.RequestList = await db.InventoryItemRequest.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'RequestNo'],
        });
        responseData.SupplierTypeList = await db.InventorySupplierType.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        responseData.SupplierList = await db.InventorySupplier.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name', 'SupplierTypeId'],
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Data to Create or Update PO
exports.GetDataToCreateOrUpdatePO = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = {};
        responseData.StoreList = await db.InventoryStore.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        responseData.RequestList = await db.InventoryItemRequest.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'RequestNo'],
        });
        responseData.SupplierTypeList = await db.InventorySupplierType.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Manage GRN
exports.ManageGRN = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, grnModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_InventoryGRN, ['GRNNumber']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        let objToManage = new Object({
            GRNNumber: req.body.GRNNumber,
            POId: req.body.POId,
            InvoiceNo: req.body.InvoiceNo,
            GRNDate: req.body.GRNDate,
            InvoiceDate: req.body.InvoiceDate,
            OtherCharges: req.body.OtherCharges,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.INVENTORY_GRN_DELETED;
            else resMes = constants.INVENTORY_GRN_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventoryGRN.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.INVENTORY_GRN_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            let createResponse = await db.InventoryGRN.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
            // Update IsGRNGenerated flag of InventoryPO table
            await db.InventoryPO.update(
                {
                    IsGRNGenerated: true,
                },
                {
                    where: {
                        Id: req.body.POId,
                    },
                }
            );
            // Update Available Quantity in Inventory Item
            req.body.Items.forEach(async function (ele) {
                let dbItem = await db.InventoryItem.findOne({
                    where: {
                        Id: ele.ItemId,
                    },
                });
                let availableQuantity = dbItem.AvailableQuantity + Number(ele.Quantity);
                await db.InventoryItem.update(
                    {
                        AvailableQuantity: availableQuantity,
                    },
                    {
                        where: {
                            Id: ele.ItemId,
                        },
                    }
                );
            });
            req.body.Id = createResponse.Id;
        }
        await UpdateGRNItemMapping(req.body, res);
        auditLog.addAuditLogs(
            AuditModules.Grn,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.GRNNumber
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function UpdateGRNItemMapping(reqData, res) {
    try {
        await db.InventoryGRNItemMapping.destroy({
            where: {
                GRNId: reqData.Id,
            },
        });
        if (!reqData.IsDeleted) {
            reqData.Items.forEach((ele) => {
                ele.GRNId = reqData.Id;
                delete ele.Id;
            });
            await db.InventoryGRNItemMapping.bulkCreate(reqData.Items);
        }
        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

//Get all GRN
exports.GetAllGRN = async function (req, res) {
    try {
        let poNumberFilter = [];

        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'PONumber') {
                    poNumberFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'PONumber');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'PONumber') {
                sort = [{ model: db.InventoryPO, as: 'POIdData' }, 'PONumber', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.InventoryGRN.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            attributes: {
                include: [[Sequelize.literal('CreatedByData.FirstName'), 'RaisedBy']],
            },
            include: [
                {
                    model: db.InventoryPO,
                    as: 'POIdData',
                    attributes: ['Id', 'PONumber'],
                    required: false,
                    where: poNumberFilter,
                    include: [
                        {
                            model: db.InventoryStore,
                            as: 'StoreIdData',
                            attributes: ['Name'],
                        },
                        {
                            model: db.InventorySupplier,
                            as: 'SupplierIdData',
                            attributes: ['Name'],
                            required: false,
                        },
                    ],
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: ['Id'],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.Grn,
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

// Get Inventory GRN Name and Id
exports.GetAllGRNName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.InventoryGRN.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            order: [['Name', 'ASC']],
        });
        return res.json({
            data: responseData,
            message: constants.INVENTORY_GRN_GET_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Items for edit GRN
exports.GetDataToEditGRN = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = {};
        responseData.Items = await db.InventoryGRNItemMapping.findAll({
            where: {
                GRNId: Number(req.params.grnId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ItemIdData.Name'), 'Name'],
                    [Sequelize.literal('ItemIdData.Code'), 'Code'],
                    [Sequelize.literal('ItemIdData.ExpiryDate'), 'ExpiryDate'],
                ],
            },
            include: [
                {
                    model: db.InventoryItem,
                    as: 'ItemIdData',
                    attributes: ['Id'],
                },
            ],
        });
        responseData.GRNDetail = await db.InventoryGRN.findOne({
            where: {
                Id: Number(req.params.grnId),
            },
        });
        responseData.POList = await db.InventoryPO.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'PONumber'],
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get New Request Number
exports.GetNewRequestNumber = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let newNumber = await common.getNewNumberBasedOnDbRecords(
            constants.TABLE_InventoryItemRequest,
            'RequestNo',
            Number(req.token.BranchId)
        );
        if (!newNumber) newNumber = 'Request-1';
        return res.json({
            status: HttpStatusCode.OK,
            data: { RequestNo: newNumber },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get New PO Number
exports.GetNewPONumber = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let newNumber = await common.getNewNumberBasedOnDbRecords(constants.TABLE_InventoryPO, 'PONumber', Number(req.token.BranchId));
        if (!newNumber) newNumber = 'PO-1';
        return res.json({
            status: HttpStatusCode.OK,
            data: { RequestNo: newNumber },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get New GRN Number
exports.GetNewGRNNumber = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let newNumber = await common.getNewNumberBasedOnDbRecords(constants.TABLE_InventoryGRN, 'GRNNumber', Number(req.token.BranchId));
        if (!newNumber) newNumber = 'GRN-1';
        return res.json({
            status: HttpStatusCode.OK,
            data: { GRNNo: newNumber },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
