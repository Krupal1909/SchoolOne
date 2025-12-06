const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const bankAccountTypeModel = {
    AccountHolderName: 'required',
};

// Manage BankAccount
exports.ManageBankAccount = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, bankAccountTypeModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            BankAccountTypeId: Number(req.body.BankAccountTypeId),
            StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId ? req.token.StudentAcademicYearMappingId : null,
            AccountHolderName: req.body.AccountHolderName,
            AccountNumber: req.body.AccountNumber,
            BankName: req.body.BankName,
            BranchName: req.body.BranchName,
            IfscCode: req.body.IfscCode,
            SwiftCode: req.body.SwiftCode,
            gstNumber: req.body.gstNumber,
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            Remarks: req.body.Remarks,
            BranchId: Number(req.token.BranchId),
            UserId: Number(req.token.UserId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.BankAccount.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.BANK_ACCOUNT_DELETED : con.BANK_ACCOUNT_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.BANK_ACCOUNT_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.BankAccount.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.BankAccount,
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

//Get all BankAccount
exports.GetAllBankAccount = async function (req, res) {
    try {
        let responseData = await db.BankAccount.findAndCountAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
                UserId: Number(req.token.UserId),
            },
            order: [['CreatedOn', 'DESC']],
            include: [
                {
                    model: db.BankAccountType,
                    as: 'BankAccountType',
                    attributes: ['Id', 'Name'],
                },
            ],
        });

        responseData.count = responseData.rows.length;

        responseData.rows.forEach((data) => {
            data.Attachment = JSON.parse(data.Attachment);
        });

        auditLog.addAuditLogs(
            AuditModules.BankAccount,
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

//Get all BankAccount
exports.GetAllBankAccountName = async function (req, res) {
    try {
        let responseData = await db.BankAccount.findAll({
            where: { AcademicYearId: Number(req.token.AcademicYearId), BranchId: Number(req.token.BranchId), IsDeleted: false },
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get BankAccount By Id
exports.GetBankAccountById = async function (req, res) {
    try {
        const responseData = await db.BankAccount.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.BankAccountType,
                    as: 'BankAccountType',
                    attributes: ['Id', 'Name'],
                },
            ],
        });

        responseData.Attachment = JSON.parse(responseData.Attachment);

        auditLog.addAuditLogs(
            AuditModules.BankAccount,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
