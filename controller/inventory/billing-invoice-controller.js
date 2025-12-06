var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
const db = require('../../models');
var constants = require('../../constant');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const puppeteer = require('puppeteer');

const itemBillingModel = {
    StoreId: 'required',
    // Name: 'required',
};

//Manage Billing Invoice
exports.ManageBillingInvoice = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, itemBillingModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // Update Available Quantity in Inventory Item Start
        var dbItems = await db.InventoryItem.findAll({
            where: {
                Id: req.body.Items.map((ele) => ele.ItemId),
            },
        });
        let dbItemMappingList = await db.InventoryBillingItemMapping.findAll({
            where: {
                ItemId: req.body.Items.map((ele) => ele.ItemId),
            },
        });
        let errMessage = false;
        let availableQuantity;
        await req.body.Items.forEach(async function (ele) {
            var dbItem = dbItems.find((e) => e.Id == ele.ItemId);
            let dbItemMapping = dbItemMappingList.find((e) => e.ItemId == ele.ItemId);
            if (req.body.Id) availableQuantity = dbItem.AvailableQuantity - (ele.Quantity - dbItemMapping.Quantity);
            else if (req.body.IsDeleted) availableQuantity = dbItem.AvailableQuantity + dbItemMapping.Quantity;
            else availableQuantity = dbItem.AvailableQuantity - ele.Quantity;
            if (availableQuantity < 0) {
                let valuesToReplace = [Math.abs(availableQuantity), dbItem.Name];
                errMessage = constants.ERR_NEED_PO_TO_ISSUE_REQUEST.replace(/%(\d+)/g, (_, n) => valuesToReplace[+n - 1]);
                return;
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
        if (errMessage)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: errMessage,
            });
        // Update Available Quantity in Inventory Item End

        let objToManage = new Object({
            StoreId: req.body.StoreId,
            IssuedTo: req.body.IssuedTo,
            IssuedToRoleId: req.body.IssuedTo,
            // Name: "Abc",
            Address: req.body.Address,
            InvoiceNo: req.body.InvoiceNo,
            Date: req.body.Date,
            SubTotal: req.body.SubTotal,
            Tax: req.body.Tax,
            Total: req.body.Total,
            IsPaid: req.body.IsPaid,
            AdditionalChargeJson: JSON.stringify(req.body.AdditionalChargeJson),
            DiscountJson: JSON.stringify(req.body.DiscountJson),
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.BILLING_INVOICE_DELETED;
            else resMes = constants.BILLING_INVOICE_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.InventoryBillingInvoice.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.BILLING_INVOICE_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            let createResponse = await db.InventoryBillingInvoice.create(objToManage);
            req.body.Id = createResponse.Id;
            auditAction = enums.AuditAction.Created.key;
        }
        await UpdateBillingItemMapping(req.body, res);
        auditLog.addAuditLogs(
            AuditModules.BillingInvoice,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.InvoiceNo,
            false
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function UpdateBillingItemMapping(reqData, res) {
    try {
        await db.InventoryBillingItemMapping.destroy({
            where: {
                BillingId: reqData.Id,
            },
        });
        if (!reqData.IsDeleted) {
            reqData.Items.forEach((ele) => (ele.BillingId = reqData.Id));
            await db.InventoryBillingItemMapping.bulkCreate(reqData.Items);
        }
        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

//Get Data to edit Billing Invoice
exports.GetDataToEditBillingInvoice = async function (req, res) {
    try {
        let responseData = {};
        responseData.BillingInvoice = {};
        responseData.Items = {};
        responseData.BillingInvoice = await db.InventoryBillingInvoice.findOne({
            where: {
                Id: Number(req.params.billingId),
            },
        });
        responseData.Items = await db.InventoryBillingItemMapping.findAll({
            where: {
                BillingId: Number(req.params.billingId),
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

//Get all Billing Invoice
exports.GetAllBillingInvoice = async function (req, res) {
    try {
        let issuedToFilter = [];
        let storeFilter = [];

        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'IssuedToUserName') {
                    issuedToFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Store') {
                    storeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'IssuedToUserName') {
                sort = [{ model: db.User, as: 'IssuedToData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'Store') {
                sort = [{ model: db.InventoryStore, as: 'StoreIdData' }, 'Name', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.InventoryBillingInvoice.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('StoreIdData.Name'), 'Store'],
                    [Sequelize.literal('IssuedToData.FirstName'), 'IssuedToUserName'],
                ],
            },
            include: [
                {
                    model: db.InventoryStore,
                    as: 'StoreIdData',
                    attributes: ['Id'],
                    where: storeFilter,
                },
                {
                    model: db.User,
                    as: 'IssuedToData',
                    attributes: ['Id'],
                    where: issuedToFilter,
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.BillingInvoice,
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

// Get data to download invoice
exports.GetDataToDownloadInvoice = async function (req, res) {
    try {
        let responseData = {};
        responseData.BillingInvoice = {};
        responseData.Items = {};
        responseData.BillingInvoice = await db.InventoryBillingInvoice.findOne({
            where: {
                Id: Number(req.params.billingId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('StoreIdData.Name'), 'Store'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'CreatedBy'],
                    [Sequelize.literal('IssuedToData.FirstName'), 'IssuedToUserName'],
                    [Sequelize.literal('IssuedToData.Email'), 'IssuedToUserEmail'],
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
                },
                {
                    model: db.User,
                    as: 'IssuedToData',
                    attributes: ['Id'],
                },
            ],
        });
        responseData.Items = await db.InventoryBillingItemMapping.findAll({
            where: {
                BillingId: Number(req.params.billingId),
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

// Download Billing Invoice
exports.DownloadBillingInvoice = async function (req, res) {
    let page, browser;
    try {
        let dbData = {};
        dbData.BillingInvoice = {};
        dbData.Items = {};
        dbData.BillingInvoice = await db.InventoryBillingInvoice.findOne({
            where: {
                Id: Number(req.params.billingId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('StoreIdData.Name'), 'PayToStoreName'],
                    [Sequelize.literal('StoreIdData.Code'), 'PayToStoreCode'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'CreatedBy'],
                    [Sequelize.literal('IssuedToData.FirstName'), 'InvoicedToUserName'],
                    // [Sequelize.literal('IssuedToData.Email'), 'InvoicedToUserEmail']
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
                },
                {
                    model: db.User,
                    as: 'IssuedToData',
                    attributes: ['Id'],
                },
            ],
        });
        dbData.Items = await db.InventoryBillingItemMapping.findAll({
            where: {
                BillingId: Number(req.params.billingId),
            },
        });
        dbData.BillingInvoice = JSON.parse(JSON.stringify(dbData.BillingInvoice));
        dbData.BillingInvoice.ItemDetails = '';
        dbData.Items.forEach((item, ind) => {
            dbData.BillingInvoice.ItemDetails +=
                `<tr>
                        <td width="20%" class="` +
                (ind == 0 ? `border-0` : ``) +
                `">` +
                item.Code +
                `</td>
                        <td width="35%" class="text-left  ` +
                (ind == 0 ? `border-0` : ``) +
                `">` +
                item.Name +
                `</td>
                        <td width="15%" class="text-center ` +
                (ind == 0 ? `border-0` : ``) +
                `">₹` +
                item.UnitPrice +
                `</td>
                        <td width="15%" class="text-center ` +
                (ind == 0 ? `border-0` : ``) +
                `">` +
                item.Quantity +
                `</td>
                        <td width="15%" class="text-right ` +
                (ind == 0 ? `border-0` : ``) +
                `">₹` +
                item.Total +
                `</td>
                        </tr>`;
        });
        dbData.BillingInvoice.AdditionalCharges = '';
        if (dbData.BillingInvoice.AdditionalChargeJson) {
            dbData.BillingInvoice.AdditionalChargeJson = JSON.parse(dbData.BillingInvoice.AdditionalChargeJson);
            dbData.BillingInvoice.AdditionalChargeJson.forEach((add, ind) => {
                dbData.BillingInvoice.AdditionalCharges +=
                    `<tr>
                <td class="col-3 ` +
                    (ind == 0 ? `border-0` : ``) +
                    `">` +
                    add.Name +
                    `</td>
                <td class="col-2 text-right ` +
                    (ind == 0 ? `border-0` : ``) +
                    `">₹` +
                    add.Amount +
                    `</td>
            </tr>`;
            });
        }
        dbData.BillingInvoice.Discounts = '';
        if (dbData.BillingInvoice.DiscountJson) {
            dbData.BillingInvoice.DiscountJson = JSON.parse(dbData.BillingInvoice.DiscountJson);
            dbData.BillingInvoice.DiscountJson.forEach((disc, ind) => {
                dbData.BillingInvoice.Discounts +=
                    `<tr>
                <td class="col-3 ` +
                    (ind == 0 ? `border-0` : ``) +
                    `">` +
                    disc.Name +
                    `</td>
                <td class="col-2 text-right ` +
                    (ind == 0 ? `border-0` : ``) +
                    `">₹` +
                    disc.Amount +
                    `</td>
            </tr>`;
            });
        }

        var fs = require('fs');
        var html = common.readFileAsync(__dirname + '/invoice.html', 'utf8');
        var handlebars = require('handlebars');

        var template = handlebars.compile(html);
        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            // args: ['--no-sandbox'],
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        var htmlToSend = template(dbData.BillingInvoice);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend, { waitUntil: 'load' });
        var pdfBuffer = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
        await page.close();
        await browser.close();
        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
        });
        res.end(pdfBuffer);
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
};

//get Data to create Billing Invoice
exports.GetStoreListToCreateInvoice = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let dbItems = await db.InventoryItem.findAll({
            where: {
                IsDeleted: false,
                BranchId: parseInt(req.token.BranchId),
                IsSellable: true,
            },
        });
        let sellableStoreIds = dbItems.map((ele) => ele.StoreId);
        let responseData = await db.InventoryStore.findAll({
            where: {
                Id: {
                    $in: sellableStoreIds,
                },
            },
            attributes: ['Id', 'Name'],
        });
        return res.json({
            data: responseData,
            message: constants.STORE_GET_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get Data to create Billing Invoice
exports.GetItemListByStoreIdToCreateInvoice = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.InventoryItem.findAll({
            where: {
                IsDeleted: false,
                BranchId: parseInt(req.token.BranchId),
                IsSellable: true,
                StoreId: parseInt(req.params.storeId),
            },
        });
        return res.json({
            data: responseData,
            message: constants.STORE_GET_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
