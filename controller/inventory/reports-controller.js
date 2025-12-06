var HttpStatusCode = require('http-status-codes');
var Sequelize = require('sequelize');
const db = require('../../models');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

// Stock Report
exports.GetStockReportData = async function (req, res) {
    try {
        let matchCond = { IsDeleted: false, BranchId: Number(req.token.BranchId) };
        if (req.body.StoreIds && req.body.StoreIds.length > 0)
            matchCond.StoreId = {
                $in: req.body.StoreIds,
            };
        if (req.body.CategoryIds && req.body.CategoryIds.length > 0)
            matchCond.CategoryId = {
                $in: req.body.CategoryIds,
            };

        let responseData = await db.InventoryItem.findAndCountAll({
            where: matchCond,
            include: [
                {
                    as: 'StoreIdData',
                    model: db.InventoryStore,
                    attributes: [],
                },
                {
                    as: 'CategoryIdData',
                    model: db.InventoryItemCategory,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('StoreIdData.Name'), 'StoreName'],
                    [Sequelize.literal('CategoryIdData.Name'), 'Category'],
                    [Sequelize.literal('CategoryIdData.Name'), 'Category'],
                ],
            },
        });
        auditLog.addAuditLogs(
            AuditModules.InvReport,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Purchase Order Reports
exports.GetPOReportData = async function (req, res) {
    try {
        let matchCond = {};
        let poMatchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        };

        if (req.body.ItemIds && req.body.ItemIds.length > 0)
            matchCond.ItemId = {
                $in: req.body.ItemIds,
            };

        if (req.body.StoreIds && req.body.StoreIds.length > 0)
            poMatchCond.StoreId = {
                $in: req.body.StoreIds,
            };

        if (req.body.SupplierIds && req.body.SupplierIds.length > 0)
            poMatchCond.SupplierId = {
                $in: req.body.SupplierIds,
            };

        if (req.body.StartDate) {
            if (!req.body.EndDate) req.body.EndDate - new Date();
            poMatchCond.Date = {
                $and: {
                    $gte: req.body.StartDate,
                    $lte: req.body.EndDate,
                },
            };
        }

        if (req.body.Status) {
            poMatchCond.Status = req.body.Status;
        }

        if (req.body.IsGRNGenerated || req.body.IsGRNGenerated == false) {
            poMatchCond.IsGRNGenerated = req.body.IsGRNGenerated;
        }

        let responseData = await db.InventoryPOItemMapping.findAndCountAll({
            where: matchCond,
            include: [
                {
                    as: 'POIdData',
                    model: db.InventoryPO,
                    where: poMatchCond,
                    include: [
                        {
                            as: 'SupplierIdData',
                            model: db.InventorySupplier,
                            attributes: [],
                        },
                        {
                            as: 'RequestIdData',
                            model: db.InventoryItemRequest,
                            attributes: [],
                        },
                        {
                            as: 'CreatedByData',
                            model: db.User,
                            attributes: [],
                        },
                    ],
                    attributes: [],
                },
                {
                    as: 'ItemIdData',
                    model: db.InventoryItem,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('POIdData.SupplierIdData.Name'), 'SupplierName'],
                    [Sequelize.col('POIdData.RequestIdData.RequestNo'), 'RequestNo'],
                    [Sequelize.literal('ItemIdData.Name'), 'Item'],
                    [Sequelize.literal('POIdData.PONumber'), 'PONumber'],
                    [Sequelize.literal('POIdData.Date'), 'PODate'],
                    [Sequelize.literal('POIdData.Status'), 'Status'],
                    [Sequelize.literal('POIdData.IsGRNGenerated'), 'IsGRNGenerated'],
                    [Sequelize.col('POIdData.CreatedByData.FirstName'), 'CreatedByFirstName'],
                    [Sequelize.col('POIdData.CreatedByData.LastName'), 'CreatedByLastName'],
                    [Sequelize.literal('POIdData.CreatedOn'), 'CreatedOn'],
                ],
            },
        });
        auditLog.addAuditLogs(
            AuditModules.InvReport,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Item Request Reports
exports.GetItemRequestReportData = async function (req, res) {
    try {
        let matchCond = {};
        let itemReqMatchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        };

        if (req.body.ItemIds && req.body.ItemIds.length > 0)
            matchCond.ItemId = {
                $in: req.body.ItemIds,
            };

        if (req.body.UserIds && req.body.UserIds.length > 0)
            itemReqMatchCond.CreatedBy = {
                $in: req.body.UserIds,
            };

        if (req.body.StoreIds && req.body.StoreIds.length > 0)
            itemReqMatchCond.StoreId = {
                $in: req.body.StoreIds,
            };

        if (req.body.RequestFromDate && req.body.RequestToDate) {
            req.body.RequestFromDate = await common.addDaysSetHours(0, req.body.RequestFromDate.split('T')[0], 0, 0, 0);
            req.body.RequestToDate = await common.addDaysSetHours(0, req.body.RequestToDate.split('T')[0], 23, 59, 59);
            itemReqMatchCond.CreatedOn = {
                $and: {
                    $gte: req.body.RequestFromDate,
                    $lte: req.body.RequestToDate,
                },
            };
        }

        if (req.body.ExpectedFromDate && req.body.ExpectedToDate) {
            itemReqMatchCond.ExpectedDate = {
                $and: {
                    $gte: req.body.ExpectedFromDate,
                    $lte: req.body.ExpectedToDate,
                },
            };
        }

        if (req.body.Status) {
            itemReqMatchCond.Status = req.body.Status;
        }

        if (req.body.IsPoGenerated || req.body.IsPoGenerated == false) {
            itemReqMatchCond.IsPoGenerated = req.body.IsPoGenerated;
        }

        let responseData = await db.InventoryRequestItemMapping.findAndCountAll({
            where: matchCond,
            include: [
                {
                    as: 'RequestIdData',
                    model: db.InventoryItemRequest,
                    where: itemReqMatchCond,
                    include: [
                        {
                            as: 'StoreIdData',
                            model: db.InventoryStore,
                            attributes: [],
                        },
                        {
                            as: 'CreatedByData',
                            model: db.User,
                            attributes: [],
                        },
                    ],
                    attributes: [],
                },
                {
                    as: 'ItemIdData',
                    model: db.InventoryItem,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('RequestIdData.StoreIdData.Name'), 'StoreName'],
                    [Sequelize.literal('ItemIdData.Name'), 'Item'],
                    [Sequelize.literal('RequestIdData.RequestNo'), 'RequestNo'],
                    [Sequelize.literal('RequestIdData.ExpectedDate'), 'ExpectedDate'],
                    [Sequelize.literal('RequestIdData.Status'), 'Status'],
                    [Sequelize.literal('RequestIdData.IsPOGenerated'), 'IsPOGenerated'],
                    [Sequelize.col('RequestIdData.CreatedByData.FirstName'), 'RequestByFirstName'],
                    [Sequelize.col('RequestIdData.CreatedByData.LastName'), 'RequestByLastName'],
                    [Sequelize.literal('RequestIdData.CreatedOn'), 'RequestOn'],
                ],
            },
        });
        auditLog.addAuditLogs(
            AuditModules.InvReport,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Items by StoreIds
exports.GetItemByStoreIds = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let matchCond = { IsDeleted: false, BranchId: Number(req.token.BranchId) };
        let responseData = await db.InventoryItem.findAndCountAll({
            where: matchCond,
            include: [
                {
                    as: 'StoreIdData',
                    model: db.InventoryStore,
                    where: {
                        Id: {
                            $in: req.body.StoreIds,
                        },
                    },
                    attributes: [],
                },
            ],
            attributes: ['Id', 'Name'],
        });
        return res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
