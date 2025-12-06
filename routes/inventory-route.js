const storeCont = require('../controller/inventory/store-controller');
const itemCont = require('../controller/inventory/item-controller');
const supplierCont = require('../controller/inventory/supplier-controller');
const requestPoGrn = require('../controller/inventory/request-po-grn-controller');
const billingInvoice = require('../controller/inventory/billing-invoice-controller');
const reportCont = require('../controller/inventory/reports-controller');
const validateUser = require('../utilities/validate-user');
const authPermission = require('../middlewares/permission.middleware');
const modules = require('../utilities/modules');

module.exports = function (app) {
    // Store Management
    app.post('/manageStoreCategory', validateUser, authPermission([modules.inventory_management_store_categories_add, modules.inventory_management_store_categories_edit, modules.inventory_management_store_categories_delete]), storeCont.ManageStoreCategory);
    app.post('/manageStoreType', validateUser, authPermission([modules.inventory_management_store_types_add, modules.inventory_management_store_types_edit, modules.inventory_management_store_types_delete]), storeCont.ManageStoreType);
    app.post('/manageStore', validateUser, authPermission([modules.inventory_management_stores_add, modules.inventory_management_stores_edit, modules.inventory_management_stores_delete]), storeCont.ManageStore);
    app.get('/getAllStoreCategory', validateUser, authPermission([modules.inventory_management_store_categories_view]), storeCont.GetAllStoreCategory);
    app.get('/getAllStoreType', validateUser, authPermission([modules.inventory_management_store_types_view]), storeCont.GetAllStoreType);
    app.post('/getAllStore', validateUser, authPermission([modules.inventory_management_stores_view]), storeCont.GetAllStore);
    app.get('/getAllStoreTypeName', validateUser, storeCont.GetAllStoreTypeName);
    app.get('/getAllStoreCategoryName', validateUser, storeCont.GetAllStoreCategoryName);
    app.get('/getAllStoreName', validateUser, storeCont.GetAllStoreName);
    app.get('/getAllStoreTypeAndCategory', validateUser, storeCont.GetAllStoreTypeAndCategory);

    // Item Management
    app.post('/manageItemCategory', validateUser, authPermission([modules.inventory_management_item_categories_add, modules.inventory_management_item_categories_edit, modules.inventory_management_item_categories_delete]), itemCont.ManageItemCategory);
    app.post('/manageItem', validateUser, authPermission([modules.inventory_management_store_items_add, modules.inventory_management_store_items_edit, modules.inventory_management_store_items_delete]), itemCont.ManageItem);
    app.get('/getAllItemCategory', validateUser, authPermission([modules.inventory_management_item_categories_view]), itemCont.GetAllItemCategory);
    app.post('/getAllItem', validateUser, authPermission([modules.inventory_management_store_items_view]), itemCont.GetAllItem);
    app.get('/getAllItemName/:storeId', itemCont.GetAllItemName);

    // Supplier Management
    app.post('/manageSupplierType', validateUser, authPermission([modules.inventory_management_supplier_type_add, modules.inventory_management_supplier_type_edit, modules.inventory_management_supplier_type_delete]), supplierCont.ManageSupplierType);
    app.post('/manageSupplier', validateUser, authPermission([modules.inventory_management_suppliers_add, modules.inventory_management_suppliers_edit, modules.inventory_management_suppliers_delete]), supplierCont.ManageSupplier);
    app.get('/getAllSupplierType', validateUser, authPermission([modules.inventory_management_supplier_type_view]), supplierCont.GetAllSupplierType);
    app.post('/getAllSupplier', validateUser, authPermission([modules.inventory_management_suppliers_view]), supplierCont.GetAllSupplier);
    app.get('/getAllSupplierTypeName', validateUser, supplierCont.GetAllSupplierTypeName);
    app.get('/getAllSupplierName', validateUser, supplierCont.GetAllSupplierName);

    // Request Item Management
    app.post('/manageItemRequest', validateUser, authPermission([modules.inventory_management_item_requests_add, modules.inventory_management_item_requests_edit, modules.inventory_management_item_requests_delete, modules.inventory_management_item_requests_issue_item_requests, modules.inventory_management_item_requests_reject_item_requests]), requestPoGrn.ManageItemRequest);
    app.post('/getAllItemRequest', validateUser, authPermission([modules.inventory_management_item_requests_view]), requestPoGrn.GetAllItemRequest);
    app.get('/getAllItemRequestName', validateUser, requestPoGrn.GetAllItemRequestName);
    app.get('/getDataToEditRequest/:requestId', validateUser, authPermission([modules.inventory_management_item_requests_view_item_requests]), requestPoGrn.GetDataToEditRequest);
    app.get('/getNewRequestNumber', validateUser, requestPoGrn.GetNewRequestNumber);

    // Manage Purchase Order
    app.post('/managePurchaseOrder', validateUser, authPermission([modules.inventory_management_purchase_orders_add, modules.inventory_management_purchase_orders_edit, modules.inventory_management_purchase_orders_delete, modules.inventory_management_purchase_orders_issue_purchase_orders, modules.inventory_management_purchase_orders_reject_purchase_orders]), requestPoGrn.ManagePurchaseOrder);
    app.post('/getAllPurchaseOrder', validateUser, authPermission([modules.inventory_management_purchase_orders_view]), requestPoGrn.GetAllPurchaseOrder);
    app.get('/getAllPurchaseOrderNameForGRN', validateUser, requestPoGrn.GetAllPurchaseOrderNameForGRN);
    app.get('/getDataToEditPurchaseOrder/:poId', validateUser, authPermission([modules.inventory_management_purchase_orders_view_purchase_orders]), requestPoGrn.GetDataToEditPurchaseOrder);
    app.get('/getDataToCreateOrUpdatePO', validateUser, requestPoGrn.GetDataToCreateOrUpdatePO);
    app.get('/getNewPONumber', validateUser, requestPoGrn.GetNewPONumber);

    // Manage GRN
    app.post('/manageGRN', validateUser, authPermission([modules.inventory_management_grn_add]), requestPoGrn.ManageGRN);
    app.post('/getAllGRN', validateUser, authPermission([modules.inventory_management_grn_view]), requestPoGrn.GetAllGRN);
    app.get('/getAllGRNName', validateUser, requestPoGrn.GetAllGRNName);
    app.get('/getDataToEditGRN/:grnId', validateUser, authPermission([modules.inventory_management_grn_view_grn]), requestPoGrn.GetDataToEditGRN);
    app.get('/getNewGRNNumber', validateUser, requestPoGrn.GetNewGRNNumber);

    // Manage Billing Invoice
    app.post('/manageBillingInvoice', validateUser, authPermission([modules.inventory_management_billing_and_invoices_add]), billingInvoice.ManageBillingInvoice);
    app.post('/getAllBillingInvoice', validateUser, authPermission([modules.inventory_management_billing_and_invoices_view]), billingInvoice.GetAllBillingInvoice);
    app.get('/getDataToEditBillingInvoice/:billingId', validateUser, authPermission([modules.inventory_management_billing_and_invoices_view_billing_and_invoices]), billingInvoice.GetDataToEditBillingInvoice);
    app.get('/getDataToDownloadInvoice/:billingId', validateUser, authPermission([modules.inventory_management_billing_and_invoices_view]), billingInvoice.GetDataToDownloadInvoice);
    app.get('/downloadBillingInvoice/:billingId', validateUser, authPermission([modules.inventory_management_billing_and_invoices_view]), billingInvoice.DownloadBillingInvoice);
    app.get('/getStoreListToCreateInvoice', validateUser, billingInvoice.GetStoreListToCreateInvoice);
    app.get('/getItemListByStoreIdToCreateInvoice/:storeId', validateUser, billingInvoice.GetItemListByStoreIdToCreateInvoice);
    // app.post('/manageSuppliers', itemCont.ManageSupplier)+
    // app.post('/supplierListKendo', itemCont.getAllSupplierServerSide)

    // app.post('/manageSupplierTypes', itemCont.ManageSupplierTypes)
    // app.get('/supplierTypeList/:branchId', itemCont.getSupplierTypes)

    // Reports
    app.post('/getStockReportData', validateUser, authPermission([modules.inventory_management_reports_generate]), reportCont.GetStockReportData);
    app.post('/getPOReportData', validateUser, reportCont.GetPOReportData);
    app.post('/getItemRequestReportData', validateUser, reportCont.GetItemRequestReportData);
    app.post('/getItemByStoreIds', validateUser, reportCont.GetItemByStoreIds);
};
