const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const balanceSheetModel = {
    Name: 'required',
};

const balanceSheetTransactionModel = {
    Title: 'required',
    Amount: 'required',
    Date: 'required',
    Type: 'required',
    BalanceSheetId: 'required',
};

// Manage BalanceSheet
exports.ManageBalanceSheet = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, balanceSheetModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.body.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.BalanceSheet.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    // AcademicYearId: Number(req.body.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.BALANCE_SHEET_DELETED : con.BALANCE_SHEET_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.BALANCE_SHEET_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.BalanceSheet.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.BalanceSheet,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Balance Sheet
exports.GetAllBalanceSheet = async function (req, res) {
    try {
        let responseData = await db.BalanceSheet.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name', 'AcademicYearId'],
            include: [
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: ['Id', 'Title'],
                },
                {
                    model: db.BalanceSheetTransaction,
                    as: 'BalanceSheetTransactions',
                    attributes: ['Type', 'FinalAmount'],
                    where: { IsDeleted: false },
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        const balanceSheets = responseData.rows.map((sheet) => {
            const transactions = sheet.BalanceSheetTransactions;
            const incomeTransactions = transactions.filter((t) => t.Type === 1 || t.Type === 3);
            const expenseTransactions = transactions.filter((t) => t.Type === 2);

            const totalIncomeAmount = incomeTransactions.reduce((sum, t) => sum + t.FinalAmount, 0);
            const totalExpenseAmount = expenseTransactions.reduce((sum, t) => sum + t.FinalAmount, 0);

            return {
                Id: sheet.Id,
                Name: sheet.Name,
                AcademicYearId: sheet.AcademicYearId,
                AcademicYear: sheet.AcademicYear,
                TotalIncomeAmount: totalIncomeAmount,
                TotalExpenseAmount: totalExpenseAmount,
            };
        });

        auditLog.addAuditLogs(
            AuditModules.BalanceSheet,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: balanceSheets,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllBalanceSheetName = async function (req, res) {
    try {
        let responseData = await db.BalanceSheet.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.BalanceSheet,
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

//Get BalanceSheet By Id
exports.GetBalanceSheetById = async function (req, res) {
    try {
        const responseData = await db.BalanceSheet.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name', 'AcademicYearId'],
            include: [
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: ['Id', 'Title'],
                },
                {
                    model: db.BalanceSheetTransaction,
                    as: 'BalanceSheetTransactions',
                    where: {
                        IsDeleted: false,
                    },
                    include: [
                        {
                            model: db.IncomeExpenseCategory,
                            as: 'IncomeExpenseCategory',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
            ],
        });

        if (!responseData) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Balance Sheet not found',
            });
        }

        const transactions = responseData.BalanceSheetTransactions;

        transactions.forEach((data) => {
            data.Attachment = JSON.parse(data.Attachment);
        });

        const incomeTransactions = transactions.filter((t) => t.Type === 1 || t.Type === 3);
        const expenseTransactions = transactions.filter((t) => t.Type === 2);

        const totalIncomeAmount = incomeTransactions.reduce((sum, t) => sum + t.FinalAmount, 0);
        const totalExpenseAmount = expenseTransactions.reduce((sum, t) => sum + t.FinalAmount, 0);

        const balanceSheet = {
            IncomeTransactions: incomeTransactions,
            ExpenseTransactions: expenseTransactions,
            TotalIncomeAmount: totalIncomeAmount,
            TotalExpenseAmount: totalExpenseAmount,
        };

        auditLog.addAuditLogs(
            AuditModules.BalanceSheet,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
            false
        );
        return res.json({
            data: balanceSheet,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetBalanceSheetReport = async function (req, res) {
    try {
        const { StartDate, EndDate, Id } = req.body;

        const whereClause = {
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        };

        if (Id) {
            whereClause.Id = Number(Id);
        }

        const responseData = await db.BalanceSheet.findAll({
            where: whereClause,
            attributes: ['Id', 'Name', 'AcademicYearId'],
            include: [
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: ['Id', 'Title'],
                },
                {
                    model: db.BalanceSheetTransaction,
                    as: 'BalanceSheetTransactions',
                },
            ],
        });

        let filteredData = [];

        responseData.forEach((balanceSheet) => {
            const transactions = balanceSheet.BalanceSheetTransactions;

            transactions.forEach((data) => {
                data.Attachment = JSON.parse(data.Attachment);
            });

            let reportData = transactions.filter((t) => t.Type === 1 || t.Type === 2 || t.Type === 3);

            if (StartDate && EndDate) {
                const startDate = new Date(StartDate);
                const endDate = new Date(EndDate);
                reportData = reportData.filter((t) => new Date(t.Date) >= startDate && new Date(t.Date) <= endDate);
            }

            filteredData.push(...reportData);
        });

        auditLog.addAuditLogs(
            AuditModules.BalanceSheet,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
            false
        );

        return res.json({
            data: filteredData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Gst Sheet
exports.GetAllGstType = async function (req, res) {
    try {
        let responseData = await db.GstType.findAndCountAll({
            where: { IsDeleted: false },
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.BalanceSheet,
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

//Get all Tax Value
exports.GetAllTaxValue = async function (req, res) {
    try {
        let responseData = await db.TaxValue.findAndCountAll({
            where: { IsDeleted: false },
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.BalanceSheet,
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

// Manage BalanceSheet
exports.ManageBalanceSheetTransaction = async function (req, res) {
    try {
        let resMes = '';

        let { isValidate, validationError } = await validator(req.body, balanceSheetTransactionModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        if (req.body.Type === 1) {
            if (!req.body.BillType) {
                return res.json({
                    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                    data: 'BillType is required.',
                });
            }
            if (req.body.BillType === 2) {
                if (!req.body.TaxAmountType) {
                    return res.json({
                        status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                        data: 'TaxAmountType is required.',
                    });
                }
                if (!req.body.GstTypeId) {
                    return res.json({
                        status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                        data: 'GstTypeId is required.',
                    });
                }
                if (!req.body.TaxValueId) {
                    return res.json({
                        status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                        data: 'TaxValueId is required.',
                    });
                }
            }
        }

        let objToManage = {
            Title: req.body.Title,
            Type: req.body.Type,
            Amount: req.body.Amount,
            Date: req.body.Date,
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            IncomeExpenseCategoryId: req.body.IncomeExpenseCategoryId,
            BillType: req.body.BillType,
            TaxAmountType: req.body.TaxAmountType,
            GstTypeId: req.body.GstTypeId,
            TaxValueId: req.body.TaxValueId,
            BalanceSheetId: req.body.BalanceSheetId,
            BranchId: Number(req.token.BranchId),
        };

        if (req.body.Type === 2 || req.body.Type === 3) {
            objToManage.FinalAmount = req.body.Amount;
        } else if (req.body.Type === 1) {
            if (req.body.BillType === 2) {
                if (req.body.TaxAmountType === 2) {
                    let taxPercentage = 0;
                    if (req.body.TaxValueId === 1) {
                        taxPercentage = 5;
                    } else if (req.body.TaxValueId === 2) {
                        taxPercentage = 12;
                    } else if (req.body.TaxValueId === 3) {
                        taxPercentage = 18;
                    }
                    objToManage.FinalAmount = req.body.Amount + req.body.Amount * (taxPercentage / 100);
                } else if (req.body.TaxAmountType === 1) {
                    objToManage.FinalAmount = req.body.Amount;
                }
            } else if (req.body.BillType === 1 || req.body.BillType === undefined || req.body.BillType === null) {
                objToManage.FinalAmount = req.body.Amount;
            }
        }

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted === true;

            await db.BalanceSheetTransaction.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                },
            });

            resMes = objToManage.IsDeleted ? con.BALANCE_SHEET_TRANSACTION_DELETED : con.BALANCE_SHEET_TRANSACTION_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.BALANCE_SHEET_TRANSACTION_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.BalanceSheetTransaction.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.BalanceSheetTransaction,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
