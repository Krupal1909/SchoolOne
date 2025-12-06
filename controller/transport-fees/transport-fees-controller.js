const db = require('../../models');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const HttpStatusCode = require('http-status-codes');
const constants = require('../../constant');
const Sequelize = require('sequelize');
const con = require('../../constant');
const config = require('../../config.json');
const fs = require('fs');
const puppeteer = require('puppeteer');
const handlebars = require('handlebars');
const AuditModules = require('../../constants/AuditModules.js');

const TransportFeesReceiptModel = {
    ReceiptNumber: 'required',
};
const TransportFeesPaymentModel = {
    AmountPaid: 'required',
    PayableAmount: 'required',
    ReceiptDate: 'required',
};
const TransporterSettingModel = {
    CompanyName: 'required',
};

// create, update and delete - Admission
exports.BulkAddTransportFees = async function (req, res) {
    try {
        // create object from request data
        let dataToCreate = [];

        let currentDate = await common.getDate();
        req.body.map((i) => {
            let totalAmount = Number(i.TotalAmount) || 0;
            let discountAmount = Number(i.Discount) || 0;
            if (totalAmount > 0) {
                dataToCreate.push({
                    StudentAcademicYearMappingId: i.StudentAcademicYearMappingId,
                    BranchId: Number(req.token.BranchId),
                    BusId: i.BusId,
                    StopId: i.StopId,
                    TotalAmount: totalAmount,
                    Discount: discountAmount,
                    PayableAmount: totalAmount - discountAmount,
                    DueDate: i.DueDate,
                    Remark: i.Remark,
                    Status: enums.FeesPaymentStatus.Pending.value,
                    CreatedBy: req.token.UserId,
                    CreatedOn: currentDate,
                });
            }
        });

        await db.TransportFees.bulkCreate(dataToCreate);
        auditLog.addAuditLogs(
            AuditModules.TransportFeesPayment,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToCreate
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: 'Transport Fees added Successfully!',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Transport Fees by class or location or section or subject
exports.GetAllTransportFees = async function (req, res) {
    try {
        // section filter
        if (req.body.SectionId) {
            req.body.SectionIds = [req.body.SectionId];
        }

        let stuAcaYearSectionMapping = [];
        if (req.body.SectionIds && req.body.SectionIds.length > 0) {
            stuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
                where: { SectionId: { $in: req.body.SectionIds } },
                include: [
                    {
                        model: db.StudentAcademicYearMapping,
                        attributes: [],
                        where: {
                            AcademicYearId: Number(req.token.AcademicYearId),
                        },
                    },
                ],
            });
        }

        // Student Academic Year Condition
        let StudentAcademicCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            IsActive: true,
            IsDeleted: false,
        };

        // location filter
        if (req.body.LocationId) {
            StudentAcademicCond.LocationId = req.body.LocationId;
        } else if (req.body.LocationIds && req.body.LocationIds.length > 0) {
            StudentAcademicCond.LocationId = { $in: req.body.LocationIds };
        }

        // if Class filter
        if (req.body.ClassId) {
            StudentAcademicCond.ClassId = req.body.ClassId;
        } else if (req.body.ClassIds && req.body.ClassIds.length > 0) {
            StudentAcademicCond.ClassId = { $in: req.body.ClassIds };
        }

        if (req.body.SectionIds && req.body.SectionIds.length > 0) {
            let studentSecAcaIds = [];
            studentSecAcaIds = [...new Set(stuAcaYearSectionMapping.map((i) => i.StudentAcademicYearMappingId))];
            StudentAcademicCond.Id = { $in: studentSecAcaIds };
        }

        // Student Condition
        let StudentCond = {
            IsDeleted: false,
            // IsInActive: false,
            IsStudentLeft: false,
            BranchId: Number(req.token.BranchId),
        };

        // if board filter
        if (req.body.BoardId) {
            StudentCond.BoardId = req.body.BoardId;
        } else if (req.body.BoardIds && req.body.BoardIds.length > 0) {
            StudentCond.BoardId = { $in: req.body.BoardIds };
        }

        // get find all students
        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: StudentAcademicCond,
            attributes: [
                'Id',
                'AcademicYearId',
                'StudentId',
                'ClassId',
                'LocationId',
                ['Id', 'StudentAcademicYearMappingId'],
                [Sequelize.col('Student.UserProfile.FirstName'), 'FirstName'],
                [Sequelize.col('Student.UserProfile.LastName'), 'LastName'],
                [Sequelize.col('Student.UserProfile.MiddleName'), 'MiddleName'],
                [Sequelize.col('Student.FatherName'), 'FatherName'],
                [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UserProfile.AddressLine1'), 'AddressLine1'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Class.Name'), 'ClassName'],
            ],
            include: [
                {
                    model: db.Student,
                    required: true,
                    where: StudentCond,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            required: true,
                            attributes: [],
                        },
                        {
                            model: db.Board,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
                {
                    model: db.Location,
                    attributes: [],
                },
            ],
            order: [[{ model: db.Student }, 'FirstName', 'ASC']],
        });

        dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

        var dbTransportFees = await db.TransportFees.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.Id) },
            },
            attributes: [
                'StudentAcademicYearMappingId',
                [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayable'],
                [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
                [Sequelize.fn('SUM', Sequelize.col('Discount')), 'TotalDiscount'],
            ],
            group: ['StudentAcademicYearMappingId'],
        });
        dbTransportFees = JSON.parse(JSON.stringify(dbTransportFees));

        let responseData = [];
        dbStudentAcademicYearMapping.forEach((row) => {
            let transportFees = dbTransportFees.find((i) => i.StudentAcademicYearMappingId == row.Id);
            if (transportFees) {
                row.TotalPayable = transportFees?.TotalPayable || 0;
                row.TotalAmountPaid = transportFees?.TotalAmountPaid || 0;
                row.TotalDiscount = transportFees?.TotalDiscount || 0;
                row.TotalPendingAmount = row.TotalPayable - row.TotalAmountPaid;
                responseData.push(row);
            }
        });
        auditLog.addAuditLogs(
            AuditModules.TransportFeesPayment,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all transport fees payments by student
exports.GetAllTransportFeesByStudent = async function (req, res) {
    try {
        // get all transport fees payments
        let responseData = await db.TransportFees.findAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: Number(req.params.Id),
            },
            attributes: {
                include: [
                    [Sequelize.col('Bus.BusNumber'), 'BusNumber'],
                    [Sequelize.col('BusStop.Name'), 'BusStopName'],
                ],
            },
            include: [
                {
                    model: db.BusStops,
                    attributes: [],
                },
                {
                    model: db.Buses,
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.TransportFeesPayment,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Collect Student Transport Fee
exports.CollectStudentTransportFees = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, TransportFeesPaymentModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        let currentDate = await common.getDate();
        let whatsAppData = {
            StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
        };

        let NewReceiptNumber = null;

        let dbTransportFeesReceiptConfig = await db.TransportFeesReceiptConfig.findOne({
            where: {
                BranchId: req.token.BranchId,
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            transaction,
            order: [['CreatedOn', 'DESC']],
            raw: true,
            nest: true,
        });

        let dbTransportFeesReceipt = await db.TransportFeesReceipt.findOne({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: req.token.BranchId,
            },
            transaction,
            order: [['ReceiptNumber', 'DESC']],
            raw: true,
            nest: true,
        });

        if (dbTransportFeesReceipt?.ReceiptNumber) {
            NewReceiptNumber = Number(dbTransportFeesReceipt?.ReceiptNumber) + 1;
        } else if (dbTransportFeesReceiptConfig?.ReceiptNumber) {
            NewReceiptNumber = Number(dbTransportFeesReceiptConfig?.ReceiptNumber);
        }

        let TransortFeePromise = [];
        req.body.FeesToUpdate.forEach((row) => {
            const feePromise = db.TransportFees.update(
                {
                    Status: enums.FeesPaymentStatus.Paid.value,
                    PayableAmount: row.AmountPaid,
                    CollectionDate: currentDate,
                    AmountPaid: row.AmountPaid,
                    UpdatedBy: req.token.UserId,
                    UpdatedOn: currentDate,
                },
                {
                    where: {
                        Id: row.Id,
                    },
                    transaction,
                }
            );
            TransortFeePromise.push(feePromise);

            // set whatsapp data
            if (!whatsAppData.AmountPaid) {
                whatsAppData.AmountPaid = row.AmountPaid;
            } else {
                whatsAppData.AmountPaid += row.AmountPaid;
            }
        });

        // Waiting for all promises to finish
        await Promise.all(TransortFeePromise);

        // create new payment incase of partial payment
        if (req.body.PayableAmount != req.body.AmountPaid) {
            await db.TransportFees.create(
                {
                    StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
                    BranchId: Number(req.token.BranchId),
                    TotalAmount: req.body.PayableAmount - req.body.AmountPaid,
                    PayableAmount: req.body.PayableAmount - req.body.AmountPaid,
                    DueDate: req.body.RemainingDate,
                    Status: enums.FeesPaymentStatus.Pending.value,
                    Remark: req.body.Remark,
                    CreatedBy: req.token.UserId,
                    CreatedOn: currentDate,
                },
                {
                    transaction,
                }
            );
        }

        // Create a fee receipt for paid amount
        let dbReceipt = await db.TransportFeesReceipt.create(
            {
                StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
                FeesData: JSON.stringify(req.body.FeesToUpdate),
                TransactionDate: null,
                TotalAmount: req.body.TotalAmount,
                DiscountAmount: req.body.DiscountAmount,
                PayableAmount: req.body.PayableAmount,
                AmountPaid: req.body.AmountPaid,
                Note: req.body.Note,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
                ReceiptDate: req.body.ReceiptDate,
                ReceiptNumber: NewReceiptNumber ? NewReceiptNumber : null,
            },
            {
                transaction,
            }
        );

        // create payment method
        req.body.FeesPaymentMethod.forEach((data) => {
            data.TransportFeesReceiptId = dbReceipt.Id;
            data.CreatedBy = req.token.UserId;
            data.CreatedOn = currentDate;
        });
        await db.TransportFeesPaymentMethod.bulkCreate(req.body.FeesPaymentMethod, { transaction: t });

        await transaction.commit();
        auditLog.addAuditLogs(
            AuditModules.TransportFeesPayment,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: con.FEES_COLLECTED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// Cancel Student Transport Fee
exports.BulkCancelStudentTransportFees = async function (req, res) {
    try {
        let currentDate = await common.getDate();

        await db.TransportFees.update(
            {
                Status: enums.FeesPaymentStatus.Pending.value,
                AmountPaid: null,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            },
            {
                where: {
                    Id: { $in: req.body.FeesToUpdate.map((i) => i.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.TransportFeesPayment,
            enums.AuditAction.BulkUpdated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: con.FEES_CANCELLED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all transport fees receipt
exports.GetAllTransportFeesReceipt = async function (req, res) {
    try {
        let responseData = await db.TransportFeesReceipt.findAll({
            where: {
                StudentAcademicYearMappingId: Number(req.params.studentYearMappingId),
            },
        });
        auditLog.addAuditLogs(
            AuditModules.TransportFeesPayment,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// cancel transport fees receipt
exports.BulkCancelTransportFeesReceipt = async function (req, res) {
    try {
        let currentDate = await common.getDate();

        await db.TransportFeesReceipt.update(
            {
                IsDeleted: true,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            },
            {
                where: {
                    Id: req.body.FeesReceiptToCancel.map((i) => i.Id),
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.TransportFeesPayment,
            enums.AuditAction.BulkUpdated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: con.FEES_RECEIPT_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// reverse cancel transport fees receipt
exports.BulkRevertCancelTransportFeesReceipt = async function (req, res) {
    try {
        let currentDate = await common.getDate();

        await db.TransportFeesReceipt.update(
            {
                IsDeleted: false,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            },
            {
                where: {
                    Id: req.body.FeesReceiptToReverse.map((i) => i.Id),
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.TransportFeesPayment,
            enums.AuditAction.BulkUpdated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: con.FEES_RECEIPT_REVERT_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Download transport Fees payment invoice
exports.DownloadTransportFeesReceipt = async function (req, res) {
    let page, browser;
    try {
        let dbFeesReceipt = await db.TransportFeesReceipt.findOne({
            where: {
                Id: Number(req.params.feesReceiptId),
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                    [Sequelize.col('StudentAcademicYearMapping.AcademicYear.Title'), 'AcademicYearTitle'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.FatherName'), 'StudentFatherName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.Email'), 'StudentEmail'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.AddressLine1'), 'StudentAddressLine1'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.AddressLine2'), 'StudentAddressLine2'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.City'), 'StudentCity'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.State'), 'StudentState'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.PinCode'), 'StudentPinCode'],
                    [Sequelize.col('Branch.Institute.Name'), 'InstituteName'],
                    [Sequelize.col('Branch.Institute.AffiliationNo'), 'InstituteAffiliationNo'],
                    [Sequelize.col('Branch.Institute.UserProfile.Email'), 'InstituteEmail'],
                    [Sequelize.col('Branch.Institute.UserProfile.AddressLine1'), 'InstituteAddressLine1'],
                    [Sequelize.col('Branch.Institute.UserProfile.AddressLine2'), 'InstituteAddressLine2'],
                    [Sequelize.col('Branch.Institute.UserProfile.City'), 'InstituteCity'],
                    [Sequelize.col('Branch.Institute.UserProfile.State'), 'InstituteState'],
                    [Sequelize.col('Branch.Institute.UserProfile.PinCode'), 'InstitutePinCode'],
                ],
            },

            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Class,
                            attributes: [],
                        },
                        {
                            model: db.AcademicYear,
                            as:'AcademicYear',
                            attributes: [],
                        },
                        {
                            model: db.Student,
                            attributes: [],
                            include: [
                                {
                                    model: db.UserProfile,
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                },
                {
                    model: db.Branch,
                    attributes: [],
                    include: [
                        {
                            model: db.Institute,
                            attributes: [],
                            include: [
                                {
                                    model: db.UserProfile,
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                },
            ],
        });

        if (!dbFeesReceipt) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }
        dbFeesReceipt.FeesData = JSON.parse(dbFeesReceipt.FeesData);

        // get setting
        let dbBranchSetting = await db.Setting.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
                EntityName: 'FeesReceiptDesign',
            },
        });

        const dbTransporterSetting = await db.TransporterSetting.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
            nest: true,
        });

        // get pending fees
        let pendingStuentFees = await db.TransportFees.findAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: dbFeesReceipt.StudentAcademicYearMappingId,
                Status: enums.FeesPaymentStatus.Pending.value,
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            as: 'StudentIdData',
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMappingIdData.StudentIdData.ParentMobile'), 'ParentMobile'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.StudentIdData.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.StudentIdData.LastName'), 'LastName'],
                ],
            },
        });
        let totalPendingAmount = 0;
        if (pendingStuentFees.length > 0) {
            totalPendingAmount = pendingStuentFees.reduce((acc, curr) => {
                return acc + curr.TotalAmount;
            }, 0);
        }

        // get payment method details
        let dbFeesPaymentMethod = await db.TransportFeesPaymentMethod.findAll({
            where: {
                TransportFeesReceiptId: dbFeesReceipt.Id,
            },
        });

        let dataToReplace = {};
        dataToReplace.InstituteAffiliationNo = dbFeesReceipt.dataValues.InstituteAffiliationNo;
        dataToReplace.AcademicYearTitle = dbFeesReceipt.dataValues.AcademicYearTitle;
        dataToReplace.ClassName = dbFeesReceipt.dataValues.ClassName;
        dataToReplace.StudentFatherName = dbFeesReceipt.dataValues.StudentFatherName;
        dataToReplace.StudentFirstName = dbFeesReceipt.dataValues.StudentFirstName;
        dataToReplace.StudentLastName = dbFeesReceipt.dataValues.StudentLastName;
        dataToReplace.SchoolSrNo = dbFeesReceipt.dataValues.StudentSchoolSrNo;
        dataToReplace.StudentEmail = dbFeesReceipt.dataValues.StudentEmail;
        dataToReplace.StudentAddressLine1 = dbFeesReceipt.dataValues.StudentAddressLine1;
        dataToReplace.StudentAddressLine2 = dbFeesReceipt.dataValues.StudentAddressLine2;
        dataToReplace.StudentCity = dbFeesReceipt.dataValues.StudentCity;
        dataToReplace.StudentState = dbFeesReceipt.dataValues.StudentState;
        dataToReplace.StudentPinCode = dbFeesReceipt.dataValues.StudentPinCode;
        dataToReplace.CompanyName = dbTransporterSetting.CompanyName;
        dataToReplace.CompanyEmail = dbTransporterSetting.CompanyEmail;
        dataToReplace.CompanyAddress = dbTransporterSetting.CompanyAddress;
        dataToReplace.CompanyRegistration = dbTransporterSetting.CompanyRegistration;
        dataToReplace.CompanyContact = dbTransporterSetting.CompanyContact;
        dataToReplace.InstituteName = dbFeesReceipt.dataValues.InstituteName;
        dataToReplace.InstituteEmail = dbFeesReceipt.dataValues.InstituteEmail;
        dataToReplace.InstituteAddressLine1 = dbFeesReceipt.dataValues.InstituteAddressLine1;
        dataToReplace.InstituteAddressLine2 = dbFeesReceipt.dataValues.InstituteAddressLine2;
        dataToReplace.InstituteCity = dbFeesReceipt.dataValues.InstituteCity;
        dataToReplace.InstituteState = dbFeesReceipt.dataValues.InstituteState;
        dataToReplace.InstitutePinCode = dbFeesReceipt.dataValues.InstitutePinCode;
        dataToReplace.TransactionDate = dbFeesReceipt.dataValues.TransactionDate;
        dataToReplace.PayableAmount = dbFeesReceipt.dataValues.PayableAmount;
        dataToReplace.AmountPaid = dbFeesReceipt.dataValues.AmountPaid;
        dataToReplace.TotalAmount = dbFeesReceipt.dataValues.TotalAmount;
        dataToReplace.DiscountAmount = dbFeesReceipt.dataValues.DiscountAmount ?? 0;
        dataToReplace.PayableAmount = dbFeesReceipt.dataValues.PayableAmount;
        dataToReplace.InvoiceDate = dbFeesReceipt.dataValues.ReceiptDate
            ? await common.getFromFormat(dbFeesReceipt.dataValues.ReceiptDate, 'dd-mm-yyyy')
            : '-';
        dataToReplace.InvoiceNo = dbFeesReceipt?.dataValues?.ReceiptNumber ? dbFeesReceipt.dataValues.ReceiptNumber : '-';
        // dataToReplace.InvoiceNo = (1000 + dbFeesReceipt.dataValues.Id).toString();
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;
        dataToReplace.AmountPaidInWords = await common.inWords(dbFeesReceipt.dataValues.AmountPaid);
        dataToReplace.TotalPendingAmount = totalPendingAmount;
        dataToReplace.IsCancelled = dbFeesReceipt.dataValues.IsDeleted ? '' : 'd-none';
        dataToReplace.IsNotCancelled = dbFeesReceipt.dataValues.IsDeleted ? 'd-none' : '';
        dataToReplace.PaymentMethod = '';
        dataToReplace.FeesData = '';

        dbFeesPaymentMethod.forEach((data) => {
            let paymentMethodName = data.PaymentMethod
                ? enums.FeesPaymentMethod.enums
                      .find((e) => e.value == data.PaymentMethod)
                      .key.replace(/([A-Z])/g, ' $1')
                      .trim()
                : '';
            dataToReplace.PaymentMethod += `
            <tr>
                <td class="text-center"> ${paymentMethodName}</td>
                <td class="text-center"> ${data.AmountPaid}.00</td>
            </tr>
                        `;
        });

        dbFeesReceipt.FeesData.forEach((data, i) => {
            let title = '-';
            if (data.BusNumber && data.BusStopName) title = `Bus: ${data.BusNumber} - Stop: ${data.BusStopName}`;
            dataToReplace.FeesData += `<tr>
                    <td class="text-center"> ${i + 1}</td>
                    <td class="text-center"> ${title}</td>
                    <td class="text-center"> ${data.AmountPaid}.00</td>
                </tr>`;
        });

        // generate invoice
        let htmlFileName =
            dbBranchSetting && dbBranchSetting.EntityValue == 'Full'
                ? 'transport-fees-payment-receipt-full-page.html'
                : 'transport-fees-payment-receipt.html';
        var html = await common.readFileAsync(__dirname + '/' + htmlFileName, 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            // defaultViewport: { width: 1920, height: 1080 }
        });

        var htmlToSend = template(dataToReplace);
        // we are using headless mode
        page = await browser.newPage();

        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend, { waitUntil: 'domcontentloaded' });
        page.addStyleTag({ content: '@page { size: A4 landscape; }' });
        const pdfBuffer = await page.pdf({ printBackground: true });
        await page.close();
        await browser.close();
        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });
        res.end(pdfBuffer);

        auditLog.addAuditLogs(
            AuditModules.FeesReceipt,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
};

// Get Transport Fees payment invoice
exports.GetTransportFeesReceiptData = async function (req, res) {
    try {
        let dbFeesReceipt = await db.TransportFeesReceipt.findOne({
            where: {
                Id: Number(req.params.receiptId),
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                    [Sequelize.col('StudentAcademicYearMapping.AcademicYear.Title'), 'AcademicYearTitle'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.FatherName'), 'StudentFatherName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.Email'), 'StudentEmail'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.AddressLine1'), 'StudentAddressLine1'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.AddressLine2'), 'StudentAddressLine2'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.City'), 'StudentCity'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.State'), 'StudentState'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.PinCode'), 'StudentPinCode'],
                    [Sequelize.col('Branch.Institute.Name'), 'InstituteName'],
                    [Sequelize.col('Branch.Institute.AffiliationNo'), 'InstituteAffiliationNo'],
                    [Sequelize.col('Branch.Institute.UserProfile.Email'), 'InstituteEmail'],
                    [Sequelize.col('Branch.Institute.UserProfile.AddressLine1'), 'InstituteAddressLine1'],
                    [Sequelize.col('Branch.Institute.UserProfile.AddressLine2'), 'InstituteAddressLine2'],
                    [Sequelize.col('Branch.Institute.UserProfile.City'), 'InstituteCity'],
                    [Sequelize.col('Branch.Institute.UserProfile.State'), 'InstituteState'],
                    [Sequelize.col('Branch.Institute.UserProfile.PinCode'), 'InstitutePinCode'],
                ],
            },

            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.Class,
                            attributes: [],
                        },
                        {
                            model: db.AcademicYear,
                            as:'AcademicYear',
                            attributes: [],
                        },
                        {
                            model: db.Student,
                            attributes: [],
                            include: [
                                {
                                    model: db.UserProfile,
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                },
                {
                    model: db.Branch,
                    attributes: [],
                    include: [
                        {
                            model: db.Institute,
                            attributes: [],
                            include: [
                                {
                                    model: db.UserProfile,
                                    attributes: [],
                                },
                            ],
                        },
                    ],
                },
            ],
        });

        if (!dbFeesReceipt) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }
        dbFeesReceipt.FeesData = JSON.parse(dbFeesReceipt.FeesData);

        // get pending fees
        let pendingStuentFees = await db.TransportFees.findAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: dbFeesReceipt.StudentAcademicYearMappingId,
                Status: enums.FeesPaymentStatus.Pending.value,
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            as: 'StudentIdData',
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMappingIdData.StudentIdData.ParentMobile'), 'ParentMobile'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.StudentIdData.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.StudentIdData.LastName'), 'LastName'],
                ],
            },
        });
        let totalPendingAmount = 0;
        if (pendingStuentFees.length > 0) {
            totalPendingAmount = pendingStuentFees.reduce((acc, curr) => {
                return acc + curr.TotalAmount;
            }, 0);
        }

        // get payment method details
        let dbFeesPaymentMethod = await db.TransportFeesPaymentMethod.findAll({
            where: {
                TransportFeesReceiptId: dbFeesReceipt.Id,
            },
        });

        const dbTransporterSetting = await db.TransporterSetting.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
            nest: true,
        });

        let dataToReplace = {};
        dataToReplace.InstituteAffiliationNo = dbFeesReceipt.dataValues.InstituteAffiliationNo;
        dataToReplace.AcademicYearTitle = dbFeesReceipt.dataValues.AcademicYearTitle;
        dataToReplace.ClassName = dbFeesReceipt.dataValues.ClassName;
        dataToReplace.StudentFatherName = dbFeesReceipt.dataValues.StudentFatherName;
        dataToReplace.StudentFirstName = dbFeesReceipt.dataValues.StudentFirstName;
        dataToReplace.StudentLastName = dbFeesReceipt.dataValues.StudentLastName;
        dataToReplace.SchoolSrNo = dbFeesReceipt.dataValues.StudentSchoolSrNo;
        dataToReplace.StudentEmail = dbFeesReceipt.dataValues.StudentEmail;
        dataToReplace.StudentAddressLine1 = dbFeesReceipt.dataValues.StudentAddressLine1;
        dataToReplace.StudentAddressLine2 = dbFeesReceipt.dataValues.StudentAddressLine2;
        dataToReplace.StudentCity = dbFeesReceipt.dataValues.StudentCity;
        dataToReplace.StudentState = dbFeesReceipt.dataValues.StudentState;
        dataToReplace.StudentPinCode = dbFeesReceipt.dataValues.StudentPinCode;
        dataToReplace.InstituteName = dbFeesReceipt.dataValues.InstituteName;
        dataToReplace.CompanyName = dbTransporterSetting.CompanyName;
        dataToReplace.CompanyEmail = dbTransporterSetting.CompanyEmail;
        dataToReplace.CompanyAddress = dbTransporterSetting.CompanyAddress;
        dataToReplace.CompanyRegistration = dbTransporterSetting.CompanyRegistration;
        dataToReplace.CompanyContact = dbTransporterSetting.CompanyContact;
        dataToReplace.InstituteEmail = dbFeesReceipt.dataValues.InstituteEmail;
        dataToReplace.InstituteAddressLine1 = dbFeesReceipt.dataValues.InstituteAddressLine1;
        dataToReplace.InstituteAddressLine2 = dbFeesReceipt.dataValues.InstituteAddressLine2;
        dataToReplace.InstituteCity = dbFeesReceipt.dataValues.InstituteCity;
        dataToReplace.InstituteState = dbFeesReceipt.dataValues.InstituteState;
        dataToReplace.InstitutePinCode = dbFeesReceipt.dataValues.InstitutePinCode;
        dataToReplace.TransactionDate = dbFeesReceipt.dataValues.TransactionDate;
        dataToReplace.PayableAmount = dbFeesReceipt.dataValues.PayableAmount;
        dataToReplace.AmountPaid = dbFeesReceipt.dataValues.AmountPaid;
        dataToReplace.DiscountAmount = dbFeesReceipt.dataValues.DiscountAmount ?? 0;
        dataToReplace.TotalAmount = dbFeesReceipt.dataValues.TotalAmount;
        dataToReplace.PayableAmount = dbFeesReceipt.dataValues.PayableAmount;
        dataToReplace.InvoiceDate = dbFeesReceipt.dataValues.ReceiptDate
            ? await common.getFromFormat(dbFeesReceipt.dataValues.ReceiptDate, 'dd-mm-yyyy')
            : '-';
        dataToReplace.InvoiceNo = dbFeesReceipt?.dataValues?.ReceiptNumber ? dbFeesReceipt.dataValues.ReceiptNumber : '-';
        // dataToReplace.InvoiceNo = (1000 + dbFeesReceipt.dataValues.Id).toString();
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;
        dataToReplace.AmountPaidInWords = await common.inWords(dbFeesReceipt.dataValues.AmountPaid);
        dataToReplace.TotalPendingAmount = totalPendingAmount;
        dataToReplace.FeesData = dbFeesReceipt.FeesData;
        dataToReplace.IsCancelled = dbFeesReceipt.dataValues.IsDeleted ? true : false;

        dbFeesPaymentMethod.forEach((data) => {
            data.dataValues.PaymentMethodName = data.PaymentMethod
                ? enums.FeesPaymentMethod.enums
                      .find((e) => e.value == data.PaymentMethod)
                      .key.replace(/([A-Z])/g, ' $1')
                      .trim()
                : '';
        });
        dataToReplace.PaymentMethod = dbFeesPaymentMethod;
        return res.json({
            data: dataToReplace,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create, update and delete - Fees
exports.ManageTransportFeesReceiptConfig = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, TransportFeesReceiptModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            ReceiptNumber: req.body.ReceiptNumber,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        // it will update existing record
        let resMes, auditAction;
        const dbTransportFeesConfig = await db.TransportFeesReceiptConfig.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
        });
        if (dbTransportFeesConfig) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();

            dbTransportFeesConfig.set({
                ReceiptNumber: req.body.ReceiptNumber,
                BranchId: Number(req.token.BranchId),
            });
            await dbTransportFeesConfig.save();
            auditAction = enums.AuditAction.Updated.key;
            resMes = constants.FEES_CONFIG_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.TransportFeesReceiptConfig.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.FEES_CONFIG_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.TransportFeesConfig,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.ReceiptNumber
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllTransportFeesReceiptConfig = async function (req, res) {
    try {
        let responseData = await db.TransportFeesReceiptConfig.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.TransportFeesConfig,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetTransportFeesReceiptConfigById = async function (req, res) {
    try {
        let responseData = await db.TransportFeesReceiptConfig.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.TransportFeesConfig,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.ReceiptNumber,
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

// create, update - transportation Setting
exports.ManageTransporterSetting = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, TransporterSettingModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // create object from request data
        let objToManage = new Object({
            CompanyName: req.body.CompanyName,
            CompanyEmail: req.body.CompanyEmail,
            CompanyAddress: req.body.CompanyAddress,
            CompanyContact: req.body.CompanyContact,
            CompanyRegistration: req.body.CompanyRegistration,
            BranchId: Number(req.token.BranchId),
        });

        let resMes, auditAction;

        const dbTransporterSetting = await db.TransporterSetting.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        if (dbTransporterSetting) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            dbTransporterSetting.set(objToManage);
            await dbTransporterSetting.save();

            auditAction = enums.AuditAction.Updated.key;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.TransporterSetting.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }
        resMes = con.ATTENDANCE_CONFIG_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.TransporterSetting,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.CompanyName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetTransporterSetting = async function (req, res) {
    try {
        const dbTransporterSetting = await db.TransporterSetting.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
            nest: true,
        });

        auditLog.addAuditLogs(
            AuditModules.TransporterSetting,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbTransporterSetting,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
