const db = require('../../models');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const common = require('../../utilities/common-function.js');
const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const validator = require('../../utilities/validate-data');
exports.GetInquiryReportData = async function (req, res) {
    try {
        const today = new Date();
        const formattedDate = today.toISOString().split('T')[0]; // For Get Today's Collection
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);

        //For Get Today's Latest Registration
        const pad = (n) => String(n).padStart(2, '0');
        const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())} ${pad(today.getHours())}:${pad(today.getMinutes())}:${pad(today.getSeconds())}`;
        const tomorrowStr = `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())} ${pad(tomorrow.getHours())}:${pad(tomorrow.getMinutes())}:${pad(tomorrow.getSeconds())}`;

        const institutes = await db.Institute.findAll({
            where: { IsDeleted: false },
            attributes: ['Id', 'Name', 'CreatedOn'],
            raw: true,
        });

        const studentCounts = await db.Student.findAll({
            attributes: [
                [Sequelize.col('Branch.InstituteId'), 'InstituteId'],
                [Sequelize.fn('COUNT', Sequelize.col('Student.Id')), 'TotalStudent'],
                [
                    Sequelize.fn(
                        'SUM',
                        Sequelize.literal(
                            `CASE WHEN Student.CreatedOn >= '${todayStr}' AND Student.CreatedOn < '${tomorrowStr}' THEN 1 ELSE 0 END`
                        )
                    ),
                    'TodaysRegistration',
                ],
            ],
            include: [
                {
                    model: db.Branch,
                    attributes: [],
                    required: true,
                    where: { IsDeleted: false },
                },
            ],
            where: {
                IsDeleted: false,
                IsStudentLeft: false,
                IsInActive: false,
            },
            group: ['Branch.InstituteId'],
            raw: true,
        });

        const feeSummaries = await db.FeesStudentMapping.findAll({
            attributes: [
                [Sequelize.col('StudentAcademicYearMapping.Student.Branch.InstituteId'), 'InstituteId'],
                [Sequelize.fn('SUM', Sequelize.col('FeesStudentMapping.AmountPaid')), 'TotalCollection'],
                [Sequelize.fn('SUM', Sequelize.col('FeesStudentMapping.PayableAmount')), 'TotalAmount'],
                [
                    Sequelize.fn(
                        'SUM',
                        Sequelize.literal(
                            `CASE WHEN FeesStudentMapping.CollectionDate = '${formattedDate}' THEN FeesStudentMapping.AmountPaid ELSE 0 END`
                        )
                    ),
                    'TodaysCollection',
                ],
            ],
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    // where : {
                    //     IsActive : true
                    // },
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.Student,
                            attributes: [],
                            required: true,
                            include: [
                                {
                                    model: db.Branch,
                                    attributes: [],
                                    required: true,
                                    where: { IsDeleted: false },
                                },
                            ],
                            where: {
                                IsDeleted: false,
                                IsStudentLeft: false,
                                IsInActive: false,
                            },
                        },
                    ],
                },
            ],
            where: {
                IsDeleted: false,
            },
            group: ['StudentAcademicYearMapping.Student.Branch.InstituteId'],
            raw: true,
        });

        const result = institutes.map((institute) => {
            const studentCount = studentCounts.find((sc) => sc.InstituteId === institute.Id) || {};
            const feeSummary = feeSummaries.find((fs) => fs.InstituteId === institute.Id) || {};

            return {
                FormName: institute.Name,
                TotalStudent: parseInt(studentCount.TotalStudent || 0),
                TotalAmount: parseFloat(feeSummary.TotalAmount || 0),
                TotalCollection: parseFloat(feeSummary.TotalCollection || 0),
                TodaysCollection: parseFloat(feeSummary.TodaysCollection || 0),
                TodaysRegistration: parseInt(studentCount.TodaysRegistration || 0),
                CreatedOn: institute.CreatedOn,
            };
        });

        const dashboardSummary = {
            TotalCollections: result.reduce((sum, inst) => sum + inst.TotalCollection, 0),
            TotalRegistrations: result.reduce((sum, inst) => sum + inst.TotalStudent, 0),
            TodaysCollections: result.reduce((sum, inst) => sum + inst.TodaysCollection, 0),
            TodaysRegistrations: result.reduce((sum, inst) => sum + inst.TodaysRegistration, 0),
            TotalAllStudents: result.reduce((sum, inst) => sum + inst.TotalStudent, 0),
            TotalAllAmount: result.reduce((sum, inst) => sum + inst.TotalAmount, 0),
        };

        auditLog.addAuditLogs(
            AuditModules.InquiryReport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.status(HttpStatusCode.OK).json({
            data: {
                DashboardSummary: dashboardSummary,
                Institutes: result,
            },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

const ConsolidateReport = {
    DueStartDate: 'required',
    DueEndDate: 'required',
};

//get consolidated data
exports.getAllConsolidateData = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, ConsolidateReport);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        let matchCond = {
            IsDeleted: false,
            $and: [{ ReceiptDate: { $gte: req.body.DueStartDate } }, { ReceiptDate: { $lte: req.body.DueEndDate } }],
        };

        let instituteCond = {};

        if (req.body.InstituteId) {
            instituteCond.InstituteId = req.body.InstituteId;
        }

        // Get fees payments
        let dbFeesReceipt = await db.FeesReceipt.findAll({
            attributes: [
                'Id',
                'ReceiptNumber',
                'ReceiptDate',
                'TotalAmount',
                'DiscountAmount',
                'LateFeesCharge',
                'PayableAmount',
                'FeesData',
                [Sequelize.col('BranchIdData.Institute.Name'), 'InstituteName'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('StudentAcademicYearMapping.Student.FirstName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.LastName')
                    ),
                    'StudentName',
                ],
            ],
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: {
                        IsDeleted: false,
                        IsActive: true,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            required: true,
                            where: {
                                IsDeleted: false,
                            },
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Branch,
                    as: 'BranchIdData',
                    where: instituteCond,
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.Institute,
                            attributes: [],
                            required: false,
                        },
                    ],
                },
            ],
            where: matchCond,
            raw: true,
        });

        // Get Fees Payment Method
        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesReceiptId: { $in: dbFeesReceipt.map((i) => i.Id) },
            },
            attributes: ['PaymentMethod', 'TransactionNo', 'TransactionDate', 'AmountPaid', 'FeesReceiptId'],
            raw: true,
        });

        let expandedReceipts = [];

        dbFeesReceipt.forEach((row) => {
            row.FeesData = JSON.parse(row.FeesData);

            const matchingFees = req?.body?.FeesType ? row.FeesData.filter((fee) => fee.FeesType == req.body.FeesType) : row.FeesData;

            matchingFees.forEach((feeItem) => {
                expandedReceipts.push({
                    ...row,
                    FeesType: feeItem.FeesType,
                    FeesName: feeItem.FeesTitle ? feeItem.FeesTitle : feeItem.FeesTitle,
                    OnlineFeesName: feeItem?.Fee?.Title,
                    AmountPaid: feeItem.AmountPaid,
                });
            });
        });
        dbFeesReceipt = expandedReceipts;

        // Combine data for response
        let responseData = [];

        dbFeesReceipt.forEach((receipt) => {
            const matchingPayments = dbFeesPaymentMethod.filter((p) => p.FeesReceiptId === receipt.Id);

            matchingPayments.forEach((payment) => {
                responseData.push({
                    ReceiptNumber: receipt.ReceiptNumber,
                    ReceiptDate: receipt.ReceiptDate,
                    InstituteName: receipt.InstituteName,
                    StudentName: receipt.StudentName,
                    FeesType: enums.FeesType.get(receipt.FeesType) || 'General',
                    FeesCategory: receipt.FeesCategory,
                    FeesName: receipt.FeesName ? receipt.FeesName : receipt.FeesName2,
                    Amount: receipt.AmountPaid,
                    PaymentMode: enums.FeesPaymentMethod.get(payment.PaymentMethod)?.toString(),
                    TxnID: payment.TransactionNo,
                    TxnDate: payment.TransactionDate,
                });
            });
        });

        // Audit log
        auditLog.addAuditLogs(
            AuditModules.ConsolidateReport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
