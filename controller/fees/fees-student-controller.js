const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const fs = require('fs');
const puppeteer = require('puppeteer');
const handlebars = require('handlebars');

const config = require('../../config.json');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const excelJS = require('exceljs');
const _ = require('lodash');
const validator = require('../../utilities/validate-data');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');
const feesPaymentModel = {
    AmountPaid: 'required',
    PayableAmount: 'required',
    ReceiptDate: 'required',
};
const updateAdditionalDiscountModel = {
    AdditionalDiscountAmount: 'required',
    Remarks: 'required',
}

// get all fees payments by student
exports.GetAllFeesByStudent = async function (req, res) {
    try {
        // get all fees payments
        let responseData = await db.FeesStudentMapping.findAndCountAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: Number(req.params.studentAcademicYearMappingId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('FeesIdData.Title'), 'FeesTitle'],
                    [Sequelize.literal('FeesIdData.HasMultiple'), 'HasMultiple'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FatherName'), 'FatherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.MotherName'), 'MotherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.ParentMobile'), 'ParentMobile'],
                ],
            },
            include: [
                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
        });
        // get student
        let dbStudent = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: Number(req.params.studentAcademicYearMappingId),
            },
            include: [
                {
                    model: db.Student,
                    attributes: [],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.FirstName'), 'FirstName'],
                    [Sequelize.col('Student.LastName'), 'LastName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Student.FatherName'), 'FatherName'],
                ],
            },
            raw: true,
        });

        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: Number(req.params.studentAcademicYearMappingId),
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            raw: true,
        });
        let dbStudentTransportFees = await db.TransportFees.count({
            where: {
                StudentAcademicYearMappingId: Number(req.params.studentAcademicYearMappingId),
                IsDeleted: false,
            },
            raw: true,
        });

        let studentData = {
            FirstName: dbStudent?.FirstName,
            LastName: dbStudent.LastName,
            FatherName: dbStudent.FatherName,
            ClassName: dbStudent.ClassName,
            SectionNames: dbStudentAcademicYearSectionMapping.map((i) => i.SectionName).join(', '),
            IsTransport: dbStudentTransportFees > 0 ? true : false,
        };

        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
            studentData: studentData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all fees payments for student
exports.getAllFeesPaymentForStudent = async function (req, res) {
    try {
        const dbInstitute = await db.Institute.findOne({
            where: {
                Id: req.token.InstituteId,
                IsDeleted: false
            },
            attributes: ['Name'],
            raw: true
        })
        // get all fees payments
        let responseData = await db.FeesStudentMapping.findAndCountAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: Number(req.token.StudentAcademicYearMappingId) || null,
            },
            attributes: {
                include: [
                    [Sequelize.literal('FeesIdData.Title'), 'FeesTitle'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FatherName'), 'FatherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.MotherName'), 'MotherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.ParentMobile'), 'ParentMobile'],
                ],
            },
            include: [
                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
            order: [['DueDate', 'ASC']],
        });

        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
            Institute: dbInstitute
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Student fees by Id
exports.GetStudentFeesById = async function (req, res) {
    try {
        // get fees payment
        let responseData = await db.FeesStudentMapping.findOne({
            where: {
                IsDeleted: false,
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('FeesIdData.Title'), 'FeesTitle'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FatherName'), 'FatherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.MotherName'), 'MotherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.ParentMobile'), 'ParentMobile'],
                ],
            },
            include: [
                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Viewed.key,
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

async function GetLateCharges(ChargeConfig, Fees) {
    var totalCharges = ChargeConfig.Charge;

    var dayMultiplier = 1;
    const currentDate = await common.getDate();
    if (ChargeConfig.IsPerDay) {
        dayMultiplier = common.getDaysBetweenDates(new Date(Fees.DueDate), currentDate);
    }
    if (ChargeConfig.ChargeType === enums.LateChargeType.Percentage) {
        totalCharges = (Fees.PayableAmount * ChargeConfig.Charge) / 100;
    }
    totalCharges = totalCharges * dayMultiplier;
    totalCharges = Math.round(totalCharges)
    return totalCharges;
}

const CalculateDiscount = (req) => {
    if (req.body.FeesToUpdate.length === 0) return false;

    const TotalPayable = req.body.FeesToUpdate.reduce((acc, cur) => (acc + (cur.TotalAmount ? Number(cur.TotalAmount) : 0)), 0);

    req.body.FeesToUpdate.forEach((fee) => {
        const discount = (fee.TotalAmount / TotalPayable) * req.body.DiscountAmount || 0;
        fee.DiscountAmount = discount;
        fee.AmountPaid = fee.AmountPaid - discount;
    });
};

// Collect Fee
exports.CollectStudentFees = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesPaymentModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        if (!req.body.FeesPaymentMethod) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Fee Payment Method is Required',
            });
        }

        if (!req.body.DiscountAmount) req.body.DiscountAmount = 0;

        req.body.AmountPaid = Number(req.body.AmountPaid);
        req.body.DiscountAmount = Number(req.body.DiscountAmount);

        let currentDate = await common.getDate();
        let whatsAppData = {
            StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
        };

        let NewReceiptNumber = null;

        let dbFeesConfig = await db.FeesConfig.findOne({
            where: {
                BranchId: req.token.BranchId,
                IsDeleted: false,
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
            nest: true,
            transaction,
        });

        let dbFeesReceipt = await db.FeesReceipt.findOne({
            where: {
                BranchId: req.token.BranchId,
            },
            order: [['ReceiptNumber', 'DESC']],
            raw: true,
            nest: true,
            transaction,
        });

        if (dbFeesReceipt?.ReceiptNumber) {
            NewReceiptNumber = Number(dbFeesReceipt?.ReceiptNumber) + 1;
        } else if (dbFeesConfig?.ReceiptNumber) {
            NewReceiptNumber = Number(dbFeesConfig?.ReceiptNumber);
        }

        const StudentFees = await db.FeesStudentMapping.findAll({
            attributes: ['Id', 'DueDate', 'PayableAmount', 'FeesType'],
            where: {
                IsDeleted: false,
                Id: { $in: req.body.FeesToUpdate.map((i) => i.Id) },
            },
            raw: true,
            transaction,
        });

        if (!StudentFees || StudentFees.length === 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Invalid Fees Passed for collection.',
            });
        }

        const LateFeesConfig = await db.LateFeesConfig.findOne({
            where: {
                IsDeleted: false,
                InstituteId: Number(req.token.InstituteId),
            },
            raw: true,
            transaction,
        });

        var TotalLateCharges = 0;
        const PayableLateFees = {};
        if (LateFeesConfig) {
            for (const fee of StudentFees) {
                if (fee?.DueDate) {
                    if (new Date() > new Date(fee?.DueDate)) {
                        const Charges = await GetLateCharges(LateFeesConfig, fee);
                        if (Charges > 0) {
                            PayableLateFees[fee.Id] = {
                                Id: fee.Id,
                                Charges,
                            };
                            TotalLateCharges += Charges;
                        }
                    }
                }
            }
        }

        // Discount amount will added in each row of req.body.FeesToUpdate
        CalculateDiscount(req);

        //Late Fees Off then LateFeesCharge = 0
        if(req.body.LateFeesOff == true) {
            TotalLateCharges = 0;
        }

        for (let i = 0; i < req.body.FeesToUpdate.length; i++) {
            await db.FeesStudentMapping.update(
                {
                    Status: enums.FeesPaymentStatus.Paid.value,
                    PayableAmount: req.body.FeesToUpdate[i].AmountPaid + req.body.FeesToUpdate[i].DiscountAmount,
                    CollectionDate: currentDate,
                    LateFeesCharge: req.body.LateFeesOff == true ? 0 : PayableLateFees[req.body.FeesToUpdate[i].Id]?.Charges || 0,
                    DiscountAmount: req.body.FeesToUpdate[i].DiscountAmount,
                    AmountPaid: req.body.FeesToUpdate[i].AmountPaid,
                    // DueDate: req.body.FeesToUpdate[i].DueDate,
                    // InvoiceDate: req.body.FeesToUpdate[i].InvoiceDate,
                    // Note: req.body.FeesToUpdate[i].Note,
                    UpdatedBy: req.token.UserId,
                    UpdatedOn: currentDate,
                },
                {
                    where: {
                        Id: req.body.FeesToUpdate[i].Id,
                    },
                    transaction,
                }
            );

            // set whatsapp data
            if (!whatsAppData.AmountPaid) {
                whatsAppData.AmountPaid = req.body.FeesToUpdate[i].AmountPaid;
            } else {
                whatsAppData.AmountPaid += req.body.FeesToUpdate[i].AmountPaid;
            }
        }

        // create new payment incase of partial payment
        if (req.body.TotalPayable != req.body.AmountPaid) {
            await db.FeesStudentMapping.create(
                {
                    // new values
                    Status: enums.FeesPaymentStatus.Pending.value,
                    TotalAmount: req.body.TotalPayable - req.body.AmountPaid,
                    PayableAmount: req.body.TotalPayable - req.body.AmountPaid,
                    DueDate: req.body.RemainingDate,
                    Note: req.body.Note,
                    // old values
                    StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
                    FeesId: req.body.FeesId,
                    FeesStructureId: req.body.FeesStructureId,
                    IsPartPayment: req.body.IsPartPayment,
                    TotalParts: req.body.TotalParts,
                    PartNo: req.body.PartNo,
                    BranchId: Number(req.token.BranchId),
                    FeesType: StudentFees[0].FeesType,
                },
                { transaction }
            );
        }
        //Push FeesPartiulare data into FeesData when Multiple Particulars come
        const feesToUpdate = req.body.FeesToUpdate;
        const FeesData = [];

        const uniqueFeesIds = [...new Set(feesToUpdate.map((f) => f.FeesId))];

        const dbFeesList = await db.Fees.findAll({
            where: { Id: uniqueFeesIds },
            transaction,
        });

        const feesMap = {};
        dbFeesList.forEach((fee) => {
            feesMap[fee.Id] = fee;
        });

        for (const feeItem of feesToUpdate) {
            const dbFees = feesMap[feeItem.FeesId];

            if (dbFees?.HasMultiple === true) {
                const dbFeesParticularList = await db.FeesParticular.findAll({
                    where: { FeesId: feeItem.FeesId },
                    raw: true,
                    transaction,
                });

                if (dbFeesParticularList?.length > 0) {
                    feeItem.FeesParticulars = dbFeesParticularList.map((fp) => ({
                        Id: fp.Id,
                        Title: fp.Title,
                        Amount: fp.Amount,
                    }));
                }
            }

            FeesData.push(feeItem);
        }

        // add Fees Receipt
        let dbReceipt = await db.FeesReceipt.create(
            {
                StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
                FeesData: JSON.stringify(FeesData),
                TransactionDate: null,
                TotalAmount: req.body.TotalAmount,
                DiscountAmount: req.body.DiscountAmount,
                PayableAmount: req.body.TotalPayable,
                AmountPaid: req.body.AmountPaid,
                Note: req.body.Note,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                DiscountId: req.body.DiscountId,
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
                ReceiptDate: req.body.ReceiptDate,
                ReceiptNumber: NewReceiptNumber ? NewReceiptNumber : null,
                LateFeesCharge: TotalLateCharges,
                LateFeesOff: req.body.LateFeesOff,
                LateFeesRemarks: req.body.LateFeesRemarks,
                LateFeesOffBy: req.body.LateFeesOff == true ? req.token.UserId : null,
            },
            { transaction }
        );

        // add FeesTransaction
        await db.FeesTransaction.create(
            {
                FeesReceiptId: dbReceipt.Id,
                Amount: Number(req.body.AmountPaid),
                Currency: 'INR',
                Status: enums.FeesRazorpayStatus.Captured.value,
                IsCaptured: 1,
                PaymentMethod: 'offline',
                CreatedBy: req.token.UserId,
                CreatedOn: await common.getDate(),
                BranchId: Number(req.token.BranchId),
                LateFeesCharge: TotalLateCharges,
            },
            { transaction }
        );

        // create payment method entries
        req.body.FeesPaymentMethod.forEach((data) => {
            data.FeesReceiptId = dbReceipt.Id;
        });

        await db.FeesPaymentMethod.bulkCreate(req.body.FeesPaymentMethod, { transaction });

        // send fees details to whatsapp
        // if (req.token.IsInstituteWhatsAppNotification) await sendFeesDetialsToParent(whatsAppData, req, transaction);

        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body
        );

        await common.commitTransaction(transaction);

        return res.json({
            status: HttpStatusCode.OK,
            message: con.FEES_COLLECTED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction)
        common.throwException(error, res);
    }
};

// // Collect Fee
// exports.CollectStudentFees = async function (req, res) {
//     try {
//         // validate request data
//         let { isValidate, validationError } = await validator(req.body, feesPaymentModel);
//         if (!isValidate)
//             return res.json({
//                 status: HttpStatusCode.UNPROCESSABLE_ENTITY,
//                 data: validationError,
//             });

//         if (!req.body.FeesPaymentMethod) {
//             return res.json({
//                 status: HttpStatusCode.UNPROCESSABLE_ENTITY,
//                 data: 'Fee Payment Method is Required',
//             });
//         }
//         let currentDate = await common.getDate();
//         let whatsAppData = {
//             StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
//         };

//         let NewReceiptNumber = null;

//         let dbFeesConfig = await db.FeesConfig.findOne({
//             where: {
//                 BranchId: req.token.BranchId,
//                 IsDeleted: false,
//             },
//             order: [['CreatedOn', 'DESC']],
//             raw: true,
//             nest: true,
//         });

//         let dbFeesReceipt = await db.FeesReceipt.findOne({
//             where: {
//                 BranchId: req.token.BranchId,
//             },
//             order: [['ReceiptNumber', 'DESC']],
//             raw: true,
//             nest: true,
//         });

//         if (dbFeesReceipt?.ReceiptNumber) {
//             NewReceiptNumber = Number(dbFeesReceipt?.ReceiptNumber) + 1;
//         } else if (dbFeesConfig?.ReceiptNumber) {
//             NewReceiptNumber = Number(dbFeesConfig?.ReceiptNumber);
//         }

//         const StudentFees = await db.FeesStudentMapping.findAll({
//             attributes: ['Id', 'DueDate', 'PayableAmount'],
//             where: {
//                 IsDeleted: false,
//                 Id: { $in: req.body.FeesToUpdate.map((i) => i.Id) },
//             },
//             raw: true,
//         });

//         if (!StudentFees || StudentFees.length === 0) {
//             return res.json({
//                 status: HttpStatusCode.UNPROCESSABLE_ENTITY,
//                 data: 'Invalid Fees Passed for collection.',
//             });
//         }

//         const LateFeesConfig = await db.LateFeesConfig.findOne({
//             where: {
//                 IsDeleted: false,
// InstituteId: req.token.InstituteId,
//             },
//             raw: true,
//         });

//         var TotalLateCharges = 0;
//         const PayableLateFees = {};
//         if (LateFeesConfig) {
//             for (const fee of StudentFees) {
//                 if (new Date() > new Date(fee.DueDate)) {
//                     const Charges = await GetLateCharges(LateFeesConfig, fee);
//                     if (Charges > 0) {
//                         PayableLateFees[fee.Id] = {
//                             Id: fee.Id,
//                             Charges,
//                         };
//                         TotalLateCharges += Charges;
//                     }
//                 }
//             }
//         }

//         for (let i = 0; i < req.body.FeesToUpdate.length; i++) {
//             await db.FeesStudentMapping.update(
//                 {
//                     Status: enums.FeesPaymentStatus.Paid.value,
//                     PayableAmount: req.body.FeesToUpdate[i].AmountPaid,
//                     CollectionDate: currentDate,
//                     LateFeesCharge: PayableLateFees[req.body.FeesToUpdate[i].Id]?.Charges || 0,
//                     // DiscountAmount: req.body.FeesToUpdate[i].DiscountAmount,
//                     AmountPaid: req.body.FeesToUpdate[i].AmountPaid,
//                     // DueDate: req.body.FeesToUpdate[i].DueDate,
//                     // InvoiceDate: req.body.FeesToUpdate[i].InvoiceDate,
//                     // Note: req.body.FeesToUpdate[i].Note,
//                     UpdatedBy: req.token.UserId,
//                     UpdatedOn: currentDate,
//                 },
//                 {
//                     where: {
//                         Id: req.body.FeesToUpdate[i].Id,
//                     },
//                 }
//             );

//             // set whatsapp data
//             if (!whatsAppData.AmountPaid) {
//                 whatsAppData.AmountPaid = req.body.FeesToUpdate[i].AmountPaid;
//             } else {
//                 whatsAppData.AmountPaid += req.body.FeesToUpdate[i].AmountPaid;
//             }
//         }

//         // create new payment incase of partial payment
//         if (req.body.PayableAmount != req.body.AmountPaid) {
//             await db.FeesStudentMapping.create({
//                 // new values
//                 Status: enums.FeesPaymentStatus.Pending.value,
//                 TotalAmount: req.body.PayableAmount - req.body.AmountPaid,
//                 PayableAmount: req.body.PayableAmount - req.body.AmountPaid,
//                 DueDate: req.body.RemainingDate,
//                 Note: req.body.Note,
//                 // old values
//                 StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
//                 FeesId: req.body.FeesId,
//                 FeesStructureId: req.body.FeesStructureId,
//                 IsPartPayment: req.body.IsPartPayment,
//                 TotalParts: req.body.TotalParts,
//                 PartNo: req.body.PartNo,
//                 BranchId: Number(req.token.BranchId),
//             });
//         }
//         // add Fees Receipt
//         let dbReceipt = await db.FeesReceipt.create({
//             StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
//             FeesData: JSON.stringify(req.body.FeesToUpdate),
//             TransactionDate: null,
//             TotalAmount: req.body.TotalAmount,
//             DiscountAmount: req.body.DiscountAmount,
//             PayableAmount: req.body.PayableAmount,
//             AmountPaid: req.body.AmountPaid,
//             Note: req.body.Note,
//             BranchId: Number(req.token.BranchId),
//             AcademicYearId: Number(req.token.AcademicYearId),
//             DiscountId: req.body.DiscountId,
//             CreatedBy: req.token.UserId,
//             CreatedOn: currentDate,
//             ReceiptDate: req.body.ReceiptDate,
//             ReceiptNumber: NewReceiptNumber ? NewReceiptNumber : null,
//             LateFeesCharge: TotalLateCharges
//         });

//         // add FeesTransaction
//         await db.FeesTransaction.create({
//             FeesReceiptId: dbReceipt.Id,
//             Amount: Number(req.body.AmountPaid),
//             Currency: 'INR',
//             Status: enums.FeesRazorpayStatus.Captured.value,
//             IsCaptured: 1,
//             PaymentMethod: 'offline',
//             CreatedBy: req.token.UserId,
//             CreatedOn: await common.getDate(),
//             BranchId: Number(req.token.BranchId),
//         });

//         // create payment method entries
//         req.body.FeesPaymentMethod.forEach((data) => {
//             data.FeesReceiptId = dbReceipt.Id;
//         });

//         await db.FeesPaymentMethod.bulkCreate(req.body.FeesPaymentMethod);

//         // send fees details to whatsapp
//         if (req.token.IsInstituteWhatsAppNotification) await sendFeesDetialsToParent(whatsAppData, req, res);

//         auditLog.addAuditLogs(
//             AuditModules.FeesPayment,
//             enums.AuditAction.Updated.key,
//             req.token.UserId,
//             req.token.BranchId,
//             req.token.FirstName + ' ' + req.token.LastName,
//             req.body
//         );
//         return res.json({
//             status: HttpStatusCode.OK,
//             message: con.FEES_COLLECTED,
//         });
//     } catch (error) {
//         common.throwException(error, res);
//     }
// };
// send whatsapp details to client
// eslint-disable-next-line no-unused-vars
async function sendFeesDetialsToParent(whatsAppData, req, transaction) {
    try {
        // get pending fees
        let pendingStuentFees = await db.FeesStudentMapping.findAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: whatsAppData.StudentAcademicYearMappingId,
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
            transaction
        });
        if (pendingStuentFees.length == 0) {
            return true;
        }
        whatsAppData.TotalPendingAmount = pendingStuentFees.reduce((acc, curr) => {
            return acc + curr.TotalAmount;
        }, 0);
        whatsAppData.ParentMobile = pendingStuentFees[0].dataValues.ParentMobile;

        if (whatsAppData.ParentMobile && whatsAppData.TotalPendingAmount && whatsAppData.AmountPaid) {
            let currentDate = await common.getFromFormat(new Date(), 'dd/mm/yyyy');
            let studentName = pendingStuentFees[0].dataValues.FirstName + ' ' + (pendingStuentFees[0].dataValues.LastName ?? '');
            let dataToSend = {
                EntityId: req.token.InstituteId,
            };
            dataToSend.WhatsAppMessageToSend = [
                {
                    Number: whatsAppData.ParentMobile,
                    Message: `आदरणीय अभिभावक गण,
सादर नमस्कार,
आपको सूचित किया जाता है की आपका बालक / बालिका ${studentName} की फीस आज दिनांक ${currentDate} को ₹${whatsAppData.AmountPaid} प्राप्त हुए है। 
अतः आपकी बकाया राशि ₹${whatsAppData.TotalPendingAmount} है।

धन्यवाद
${req.token.InstituteName}`,
                },
            ];
            await common.apiRequest({
                method: 'POST',
                url: config.whatsAppWebApiEndpoint + 'sendWhatsAppMessage',
                headers: { 'content-type': 'application/json', eduwityApiKey: config.eduwityApiKey },
                body: dataToSend,
                json: true,
            });
        }

        return true;
    } catch (error) {
        common.throwException(error);
        throw error
    }
}

// Cancel Fee
exports.BulkCancelStudentFees = async function (req, res) {
    try {
        let currentDate = await common.getDate();

        await db.FeesStudentMapping.update(
            {
                Status: enums.FeesPaymentStatus.Pending.value,
                // PayableAmount: req.body.FeesToUpdate[i].AmountPaid,
                // DiscountAmount: req.body.FeesToUpdate[i].DiscountAmount,
                AmountPaid: null,
                LateFeesCharge: 0,
                DiscountAmount: 0,
                // DueDate: req.body.FeesToUpdate[i].DueDate,
                // InvoiceDate: req.body.FeesToUpdate[i].InvoiceDate,
                // Note: req.body.FeesToUpdate[i].Note,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            },
            {
                where: {
                    Id: { $in: req.body.FeesToUpdate.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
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

// Convert Fees
exports.ConvertStudentFees = async function (req, res) {
    try {
        let currentDate = await common.getDate();
        const whereCondition = {};

        if (req?.token?.UserRoleId == enums.UserRole.Student.value) {
            whereCondition.StudentAcademicYearMappingId = req.token.StudentAcademicYearMappingId;
        }

        const dbFeesStudentMapping = await db.FeesStudentMapping.findOne({
            where: {
                Id: Number(req.params.id),
                ...whereCondition,
            },
        });
        if (!dbFeesStudentMapping)
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'FeesStudentMapping Not Found',
            });

        if (dbFeesStudentMapping.AmountPaid != null && dbFeesStudentMapping.AmountPaid > 0) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Cannot convert fees once it has been collected',
            });
        }

        dbFeesStudentMapping.set({
            FeesType: enums.FeesType.Lumpsum.value,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        });

        await dbFeesStudentMapping.save();
        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: 'Convert fees',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Bulk cancel fees receipt
exports.BulkCancelFeesReceipt = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let dbFeesReceiptCount = await db.FeesReceipt.count({
            where: {
                Id: { $in: req.body.FeesReceiptToDelete },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
        });

        if (dbFeesReceiptCount != req.body.FeesReceiptToDelete.length) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Invalid Receipt.',
            });
        }

        let currentDate = await common.getDate();

        await db.FeesReceipt.update(
            {
                IsDeleted: true,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
                Remarks: req.body.Remarks,
            },
            {
                where: {
                    Id: { $in: req.body.FeesReceiptToDelete },
                },
                transaction: transaction,
            }
        );

        await db.FeesTransaction.update(
            {
                IsDeleted: true,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            },
            {
                where: {
                    FeesReceiptId: { $in: req.body.FeesReceiptToDelete },
                },
                transaction: transaction,
            }
        );

    const receiptData = await db.FeesReceipt.findAll({
        where: {
            Id: { $in: req.body.FeesReceiptToDelete },
        },
        transaction: transaction,
    });

    const feeStudentMappingIds = receiptData.flatMap((receipt) => {
        const feesDataArray = JSON.parse(receipt.FeesData || '[]');
        return feesDataArray.map((item) => item.Id);
    });

    await db.FeesStudentMapping.update(
        {
            Status: enums.FeesPaymentStatus.Pending.value,
            AmountPaid: null,
            LateFeesCharge: 0,
            DiscountAmount: 0,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        },
        {
            where: {
                Id: { $in: feeStudentMappingIds },
                BranchId: Number(req.token.BranchId),
            },
            transaction: transaction,
        }
    );

        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.BulkUpdated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: con.FEES_RECEIPT_DELETED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// Bulk cancel fees receipt
exports.BulkRevertCancelFeesReceipt = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let dbFeesReceiptCount = await db.FeesReceipt.count({
            where: {
                Id: { $in: req.body.FeesReceiptToDelete },
                BranchId: Number(req.token.BranchId),
                IsDeleted: true,
            },
        });

        if (dbFeesReceiptCount != req.body.FeesReceiptToDelete.length) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Invalid Receipt.',
            });
        }

        let currentDate = await common.getDate();

        await db.FeesReceipt.update(
            {
                IsDeleted: false,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            },
            {
                where: {
                    Id: { $in: req.body.FeesReceiptToDelete },
                },
                transaction: transaction,
            }
        );

        await db.FeesTransaction.update(
            {
                IsDeleted: true,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            },
            {
                where: {
                    FeesReceiptId: { $in: req.body.FeesReceiptToDelete },
                },
                transaction: transaction,
            }
        );
        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.BulkUpdated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: con.FEES_RECEIPT_REVERT_DELETED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

exports.GetAllFeesTransaction = async function (req, res) {
    try {
        let responseData = await db.FeesTransaction.findAll({
            attributes: {
                include: [
                    [Sequelize.col('FeesReceipt.ReceiptNumber'), 'ReceiptNumber'],
                    [Sequelize.col('FeesStudentMapping.FeesIdData.Title'), 'FeesTitle'],
                ],
            },
            include: [
                {
                    model: db.FeesReceipt,
                    attributes: [],
                },
                {
                    model: db.FeesStudentMapping,
                    attributes: [],
                    required: true,
                    where: {
                        StudentAcademicYearMappingId: req.params.id,
                        BranchId: Number(req.token.BranchId),
                    },
                    include: [
                        {
                            model: db.Fees,
                            as: 'FeesIdData',
                            attributes: [],
                        },
                    ],
                },
            ],
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllFeesTransactionForStudent = async function (req, res) {
    try {
        if (req.token.UserRoleId != enums.UserRole.Student.value) {
            return res.status(HttpStatusCode.FORBIDDEN).json({
                status: HttpStatusCode.FORBIDDEN,
                data: con.ERR_NO_PERMISSION,
            });
        }

        const dbInstitute = await db.Institute.findOne({
            where: {
                Id: req.token.InstituteId,
                IsDeleted: false
            },
            attributes: ['Name'],
            raw: true
        })

        let responseData = await db.FeesTransaction.findAll({
            attributes: {
                include: [
                    [Sequelize.col('FeesReceipt.ReceiptNumber'), 'ReceiptNumber'],
                    [Sequelize.col('FeesStudentMapping.FeesIdData.Title'), 'FeesTitle'],
                ],
            },
            include: [
                {
                    model: db.FeesReceipt,
                    attributes: [],
                },
                {
                    model: db.FeesStudentMapping,
                    attributes: [],
                    required: true,
                    where: {
                        StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
                        BranchId: Number(req.token.BranchId),
                    },
                    include: [
                        {
                            model: db.Fees,
                            as: 'FeesIdData',
                            attributes: [],
                        },
                    ],
                },
            ],
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
            Institute: dbInstitute
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Update Additional Discount

exports.AddAdditionalDiscount = async function (req, res) {
    try {

        // validate request data
        let { isValidate, validationError } = await validator(req.body, updateAdditionalDiscountModel);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let dbFeeStudentMapping = await db.FeesStudentMapping.findOne({
            where: {
                Id: req.body.Id,
            },
        })

        if(!dbFeeStudentMapping) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: "Student Fees Not Found",
            });
        }

        let additionalDiscount = req.body.AdditionalDiscountAmount;
        let totalAmount = dbFeeStudentMapping.PayableAmount;

        // Validation: additional discount cannot exceed 50% of total amount
        if (additionalDiscount > totalAmount * 0.5) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST, 
                data: "Additional discount amount cannot exceed 50% of the total amount.",
            });
        }

        let currentDate = await common.getDate();

        let objToManage = {
            AdditionalDiscountAmount: additionalDiscount,
            TotalAmount: dbFeeStudentMapping.TotalAmount - req.body.AdditionalDiscountAmount || 0,
            PayableAmount: dbFeeStudentMapping.PayableAmount - req.body.AdditionalDiscountAmount || 0,
            Remarks: req.body.Remarks,
            UpdatedBy: req.token.UserId,
            UpdateOn: currentDate
        };

        dbFeeStudentMapping.set(objToManage);
        await dbFeeStudentMapping.save();

        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: "Additional Discount Amount Added Successfully",
        });

    } catch(error) {
        common.throwException(error, res);
    }
}

// Update Fees Invoice Date
exports.UpdateFeesInvoiceDate = async function (req, res) {
    try {
        await db.FeesStudentMapping.update(
            {
                InvoiceDate: req.body.InvoiceDate,
                UpdatedBy: req.token.UserId,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: req.body.Id,
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Download Fees payment invoice
exports.DownloadFeesPaymentInvoice = async function (req, res) {
    let page, browser;
    try {
        let dbFeesPayment = await db.FeesStudentMapping.findOne({
            where: {
                Id: Number(req.params.feesStudentMappingId),
            },
            attributes: {
                include: [
                    [Sequelize.col('FeesIdData.Title'), 'FeesTitle'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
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
                            as: 'AcademicYear',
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
                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                },
            ],
        });

        if (!dbFeesPayment) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }

        // get payment method details
        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesStudentMappingId: dbFeesPayment.Id,
            },
        });

        let dataToReplace = {};
        dataToReplace.InstituteAffiliationNo = dbFeesPayment.dataValues.InstituteAffiliationNo;
        dataToReplace.AcademicYearTitle = dbFeesPayment.dataValues.AcademicYearTitle;
        dataToReplace.FeesTitle = dbFeesPayment.dataValues.FeesTitle;
        if (dbFeesPayment.dataValues.IsPartPayment) {
            dataToReplace.FeesTitle += `(Installment - ${dbFeesPayment.dataValues.PartNo})`;
        }
        dataToReplace.ClassName = dbFeesPayment.dataValues.ClassName;
        dataToReplace.StudentFatherName = dbFeesPayment.dataValues.StudentFatherName;
        dataToReplace.StudentFirstName = dbFeesPayment.dataValues.StudentFirstName;
        dataToReplace.StudentLastName = dbFeesPayment.dataValues.StudentLastName;
        dataToReplace.StudentEmail = dbFeesPayment.dataValues.StudentEmail;
        dataToReplace.StudentAddressLine1 = dbFeesPayment.dataValues.StudentAddressLine1;
        dataToReplace.StudentAddressLine2 = dbFeesPayment.dataValues.StudentAddressLine2;
        dataToReplace.StudentCity = dbFeesPayment.dataValues.StudentCity;
        dataToReplace.StudentState = dbFeesPayment.dataValues.StudentState;
        dataToReplace.StudentPinCode = dbFeesPayment.dataValues.StudentPinCode;
        dataToReplace.InstituteName = dbFeesPayment.dataValues.InstituteName;
        dataToReplace.InstituteEmail = dbFeesPayment.dataValues.InstituteEmail;
        dataToReplace.InstituteAddressLine1 = dbFeesPayment.dataValues.InstituteAddressLine1;
        dataToReplace.InstituteAddressLine2 = dbFeesPayment.dataValues.InstituteAddressLine2;
        dataToReplace.InstituteCity = dbFeesPayment.dataValues.InstituteCity;
        dataToReplace.InstituteState = dbFeesPayment.dataValues.InstituteState;
        dataToReplace.InstitutePinCode = dbFeesPayment.dataValues.InstitutePinCode;
        dataToReplace.TransactionDate = dbFeesPayment.dataValues.TransactionDate;
        dataToReplace.PayableAmount = dbFeesPayment.dataValues.PayableAmount;
        dataToReplace.AmountPaid = dbFeesPayment.dataValues.AmountPaid;
        dataToReplace.InvoiceDate = dbFeesPayment.dataValues.InvoiceDate
            ? await common.getFromFormat(dbFeesPayment.dataValues.InvoiceDate, 'dd-mm-yyyy')
            : '-';
        dataToReplace.InvoiceNo = (1000 + dbFeesPayment.dataValues.Id).toString();
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;
        dataToReplace.AmountPaidInWords = await common.inWords(dbFeesPayment.dataValues.AmountPaid);
        dataToReplace.PaymentMethod = '';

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
        // generate invoice
        var html = await common.readFileAsync(__dirname + '/fees-payment-invoice.html', 'utf8');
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
        const pdfBuffer = await page.pdf({ printBackground: true, format: 'A4', preferCSSPageSize: true });
        await page.close();
        await browser.close();
        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });
        res.end(pdfBuffer);
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
};

// Update Fees Invoice Date
exports.UpdateFeesReceiptDate = async function (req, res) {
    try {
        await db.FeesStudentMapping.update(
            {
                ReceiptDate: req.body.ReceiptDate,
                UpdatedBy: req.token.UserId,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: req.body.Id,
                },
            }
        );
        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all fees receipt
exports.GetAllFeesReceipt = async function (req, res) {
    try {
        let responseData = await db.FeesReceipt.findAll({
            where: {
                StudentAcademicYearMappingId: Number(req.params.studentYearMappingId),
            },
        });
        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.Viewed.key,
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

// Download Fees payment invoice
exports.DownloadFeesReceipt = async function (req, res) {
    let page, browser;
    try {
        let dbFeesReceipt = await db.FeesReceipt.findOne({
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
                            as: 'AcademicYear',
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

        // get pending fees
        let pendingStuentFees = await db.FeesStudentMapping.findAll({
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
        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesReceiptId: dbFeesReceipt.Id,
            },
        });
        // get payment method details
        let dbFeesStructure = await db.FeesStructure.findAll({
            where: {
                Id: { $in: dbFeesReceipt.FeesData.map((e) => e.FeesStructureId) },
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
        dataToReplace.LateFeesCharge = dbFeesReceipt.dataValues.LateFeesCharge;
        dataToReplace.InvoiceDate = dbFeesReceipt.dataValues.ReceiptDate
            ? await common.getFromFormat(dbFeesReceipt.dataValues.ReceiptDate, 'dd-mm-yyyy')
            : '-';
        dataToReplace.InvoiceNo = dbFeesReceipt?.dataValues?.ReceiptNumber ? dbFeesReceipt.dataValues.ReceiptNumber : '-';
        // dataToReplace.InvoiceNo = (1000 + dbFeesReceipt.dataValues.Id).toString();
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;
        // dataToReplace.AmountPaidInWords = await common.inWords(dbFeesReceipt.dataValues.AmountPaid);
        dataToReplace.TotalPendingAmount = totalPendingAmount;
        dataToReplace.IsCancelled = dbFeesReceipt.dataValues.IsDeleted ? '' : 'd-none';
        dataToReplace.IsNotCancelled = dbFeesReceipt.dataValues.IsDeleted ? 'd-none' : '';
        dataToReplace.PaymentMethod = '';
        dataToReplace.FeesData = '';
        dataToReplace.LateFeesShow = '';
        dataToReplace.GrandTotal = '';
        dataToReplace.AmountPaidInWords;
        let months = [];
        dbFeesStructure
            .filter((e) => e.ReceiptOfMonths)
            .map((e) => JSON.parse(e.ReceiptOfMonths))
            .map((e) => (months = [...months, ...e]));
        dataToReplace.ReceiptOfMonths = [...new Set(months)].reverse().join(', ');

        // old code
        // dbFeesPaymentMethod.forEach((data) => {
        //     let paymentMethodName = data.PaymentMethod
        //         ? enums.FeesPaymentMethod.enums
        //               .find((e) => e.value == data.PaymentMethod)
        //               .key.replace(/([A-Z])/g, ' $1')
        //               .trim()
        //         : '';
        //     dataToReplace.PaymentMethod += `
        //     <tr>
        //         <td class="text-center"> ${paymentMethodName}</td>
        //         <td class="text-center"> ${data.AmountPaid}.00</td>
        //     </tr>
        //                 `;
        // });

        dbFeesPaymentMethod.forEach((data) => {
            // Determine the payment method name
            let paymentMethodName = data.PaymentMethod
                ? enums.FeesPaymentMethod.enums
                    .find((e) => e.value == data.PaymentMethod)
                    .key.replace(/([A-Z])/g, ' $1')
                    .trim()
                : '';

            // Deduct LateFeesCharge from AmountPaid if LateFeesShow is false
            let amountPaid =
                req.query && req.query.LateFeesShow == 'false' ? data.AmountPaid - dataToReplace.LateFeesCharge : data.AmountPaid;

            // Append payment method details to the dataToReplace object
            dataToReplace.PaymentMethod += `
                <tr>
                    <td class="text-center"> ${paymentMethodName}</td>
                    <td class="text-center"> ${amountPaid}.00</td>
                </tr>
            `;
        });

        // dbFeesReceipt.FeesData.forEach((data, i) => {
        //     let feesTitle = data?.FeesTitle || data?.Fee?.Title || data?.Title;
        //     if (data.IsPartPayment) feesTitle += '(Installment -' + data.PartNo + ')';
        //     dataToReplace.FeesData += `<tr>
        //             <td class="text-center"> ${i + 1}</td>
        //             <td class="text-center"> ${feesTitle ? feesTitle : '-'}</td>
        //             <td class="text-center"> ${data.AmountPaid}.00</td>
        //         </tr>`;
        // });
        dbFeesReceipt.FeesData.forEach((data, i) => {
            // let feesTitle = data?.FeesTitle || data?.Fee?.Title || data?.Title;
            // if (data.IsPartPayment) feesTitle += '(Installment -' + data.PartNo + ')';
            // dataToReplace.FeesData += `<tr>
            //         <td class="text-center"> ${i + 1}</td>
            //         <td class="text-center"> ${feesTitle ? feesTitle : '-'}</td>
            //         <td class="text-center"> ${data.AmountPaid}.00</td>
            //     </tr>`;
            if (data.FeesParticulars && data.FeesParticulars.length > 0 && data?.PayableAmount == (data?.AmountPaid + data?.DiscountAmount)) {
                data.FeesParticulars.forEach((item, j) => {
                    dataToReplace.FeesData += `<tr>
                <td class="text-center">${i + 1}${data.FeesParticulars.length > 1 ? '.' + (j + 1) : ''}</td>
                <td class="text-center">${item.Title}</td>
                <td class="text-center">${item.Amount || 0}.00</td>
            </tr>`;
                });
            } else {
                let feesTitle = data?.FeesTitle || data?.Fee?.Title || data?.Title;
                if (data.IsPartPayment && data.PartNo) {
                    feesTitle += `(Installment - ${data.PartNo})`;
                }
                dataToReplace.FeesData += `<tr>
            <td class="text-center">${i + 1}</td>
            <td class="text-center">${feesTitle ? feesTitle : '-'}</td>
            <td class="text-center">${data.AmountPaid + data.DiscountAmount || 0}.00</td>
        </tr>`;
            }

        });
        if (dbFeesReceipt.FeesData?.[0]?.HasMultiple === true && dbFeesReceipt.FeesData?.[0]?.AdditionalDiscountAmount > 0 && dbFeesReceipt?.FeesData?.[0]?.PayableAmount == (dbFeesReceipt?.FeesData[0]?.AmountPaid + dbFeesReceipt?.FeesData[0]?.DiscountAmount)) {
            dataToReplace.FeesData += `<tr>
                <td colspan="2" class="text-right"><b>Additional Discount&nbsp; &nbsp;</b></td>
                <td class="text-center">${dbFeesReceipt.FeesData[0].AdditionalDiscountAmount.toFixed(2)}</td>
            </tr>`;
        }
        if (req.query && req.query.LateFeesShow == 'true') {
            dataToReplace.GrandTotal = `
                <tr style="background-color: rgb(218, 218, 218)">
                    <td colspan="2" class="text-right"><b>GRANT TOTAL &nbsp; &nbsp; </b></td>
                    <td class="text-center"> ${dataToReplace.AmountPaid}.00</td>
                </tr>
            `;
            dataToReplace.AmountPaidInWords = await common.inWords(dataToReplace.AmountPaid);
        } else {
            dataToReplace.GrandTotal = `
            <tr style="background-color: rgb(218, 218, 218)">
                <td colspan="2" class="text-right"><b>GRANT TOTAL &nbsp; &nbsp; </b></td>
                <td class="text-center"> ${dataToReplace.AmountPaid - dataToReplace.LateFeesCharge}.00</td>
            </tr>
        `;
            dataToReplace.AmountPaidInWords = await common.inWords(dataToReplace.AmountPaid - dataToReplace.LateFeesCharge);
        }

        if (req.query && req.query.LateFeesShow == 'true') {
            dataToReplace.LateFeesShow = `
                <tr>
                    <td colspan="2" class="text-right"><b>Late Fee Charges &nbsp; &nbsp; </b></td>
                    <td class="text-center"> ${dataToReplace.LateFeesCharge}.00</td>
                </tr>
            `;
        }

        // generate invoice
        let htmlFileName =
            dbBranchSetting && dbBranchSetting.EntityValue == 'Full' ? 'fees-payment-receipt-full-page.html' : 'fees-payment-receipt.html';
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

// Get Fees payment invoice
exports.GetFeesReceiptData = async function (req, res) {
    try {
        let dbFeesReceipt = await db.FeesReceipt.findOne({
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
                    [Sequelize.col('Branch.Institute.Logo'), 'InstituteLogo'],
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
                            as: 'AcademicYear',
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
        let pendingStuentFees = await db.FeesStudentMapping.findAll({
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
        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesReceiptId: dbFeesReceipt.Id,
            },
        });

        // get payment method details
        let dbFeesStructure = await db.FeesStructure.findAll({
            where: {
                Id: { $in: dbFeesReceipt.FeesData.map((e) => e.FeesStructureId) },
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
        dataToReplace.InstituteName = dbFeesReceipt.dataValues.InstituteName;
        dataToReplace.InstituteEmail = dbFeesReceipt.dataValues.InstituteEmail;
        dataToReplace.InstituteAddressLine1 = dbFeesReceipt.dataValues.InstituteAddressLine1;
        dataToReplace.InstituteAddressLine2 = dbFeesReceipt.dataValues.InstituteAddressLine2;
        dataToReplace.InstituteCity = dbFeesReceipt.dataValues.InstituteCity;
        dataToReplace.InstituteState = dbFeesReceipt.dataValues.InstituteState;
        dataToReplace.InstitutePinCode = dbFeesReceipt.dataValues.InstitutePinCode;
        dataToReplace.InstituteLogo = dbFeesReceipt.dataValues.InstituteLogo;
        dataToReplace.TransactionDate = dbFeesReceipt.dataValues.TransactionDate;
        dataToReplace.PayableAmount = dbFeesReceipt.dataValues.PayableAmount;
        dataToReplace.AmountPaid = dbFeesReceipt.dataValues.AmountPaid;
        dataToReplace.DiscountAmount = dbFeesReceipt.dataValues.DiscountAmount ?? 0;
        dataToReplace.TotalAmount = dbFeesReceipt.dataValues.TotalAmount;
        dataToReplace.PayableAmount = dbFeesReceipt.dataValues.PayableAmount;
        dataToReplace.LateFeesCharge = dbFeesReceipt.dataValues.LateFeesCharge;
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
        let months = [];
        dbFeesStructure
            .filter((e) => e.ReceiptOfMonths)
            .map((e) => JSON.parse(e.ReceiptOfMonths))
            .map((e) => (months = [...months, ...e]));
        dataToReplace.ReceiptOfMonths = [...new Set(months)].reverse().join(', ');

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

// Get Fees payment invoice
exports.GetFeesPaymentInvoiceData = async function (req, res) {
    try {
        let dbFeesPayment = await db.FeesStudentMapping.findOne({
            where: {
                Id: Number(req.params.feesStudentMappingId),
            },
            attributes: {
                include: [
                    [Sequelize.col('FeesIdData.Title'), 'FeesTitle'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'StudentLastName'],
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
                            as: 'AcademicYear',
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
                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                },
            ],
        });

        if (!dbFeesPayment) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }

        // get payment method details
        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesStudentMappingId: dbFeesPayment.Id,
            },
        });

        let dataToReplace = {};
        dataToReplace.InstituteAffiliationNo = dbFeesPayment.dataValues.InstituteAffiliationNo;
        dataToReplace.AcademicYearTitle = dbFeesPayment.dataValues.AcademicYearTitle;
        dataToReplace.FeesTitle = dbFeesPayment.dataValues.FeesTitle;
        if (dbFeesPayment.dataValues.IsPartPayment) {
            dataToReplace.FeesTitle += `(Installment - ${dbFeesPayment.dataValues.PartNo})`;
        }
        dataToReplace.ClassName = dbFeesPayment.dataValues.ClassName;
        dataToReplace.StudentFatherName = dbFeesPayment.dataValues.StudentFatherName;
        dataToReplace.StudentFirstName = dbFeesPayment.dataValues.StudentFirstName;
        dataToReplace.StudentLastName = dbFeesPayment.dataValues.StudentLastName;
        dataToReplace.StudentEmail = dbFeesPayment.dataValues.StudentEmail;
        dataToReplace.StudentAddressLine1 = dbFeesPayment.dataValues.StudentAddressLine1;
        dataToReplace.StudentAddressLine2 = dbFeesPayment.dataValues.StudentAddressLine2;
        dataToReplace.StudentCity = dbFeesPayment.dataValues.StudentCity;
        dataToReplace.StudentState = dbFeesPayment.dataValues.StudentState;
        dataToReplace.StudentPinCode = dbFeesPayment.dataValues.StudentPinCode;
        dataToReplace.InstituteName = dbFeesPayment.dataValues.InstituteName;
        dataToReplace.InstituteEmail = dbFeesPayment.dataValues.InstituteEmail;
        dataToReplace.InstituteAddressLine1 = dbFeesPayment.dataValues.InstituteAddressLine1;
        dataToReplace.InstituteAddressLine2 = dbFeesPayment.dataValues.InstituteAddressLine2;
        dataToReplace.InstituteCity = dbFeesPayment.dataValues.InstituteCity;
        dataToReplace.InstituteState = dbFeesPayment.dataValues.InstituteState;
        dataToReplace.InstitutePinCode = dbFeesPayment.dataValues.InstitutePinCode;
        dataToReplace.TransactionDate = dbFeesPayment.dataValues.TransactionDate;
        dataToReplace.PayableAmount = dbFeesPayment.dataValues.PayableAmount;
        dataToReplace.AmountPaid = dbFeesPayment.dataValues.AmountPaid;
        dataToReplace.InvoiceNo = (1000 + dbFeesPayment.dataValues.Id).toString();
        dataToReplace.InvoiceDate = dbFeesPayment.dataValues.InvoiceDate
            ? await common.getFromFormat(dbFeesPayment.dataValues.InvoiceDate, 'dd-mm-yyyy')
            : '-';
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;
        dataToReplace.AmountPaidInWords = await common.inWords(dbFeesPayment.dataValues.AmountPaid);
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

// Download Fees Challan
exports.DownloadFeesChallanByStudent = async function (req, res) {
    let page, browser;
    try {
        // get fees
        let dbFees = await db.Fees.findOne({
            where: {
                Id: Number(req.params.feesId),
            },
            include: [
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
                {
                    model: db.AcademicYear,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('AcademicYear.Title'), 'AcademicYearTitle'],
                    [Sequelize.col('Branch.Institute.Name'), 'InstituteName'],
                    [Sequelize.col('Branch.Institute.BankName'), 'InstituteBankName'],
                    [Sequelize.col('Branch.Institute.BankIfscCode'), 'InstituteBankIfscCode'],
                    [Sequelize.col('Branch.Institute.BankAccountNumber'), 'InstituteBankAccountNumber'],
                    [Sequelize.col('Branch.Institute.UserProfile.ContactNumber'), 'InstituteContactNumber'],
                ],
            },
        });

        // get student
        let dbStudent = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: Number(req.params.studentAcademicYearMappingId),
            },
            include: [
                {
                    model: db.Student,
                    attributes: [],
                },
                {
                    model: db.Class,
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('Student.LastName'), 'StudentLastName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Student.FatherName'), 'StudentFatherName'],
                    [Sequelize.col('Student.MotherName'), 'StudentMotherName'],
                ],
            },
        });

        if (!dbFees || !dbStudent) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }

        let dataToReplace = {};
        dataToReplace.AcademicYearTitle = dbFees.dataValues.AcademicYearTitle;
        dataToReplace.FeesTitle = dbFees.dataValues.FeesTitle;
        dataToReplace.ClassName = dbStudent.dataValues.ClassName;
        dataToReplace.StudentFatherName = dbStudent.dataValues.StudentFatherName;
        dataToReplace.StudentMotherName = dbStudent.dataValues.StudentMotherName;
        dataToReplace.StudentFirstName = dbStudent.dataValues.StudentFirstName;
        dataToReplace.StudentLastName = dbStudent.dataValues.StudentLastName;
        dataToReplace.InstituteName = dbFees.dataValues.InstituteName;
        dataToReplace.InstituteBankName = dbFees.dataValues.InstituteBankName;
        dataToReplace.InstituteBankIfscCode = dbFees.dataValues.InstituteBankIfscCode;
        dataToReplace.InstituteBankAccountNumber = dbFees.dataValues.InstituteBankAccountNumber;
        dataToReplace.InstituteContactNumber = dbFees.dataValues.InstituteContactNumber;
        dataToReplace.Amount = dbFees.dataValues.Amount;
        dataToReplace.SrNo = (1000 + dbFees.dataValues.Id).toString();

        // generate invoice
        var html = await common.readFileAsync(__dirname + '/fees-challan.html', 'utf8');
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
        const pdfBuffer = await page.pdf({ printBackground: true, format: 'A4', preferCSSPageSize: true });
        await page.close();
        await browser.close();
        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });
        res.end(pdfBuffer);

        auditLog.addAuditLogs(
            AuditModules.FeesChallan,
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

// download excel to import student fees
exports.DownloadExcelToImportStudentFeesPayment = async function (req, res) {
    try {
        // get all student
        let dbStuAcaYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                ClassId: { $in: req.body.ClassId },
                IsDeleted: false,
            },
            include: [
                {
                    model: db.Student,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        IsStudentLeft: false,
                        BranchId: Number(req.token.BranchId),
                    },
                    include: [
                        {
                            model: db.Board,
                            attributes: [],
                        },
                        {
                            model: db.User,
                            attributes: [],
                        },
                        {
                            model: db.UserProfile,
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
            attributes: {
                include: [
                    [Sequelize.col('Student.FirstName'), 'FirstName'],
                    [Sequelize.col('Student.LastName'), 'LastName'],
                    [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                    [Sequelize.col('Student.Board.Name'), 'BoardName'],
                    [Sequelize.col('Student.ParentMobile'), 'ParentMobile'],
                    [Sequelize.col('Student.User.Username'), 'Username'],
                    [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                    [Sequelize.col('Student.UserProfile.Email'), 'Email'],
                    [Sequelize.col('Student.UserProfile.BirthDate'), 'BirthDate'],
                    [Sequelize.col('Student.UserProfile.Age'), 'Age'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Location.Name'), 'LocationName'],
                ],
            },
        });

        // get all student's sections
        let dbStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStuAcaYearMapping.map((e) => e.Id) },
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
        });

        // set sections and subjects in students
        dbStuAcaYearMapping.forEach((data) => {
            // add section data
            data.dataValues.SectionNames = [
                ...new Set(
                    dbStuAcaYearSectionMapping.filter((e) => e.StudentAcademicYearMappingId == data.Id).map((e) => e.dataValues.SectionName)
                ),
            ].join(', ');
        });

        // get fees data
        let dbFees = await db.Fees.findOne({
            where: {
                Id: req.body.FeesId,
            },
        });

        if (!dbFees || dbStuAcaYearMapping.length == 0) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }

        let dbFeesStructure = await db.FeesStructure.findAll({
            where: {
                FeesId: dbFees.Id,
            },
        });
        dbFees.dataValues.PayableAmount = 0;
        if (dbFeesStructure.length > 0) {
            if (dbFees.IsPartPayment) {
                dbFeesStructure.forEach((data) => {
                    if (req.body.Installments.includes(data.PartNo)) {
                        dbFees.dataValues.PayableAmount += data.Amount;
                    }
                });
            } else {
                dbFees.dataValues.PayableAmount = dbFeesStructure[0].Amount;
            }
        }

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Students'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            // { header: "Sr No", key: "SrNo" },
            { header: 'Id', key: 'Id' },
            { header: 'First Name', key: 'FirstName' },
            { header: 'Last Name', key: 'LastName' },
            { header: 'Username', key: 'Username' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Section(s)', key: 'SectionNames' },
            { header: 'School Sr No', key: 'SchoolSrNo' },
            { header: 'Email', key: 'Email' },
            { header: 'Contact Number', key: 'ContactNumber' },
            { header: 'Parent Contact', key: 'ParentMobile' },
            { header: 'Fees Title', key: 'FeesTitle' },
            { header: 'Payable Amount', key: 'PayableAmount' },
            { header: 'Amount Paid', key: 'AmountPaid' },
            { header: 'Remaining Date', key: 'RemainingDate' },
            { header: 'Receipt Date', key: 'ReceiptDate' },
            { header: 'Bank Name', key: 'BankName' },
            { header: 'Cheque No', key: 'ChequeNo' },
            { header: 'Cheque Date', key: 'ChequeDate' },
            { header: 'Transaction Date', key: 'TransactionDate' },
            { header: 'Transaction No', key: 'TransactionNo' },
            { header: 'Transaction Type', key: 'TransactionType' },
        ];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.header.length < 12 ? 12 : column.header.length;
        });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(1).font = { bold: true };

        // Dump all the data into Excel
        await dbStuAcaYearMapping.forEach(async (data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                Id: data.dataValues.Id,
                FirstName: data.dataValues.FirstName,
                LastName: data.dataValues.LastName,
                Username: data.dataValues.Username,
                ClassName: data.dataValues.ClassName,
                SectionNames: data.dataValues.SectionNames,
                SchoolSrNo: data.dataValues.SchoolSrNo,
                Email: data.dataValues.Email,
                ContactNumber: data.dataValues.ContactNumber,
                ParentMobile: data.dataValues.ParentMobile,
                FeesTitle: dbFees.dataValues.Title,
                PayableAmount: dbFees.dataValues.PayableAmount,
                BankName: null,
                ChequeNo: null,
                ChequeDate: null,
                TransactionDate: null,
                TransactionNo: null,
                TransactionType: null,
            });
        });
        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_hh:ii');
        let fileName = 'Student_Exported_On' + currentDate + '.xlsx';
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + fileName);

        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// update fees payment
exports.BulkUpdateStudentFeesPayment = async function (req, res) {
    try {
        // get fees data
        let dbFees = await db.Fees.findOne({
            where: {
                Id: req.body.FeesId,
            },
        });
        let dbFeesStructure = await db.FeesStructure.findAll({
            where: {
                FeesId: dbFees.Id,
            },
        });
        dbFees.dataValues.PayableAmount = 0;
        if (dbFeesStructure.length > 0) {
            dbFeesStructure.forEach((data) => {
                if (req.body.Installments.includes(data.PartNo)) {
                    dbFees.dataValues.PayableAmount += data.Amount;
                }
            });
        }
        dbFees.dataValues.PayableAmount = 0;
        if (dbFeesStructure.length > 0) {
            dbFeesStructure.forEach((data) => {
                if (dbFees.IsPartPayment) {
                    dbFeesStructure.forEach((data) => {
                        if (req.body.Installments.includes(data.PartNo)) {
                            // dbFeesStructureIds.push(data.Id);
                            dbFees.dataValues.PayableAmount += data.Amount;
                        }
                    });
                } else {
                    // dbFeesStructureIds.push(dbFeesStructure[0].Id);
                    dbFees.dataValues.PayableAmount = dbFeesStructure[0].Amount;
                }
            });
        }
        let dbLastFeesStructure = null;
        if (dbFees.IsPartPayment) {
            dbLastFeesStructure = dbFeesStructure.find((e) => e.PartNo == Math.max(...req.body.Installments));
        }

        // get student fees mapping entries
        let currentDate = await common.getDate();

        for (let i = 0; i < req.body.FeesToUpdate.length; i++) {
            req.body.FeesToUpdate[i].FeesData = [];
            await dbFeesStructure.forEach(async (feesStructure) => {
                if (dbFees.dataValues.PayableAmount != req.body.FeesToUpdate.AmountPaid && feesStructure.Id != dbLastFeesStructure.Id) {
                    feesStructure.Amount = feesStructure.Amount - (dbFees.dataValues.PayableAmount - req.body.FeesToUpdate.AmountPaid);
                }
                if (feesStructure.Amount > 0) {
                    await db.FeesStudentMapping.update(
                        {
                            Status: enums.FeesPaymentStatus.Paid.value,
                            // PayableAmount: req.body.FeesToUpdate[i].AmountPaid,
                            // DiscountAmount: req.body.FeesToUpdate[i].DiscountAmount,
                            AmountPaid: feesStructure.Amount,
                            // DueDate: req.body.FeesToUpdate[i].DueDate,
                            // InvoiceDate: req.body.FeesToUpdate[i].InvoiceDate,
                            // Note: req.body.FeesToUpdate[i].Note,
                            UpdatedBy: req.token.UserId,
                            UpdatedOn: currentDate,
                        },
                        {
                            where: {
                                StudentAcademicYearMappingId: req.body.FeesToUpdate[i].Id,
                                FeesId: req.body.FeesId,
                                FeesStructureId: feesStructure.Id,
                            },
                        }
                    );
                    req.body.FeesToUpdate[i].FeesData.push({
                        FeesTitle: dbFees.Title,
                        IsPartPayment: dbFees.IsPartPayment,
                        DueDate: feesStructure.DueDate,
                        PartNo: feesStructure.PartNo,
                        AmountPaid: feesStructure.Amount,
                    });
                }
            });

            // create new payment incase of partial payment
            if (dbFees.dataValues.PayableAmount != req.body.FeesToUpdate[i].AmountPaid) {
                await db.FeesStudentMapping.create({
                    // new values
                    Status: enums.FeesPaymentStatus.Pending.value,
                    TotalAmount: dbFees.dataValues.PayableAmount - req.body.FeesToUpdate[i].AmountPaid,
                    PayableAmount: dbFees.dataValues.PayableAmount - req.body.FeesToUpdate[i].AmountPaid,
                    DueDate: req.body.FeesToUpdate[i].RemainingDate,
                    Note: req.body.FeesToUpdate[i].Note,
                    // old values
                    StudentAcademicYearMappingId: req.body.FeesToUpdate[i].Id,
                    FeesId: req.body.FeesId,
                    FeesStructureId: dbLastFeesStructure.Id,
                    IsPartPayment: dbFees.IsPartPayment,
                    TotalParts: dbFees.TotalParts,
                    PartNo: dbLastFeesStructure.PartNo,
                    BranchId: Number(req.token.BranchId),
                });
            }

            // add Fees Receipt
            let dbFeesReceipt = db.FeesReceipt.create({
                StudentAcademicYearMappingId: req.body.FeesToUpdate[i].StudentAcademicYearMappingId,
                FeesData: JSON.stringify(req.body.FeesToUpdate[i].FeesData),
                TransactionDate: null,
                TotalAmount: dbFees.TotalAmount,
                DiscountAmount: req.body.FeesToUpdate[i].DiscountAmount,
                PayableAmount: dbFees.dataValues.PayableAmount,
                AmountPaid: req.body.FeesToUpdate[i].AmountPaid,
                Note: req.body.FeesToUpdate[i].Note,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
                ReceiptDate: req.body.FeesToUpdate[i].ReceiptDate,
            });

            // create payment method entries
            await db.FeesPaymentMethod.create({
                FeesReceiptId: dbFeesReceipt[0].Id,
                AmountPaid: req.body.FeesToUpdate[i].AmountPaid,
                ChequeDate: req.body.FeesToUpdate.ChequeDate,
                PaymentMethod: req.body.FeesToUpdate.PaymentMethod,
                TransactionDate: req.body.FeesToUpdate.TransactionDate,
                TransactionNo: req.body.FeesToUpdate.TransactionNo,
                TransactionType: req.body.FeesToUpdate.TransactionType,
                ChequeNo: req.body.FeesToUpdate.ChequeNo,
                BankName: req.body.FeesToUpdate.BankName,
            });
        }
        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.BulkUpdated.key,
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
        common.throwException(error, res);
    }
};

// Download Fees payment invoice
exports.DownloadStudentFeesLedger = async function (req, res) {
    let page, browser;
    try {
        // Find Student using Id from req.params
        let dbStudentAcademicYear = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: Number(req.params.Id),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
                IsActive: true,
            },
            attributes: {
                include: [
                    [Sequelize.col('AcademicYear.Title'), 'AcademicYearTitle'],
                    [Sequelize.col('Student.FirstName'), 'FirstName'],
                    [Sequelize.col('Student.LastName'), 'LastName'],
                    [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                    [Sequelize.col('Student.FatherName'), 'FatherName'],
                    [Sequelize.col('Location.Name'), 'LocationName'],
                    [Sequelize.col('Student.Board.Name'), 'BoardName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                ],
            },
            include: [
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: [],
                },
                {
                    model: db.Student,
                    attributes: [],
                    where: {
                        IsDeleted: false,
                        // IsInActive: false,
                        IsStudentLeft: false,
                        BranchId: Number(req.token.BranchId),
                    },
                    include: [
                        {
                            model: db.Board,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Location,
                    attributes: [],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
            raw: true,
        });

        if (!dbStudentAcademicYear) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_STUDENT_NOT_FOUND,
            });
        }

        // Find Sections for Student
        let dbStudentSection = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: Number(dbStudentAcademicYear.Id),
            },
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            raw: true,
        });

        dbStudentAcademicYear.SectionNames = dbStudentSection.map((i) => i.SectionName).join(', ');

        // Find all fees for Student
        let dbFeesStudentMapping = await db.FeesStudentMapping.findAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: Number(dbStudentAcademicYear.Id),
                BranchId: Number(req.token.BranchId),
                // Status: enums.FeesPaymentStatus.Pending.value,
            },
            attributes: {
                include: [
                    [
                        Sequelize.literal('COALESCE(PayableAmount, 0) - COALESCE(AmountPaid, 0) - COALESCE(DiscountAmount, 0)'), 
                        'TotalPendingAmount'
                    ],
                    [Sequelize.col('Fee.Title'), 'FeesTitle'],
                ],
                exclude: ['CreatedBy', 'CreatedOn', 'UpdatedBy', 'UpdatedOn'],
            },
            include: [
                {
                    model: db.Fees,
                    where: {
                        BranchId: Number(req.token.BranchId),
                        AcademicYearId: Number(req.token.AcademicYearId),
                        IsDeleted: false,
                    },
                    required: false,
                    attributes: [],
                },
            ],
            raw: true,
        });

        let dbFeesReceipt = await db.FeesReceipt.findAll({
            where: {
                StudentAcademicYearMappingId: dbStudentAcademicYear.Id,
            },
            attributes: {
                include: [
                    [Sequelize.col('CreatedByData.FirstName'), 'ReceiverFirstName'],
                    [Sequelize.col('CreatedByData.LastName'), 'ReceiverLastName'],
                    [Sequelize.col('UpdatedByData.FirstName'), 'CancelByFirstName'],
                    [Sequelize.col('UpdatedByData.LastName'), 'CancelByLastName'],
                ],
                exclude: ['FeesData'],
            },
            include: [
                {
                    model: db.FeesPaymentMethod,
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'UpdatedByData',
                    attributes: [],
                },
            ],
        });

        dbFeesReceipt = JSON.parse(JSON.stringify(dbFeesReceipt));

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'InstituteAddress'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'InstituteContactNumber'],
                    [Sequelize.literal('UserProfileIdData.Email'), 'InstituteEmail'],
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
            ],
            raw: true,
            nest: true,
        });

        var html = await common.readFileAsync(__dirname + '/student-ledger.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        let dataToReplace = {};

        dataToReplace.InstituteName = dbInstitute.Name;
        dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
        dataToReplace.InstituteEmail = dbInstitute.InstituteEmail ?? 'N/A';
        dataToReplace.InstituteMobile = dbInstitute.InstituteContactNumber ?? 'N/A';
        dataToReplace.InstituteWebsite = dbInstitute.InstituteWebsite ?? 'N/A';
        dataToReplace.PspCode = dbInstitute.PspCode ?? 'N/A';
        dataToReplace.UdiseCode = dbInstitute.UdiseCode ?? 'N/A';
        dataToReplace.InstituteAddress = dbInstitute.InstituteAddress ? dbInstitute.InstituteAddress : 'N/A';
        dataToReplace.AcademicYearTitle = dbStudentAcademicYear?.AcademicYearTitle ? dbStudentAcademicYear.AcademicYearTitle : '-';
        dataToReplace.ClassName = dbStudentAcademicYear.ClassName;
        dataToReplace.SectionNames = dbStudentAcademicYear.SectionNames;
        dataToReplace.SchoolSrNo = dbStudentAcademicYear.SchoolSrNo;

        let StudentName = '';
        if (dbStudentAcademicYear?.FirstName) StudentName += `${dbStudentAcademicYear?.FirstName} `;
        if (dbStudentAcademicYear?.LastName) StudentName += `${dbStudentAcademicYear?.LastName}`;

        dataToReplace.StudentName = StudentName;
        dataToReplace.FatherName = dbStudentAcademicYear.FatherName;

        dataToReplace.FeesDetailTable = '';
        dbFeesStudentMapping.forEach((item, index) => {
            dataToReplace.FeesDetailTable += `
            <tr>
                <td class="text-center">${index + 1}</td>
                <td class="text-left" style="color: ${item.PayableAmount - item.AmountPaid - item.DiscountAmount == 0 ? 'green' : 'black'
                }">&nbsp;${renderFeesName(item)}</td>
                <td class="text-center">${item.DueDate ?? '-'}</td>
                <td class="text-right">${common.currencyFormat(item.PayableAmount)}</td>
                <td class="text-right">${common.currencyFormat(item.AmountPaid)}</td>
                <td class="text-right">${common.currencyFormat(item.DiscountAmount)}</td>
                <td class="text-right">${common.currencyFormat(item.TotalPendingAmount)}</td>
            </tr>`;
        });

        // fees table summary
        dataToReplace.FeesDetailTable += `
        <tr>
            <td></td>
            <td></td>
            <td class="text-center"><b>Total</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesStudentMapping, 'PayableAmount'))}</td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesStudentMapping, 'AmountPaid'))}</td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesStudentMapping, 'DiscountAmount'))}</td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesStudentMapping, 'TotalPendingAmount'))}</td>
        </tr>`;

        dataToReplace.FeesReceiptTable = '';
        dbFeesReceipt.forEach((item, index) => {
            let ReceiverUsername = '';
            if (item?.ReceiverFirstName) ReceiverUsername += `${item.ReceiverFirstName} `;
            if (item?.ReceiverLastName) ReceiverUsername += `${item.ReceiverLastName}`;

            let CancelledByUsername = '';
            if (item?.CancelByFirstName) CancelledByUsername += `${item.CancelByFirstName} `;
            if (item?.CancelByLastName) CancelledByUsername += `${item.CancelByLastName}`;

            dataToReplace.FeesReceiptTable += `
            <tr>
                <td class="text-center">${index + 1}</td>
                <td class="text-center">${item.ReceiptNumber
                    ? item.ReceiptNumber + `<span style="${item.IsDeleted == true ? 'color: red' : 'display: none'}">*</span>`
                    : '-'
                }</td>
                <td class="text-center">${item?.ReceiptDate ?? '-'}</td>
                <td class="text-center">${common.currencyFormat(item.AmountPaid)}</td>
                <td class="text-center">${common.currencyFormat(item.DiscountAmount)}</td>
                <td class="text-left">&nbsp;${renderPaymentMode(item)}</td>
                <td class="text-left">&nbsp;${ReceiverUsername ?? '-'}</td>
                <td class="text-left">&nbsp;${item?.IsDeleted == true ? CancelledByUsername : ''}</td>
            </tr>`;
        });

        // Only Fee Receipt which are not deleted.
        let filteredFeesReceipt = dbFeesReceipt.filter((i) => i.IsDeleted != true);

        // receipt table summary
        dataToReplace.FeesReceiptTable += `
        <tr>
            <td></td>
            <td></td>
            <td class="text-center"><b>Total</b></td>
            <td class="text-center"><b>${common.currencyFormat(_.sumBy(filteredFeesReceipt, 'AmountPaid'))}</td>
            <td class="text-center"><b>${common.currencyFormat(_.sumBy(filteredFeesReceipt, 'DiscountAmount'))}</td>
            <td></td>
            <td></td>
            <td></td>
        </tr>`;

        if (dbFeesStudentMapping?.length == 0) {
            dataToReplace.FeesDetailTable = `<tr><td class="text-center" colspan="7">No data available</td></tr>`;
        }
        if (dbFeesReceipt?.length == 0) {
            dataToReplace.FeesReceiptTable = `<tr><td class="text-center" colspan="8">No data available</td></tr>`;
        }

        var htmlToSend = template(dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend);
        const pdfBuffer = await page.pdf({ printBackground: true, preferCSSPageSize: true });
        await page.close();
        await browser.close();

        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_hh:ii');
        let fileName = `${StudentName}_Fees_Ledger_${currentDate}.pdf`;
        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': `attachment; filename="${fileName}"`,
        });
        res.end(pdfBuffer);
        auditLog.addAuditLogs(
            AuditModules.StudentFeesLedgerReport,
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

function renderFeesName(fees) {    
    try {
        let name = '';
        if (fees.IsPartPayment == true) {
            name = `${fees.FeesTitle}(${fees.TotalParts}) - ${fees.PartNo}`;
        } else {
            name = fees?.FeesTitle || fees?.Title;
        }
        return name;
    } catch (err) {
        return '-';
    }
}

function renderPaymentMode(receipt) {
    try {
        let name = [];
        if (receipt.FeesPaymentMethods?.length == 1) {
            return `${enums.FeesPaymentMethod.get(receipt.FeesPaymentMethods?.[0]?.PaymentMethod).toString()}`;
        }
        receipt.FeesPaymentMethods.forEach((row) => {
            name.push(
                `${enums.FeesPaymentMethod.get(row.PaymentMethod).toString()} - ${row.AmountPaid ? common.currencyFormat(row.AmountPaid) : ''
                }`
            );
        });
        return name.join(',<br />');
    } catch (err) {
        return '-';
    }
}


//*******************/ NEW APIS ACCORDING TO NEW FEES CHANGES *******************/

exports.ShowStudentFeesLedger = async function (req, res) {
    try {
        var whereCondition = {};
        if (req?.query?.academicYearId) {
            whereCondition.AcademicYearId = Number(req?.query?.academicYearId)
        }
        else {
            whereCondition.AcademicYearId = Number(req.token.AcademicYearId)
        }
        // Find Student using Id from req.params
        let dbStudentAcademicYear = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: Number(req.params.Id),
                // AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
                IsActive: true,
                ...whereCondition
            },
            attributes: {
                include: [
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('Student.FirstName'),
                            ' ',
                            Sequelize.literal('Student.LastName')
                        ),
                        'StudentFullName',
                    ],
                    // [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                    // [Sequelize.col('Student.FatherName'), 'FatherName'],
                    [Sequelize.col('Location.Name'), 'LocationName'],
                    [Sequelize.col('Student.Board.Name'), 'BoardName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('AcademicYear.Title'), 'AcademicYearTitle'],
                ],
            },
            include: [
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: [],
                },
                {
                    model: db.Student,
                    attributes: [],
                    where: {
                        IsDeleted: false,
                        // IsInActive: false,
                        IsStudentLeft: false,
                        BranchId: Number(req.token.BranchId),
                    },
                    include: [
                        {
                            model: db.Board,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Location,
                    attributes: [],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
            raw: true,
        });

        if (!dbStudentAcademicYear) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_STUDENT_NOT_FOUND,
            });
        }

        // Find Sections for Student
        let dbStudentSection = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: Number(dbStudentAcademicYear.Id),
            },
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            raw: true,
        });

        dbStudentAcademicYear.SectionNames = dbStudentSection.map((i) => i.SectionName).join(', ');

        // Find all fees for Student
        let dbFeesStudentMapping = await db.FeesStudentMapping.findAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: Number(dbStudentAcademicYear.Id),
                BranchId: Number(req.token.BranchId),
                // Status: enums.FeesPaymentStatus.Pending.value,
            },
            attributes: {
                include: [
                    [
                        Sequelize.literal('COALESCE(PayableAmount, 0) - COALESCE(AmountPaid, 0) - COALESCE(DiscountAmount, 0)'),
                        'TotalPendingAmount',
                    ],
                    [Sequelize.col('Fee.Title'), 'FeesTitle'],
                ],
                exclude: ['CreatedBy', 'CreatedOn', 'UpdatedBy', 'UpdatedOn'],
            },
            include: [
                {
                    model: db.Fees,
                    where: {
                        BranchId: Number(req.token.BranchId),
                        AcademicYearId: req?.query?.academicYearId ? Number(req?.query?.academicYearId) : Number(req.token.AcademicYearId),
                        IsDeleted: false,
                    },
                    required: false,
                    attributes: [],
                },
            ],
            raw: true,
        });

        let dbFeesReceipt = await db.FeesReceipt.findAll({
            where: {
                StudentAcademicYearMappingId: dbStudentAcademicYear.Id,
                IsDeleted: false,
            },
        attributes: ['Id', 'FeesData', 'ReceiptNumber'],
            include: [
                {
                    model: db.FeesPaymentMethod,
                }
            ],
            raw: true
        });

        const parsedReceipts = dbFeesReceipt.map((receipt) => {
            return {
                ...receipt,
                FeesData: JSON.parse(receipt.FeesData || []),
            };
        });

        // let filteredFeesReceipt = parsedReceipts.filter((i) => i.IsDeleted != true);

        // dbFeesStudentMapping = JSON.parse(JSON.stringify(dbFeesStudentMapping));

         const enrichedFeesDetails = dbFeesStudentMapping.map((feeRecord) => {
            let matchedReceipts = parsedReceipts.filter((receipt) =>
                receipt.FeesData.some((fd) => Number(fd.Id) === Number(feeRecord.Id))
            );

            // Sort matching receipts by Id descending (latest first)
            matchedReceipts.sort((a, b) => b.Id - a.Id);

            const latestReceipt = matchedReceipts[0];

            return {
                ...feeRecord,
                FeesReceiptId: latestReceipt?.Id,
                FeesReceiptNumber: latestReceipt?.ReceiptNumber,
            };
        });

        const responseData = {
            studentDetails: dbStudentAcademicYear,
            feesDetails: enrichedFeesDetails,
        };
        
        auditLog.addAuditLogs(
            AuditModules.StudentFeesLedgerReport,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        res.status(200).json({
            status: 200,
            data : responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

const studentList = {
    // IsActive: 'required',
}
exports.GetAllStudentListByStatusAndYear = async function (req, res) {
    try {

        let { isValidate, validationError } = await validator(req.body, studentList);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        let responseData = await db.StudentAcademicYearMapping.findAll({
            where: {
                IsActive: true,
                AcademicYearId: req.body.AcademicYearId ? req.body.AcademicYearId : req.token.AcademicYearId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.Student,
                    where: {
                        BranchId: req.token.BranchId,
                        IsDeleted: false
                    },
                    required: true,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfileIdData',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    attributes: [],
                    include: {
                        model: db.Section,
                        attributes: [],
                    }
                }
            ],
            attributes: [
                    'Id',
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('Student.FirstName'),
                            ' ',
                            Sequelize.literal('Student.LastName'),
                            ' (',
                            Sequelize.col('Student.UserProfileIdData.ContactNumber'),
                            ') - ',
                            Sequelize.literal('Class.Name'),
                            ' ',
                            Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'),
                            ' ',
                            Sequelize.literal('Student.SchoolSrNo')
                        ),
                        'Title',
                    ],
                ],
            order: [[{ model: db.Student }, 'FirstName', 'ASC']],
        });

        auditLog.addAuditLogs(
            AuditModules.FeesCollection,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        res.status(200).json({
            status: 200,
            data: responseData
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllPaidFeesByStudent = async function (req, res) {
    try {
        // get all fees payments
        let responseData = await db.FeesStudentMapping.findAndCountAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: Number(req.params.studentAcademicYearMappingId),
                Status: enums.FeesPaymentStatus.Paid.value,
            },
            attributes: {
                include: [
                    [Sequelize.literal('FeesIdData.Title'), 'FeesTitle'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.AcademicYearId'), 'AcademicYearId'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FatherName'), 'FatherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.MotherName'), 'MotherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.ParentMobile'), 'ParentMobile'],
                ],
            },
            include: [
                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
            order: [
            [Sequelize.literal(`CASE 
                WHEN "FeesStudentMapping"."UpdatedOn" IS NOT NULL THEN "FeesStudentMapping"."UpdatedOn" 
                ELSE "FeesStudentMapping"."CreatedOn" 
            END`), 'DESC']
            ]
        });

        var dbFeesReceipt = await db.FeesReceipt.findAll({
            where: {
                StudentAcademicYearMappingId: Number(req.params.studentAcademicYearMappingId),
            },
            raw: true,
        });

        const parsedReceipts = dbFeesReceipt.map((receipt) => {
            return {
                ...receipt,
                FeesData: JSON.parse(receipt.FeesData || []),
            };
        });

        responseData = JSON.parse(JSON.stringify(responseData));

        const enrichedData = responseData.rows.map((record) => {
            let matchedReceipts = parsedReceipts.filter((receipt) =>
                receipt.FeesData.some((fd) => Number(fd.Id) === Number(record.Id))
            );

            // Sort matching receipts by Id descending (latest first)
            matchedReceipts.sort((a, b) => b.Id - a.Id);

            const latestReceipt = matchedReceipts[0];

            return {
                ...record,
                FeesReceiptId: latestReceipt?.Id,
                FeesReceiptNumber: latestReceipt?.ReceiptNumber,
                LateFeesOff: latestReceipt?.LateFeesOff,
                LateFeesRemarks: latestReceipt?.LateFeesRemarks,
                LateFeesOffBy: latestReceipt?.LateFeesOffBy,
            };
        });

        // get student
        let dbStudent = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: Number(req.params.studentAcademicYearMappingId),
            },
            include: [
                {
                    model: db.Student,
                    attributes: [],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.FirstName'), 'FirstName'],
                    [Sequelize.col('Student.LastName'), 'LastName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Student.FatherName'), 'FatherName'],
                ],
            },
            raw: true,
        });

        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: Number(req.params.studentAcademicYearMappingId),
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            raw: true,
        });
        let dbStudentTransportFees = await db.TransportFees.count({
            where: {
                StudentAcademicYearMappingId: Number(req.params.studentAcademicYearMappingId),
                IsDeleted: false,
            },
            raw: true,
        });

        let studentData = {
            FirstName: dbStudent.FirstName,
            LastName: dbStudent.LastName,
            FatherName: dbStudent.FatherName,
            ClassName: dbStudent.ClassName,
            SectionNames: dbStudentAcademicYearSectionMapping.map((i) => i.SectionName).join(', '),
            IsTransport: dbStudentTransportFees > 0 ? true : false,
        };

        auditLog.addAuditLogs(
            AuditModules.FeesCollection,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: enrichedData,
            total: enrichedData.length,
            studentData: studentData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};


exports.GetAllUnpaidFeesByStudent = async function (req, res) {
    try {
        
        let dueDateCond = {};

        if(req.body.DueDate){
            dueDateCond.DueDate = {[Op.lte]: req.body.DueDate}
        }

        let responseData = await db.FeesStudentMapping.findAndCountAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: Number(req.body.StudentAcademicYearMappingId),
                Status: { [Op.ne]: enums.FeesPaymentStatus.Paid.value },
                ...dueDateCond
            },
            attributes: {
                include: [
                    [Sequelize.literal('FeesIdData.Title'), 'FeesTitle'],
                    [Sequelize.literal('FeesIdData.HasMultiple'), 'HasMultiple'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.FatherName'), 'FatherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.MotherName'), 'MotherName'],
                    [Sequelize.col('StudentAcademicYearMappingIdData.Student.ParentMobile'), 'ParentMobile'],
                ],
            },
            include: [
                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMappingIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                        },
                    ],
                },
            ],
        });
        // get student
        let dbStudent = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: Number(req.body.StudentAcademicYearMappingId),
            },
            include: [
                {
                    model: db.Student,
                    attributes: [],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.FirstName'), 'FirstName'],
                    [Sequelize.col('Student.LastName'), 'LastName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Student.FatherName'), 'FatherName'],
                ],
            },
            raw: true,
        });

        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: Number(req.body.StudentAcademicYearMappingId),
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
            raw: true,
        });
        let dbStudentTransportFees = await db.TransportFees.count({
            where: {
                StudentAcademicYearMappingId: Number(req.body.StudentAcademicYearMappingId),
                IsDeleted: false,
            },
            raw: true,
        });

        let studentData = {
            FirstName: dbStudent.FirstName,
            LastName: dbStudent.LastName,
            FatherName: dbStudent.FatherName,
            ClassName: dbStudent.ClassName,
            SectionNames: dbStudentAcademicYearSectionMapping.map((i) => i.SectionName).join(', '),
            IsTransport: dbStudentTransportFees > 0 ? true : false,
        };

        auditLog.addAuditLogs(
            AuditModules.FeesCollection,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
            studentData: studentData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};