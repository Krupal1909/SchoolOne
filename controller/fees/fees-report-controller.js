const HttpStatusCode = require('http-status-codes');
const handlebars = require('handlebars');
const fs = require('fs');
const puppeteer = require('puppeteer');
const Sequelize = require('sequelize');
var _ = require('lodash');
const excelJS = require('exceljs');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const config = require('../../config.json');
const validator = require('../../utilities/validate-data');
const AuditModules = require('../../constants/AuditModules.js');

const feesStudentWiseModel = {
    StartDate: 'required',
    EndDate: 'required',
    LocationId: 'required',
    BoardIds: 'required',
    ClassIds: 'required',
    DateTypeFilter: 'required',
    // Status: 'required'
};

const feesClassWiseModel = {
    StartDate: 'required',
    EndDate: 'required',
    LocationId: 'required',
    BoardIds: 'required',
    ClassIds: 'required',
    DateTypeFilter: 'required',
    // Status: 'required'
};
const attendanceReportModel = {
    DueStartDate: 'required',
    DueEndDate: 'required',
    Status: 'required',
    LocationIds: 'required',
    BoardIds: 'required',
    ClassIds: 'required',
};
const BranchCronConfigModel = {
    Duration: 'required',
    ReportStatus: 'required',
    LocationIds: 'required',
    BoardIds: 'required',
    ClassIds: 'required',
    DocumentType: 'required',
};

// Get data for fee report
exports.GetDataForFeeReport = async (body) => {
    let result = [];
    var classFilter = {};
    var locationFilter = {};
    var boardFilter = {};
    if (body?.ClassIds?.length > 0) {
        classFilter.ClassId = { $in: body?.ClassIds };
    }
    if (body?.LocationIds?.length > 0) {
        locationFilter.LocationId = { $in: body?.LocationIds };
    }
    if (body?.BoardIds?.length > 0) {
        boardFilter.BoardId = { $in: body?.BoardIds };
    }
    if (body.Status == enums.FeesPaymentStatus.Pending.value) {
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(body.BranchId),
            Status: body.Status,
            $and: [{ DueDate: { $gte: body.DueStartDate } }, { DueDate: { $lte: body.DueEndDate } }],
        };
        let feesMatchCond = {
            AcademicYearId: Number(body.AcademicYearId),
            BranchId: Number(body.BranchId),
            IsDeleted: false,
        };
        // get fees payments
        let dbFeesPayments = await db.FeesStudentMapping.findAll({
            attributes: [
                'StudentAcademicYearMappingId',
                [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPending'],
                [Sequelize.col('FeesIdData.Title'), 'FeesTitle'],
            ],
            where: matchCond,
            include: [
                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                    required: true,
                    where: {
                        ...feesMatchCond,
                        ...locationFilter,
                        ...boardFilter,
                    },
                    includes: [
                        {
                            model: db.FeesClassMapping,
                            attributes: [],
                            required: true,
                            where: {
                                ...classFilter,
                            },
                        },
                    ],
                },
            ],
            group: ['StudentAcademicYearMappingId', 'FeesIdData.Title'],
            raw: true,
        });

        let dbFeesPaymentsWithoutFees = await db.FeesStudentMapping.findAll({
            attributes: ['StudentAcademicYearMappingId', 'Title', [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPending']],
            where: {
                FeesId: null,
                ...matchCond,
            },
            group: ['StudentAcademicYearMappingId', 'Title'],
            raw: true,
        });

        const combinedFeesPayments = [
            ...dbFeesPayments.map((fee) => ({
                StudentAcademicYearMappingId: fee.StudentAcademicYearMappingId,
                TotalPending: fee.TotalPending,
                FeesTitle: fee.FeesTitle,
            })),
            ...dbFeesPaymentsWithoutFees.map((fee) => ({
                StudentAcademicYearMappingId: fee.StudentAcademicYearMappingId,
                TotalPending: fee.TotalPending,
                FeesTitle: fee?.Title,
            })),
        ];

        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: {
                AcademicYearId: Number(body.AcademicYearId),
                Id: { $in: combinedFeesPayments.map((i) => i.StudentAcademicYearMappingId) },
                IsDeleted: false,
                IsActive: true,
                ...classFilter,
                ...locationFilter,
            },
            attributes: [
                'Id',
                ['Id', 'StudentAcademicYearMappingId'],
                [Sequelize.col('Student.Id'), 'StudentId'],
                [Sequelize.col('Student.FirstName'), 'FirstName'],
                [Sequelize.col('Student.LastName'), 'LastName'],
                [Sequelize.col('Student.FatherName'), 'FatherName'],
                [Sequelize.col('Student.MotherName'), 'MotherName'],
                [Sequelize.col('Student.ParentMobile'), 'ParentMobile'],
                [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Class.Name'), 'ClassName'],
            ],
            include: [
                {
                    model: db.Student,
                    required: true,
                    where: {
                        IsDeleted: false,
                        // IsInActive: false,
                        BranchId: Number(body.BranchId),
                        ...boardFilter,
                    },
                    attributes: [],
                    include: [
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
            raw: true,
        });

        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.StudentAcademicYearMappingId) },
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

        // dbStudentAcademicYearMapping.forEach((row) => {
        //     let studentFees = dbFeesPayments.find((i) => i.StudentAcademicYearMappingId == row.Id);
        //     row.TotalPending = studentFees?.TotalPending || 0;
        //     row.FeesTitle = studentFees?.FeesTitle || studentFees?.Title;

        //     let studentSections = dbStudentAcademicYearSectionMapping.filter(
        //         (i) => i.StudentAcademicYearMappingId == row.StudentAcademicYearMappingId
        //     );
        //     row.SectionNames = studentSections.map((i) => i.SectionName).join(',');
        // });

        const FeesData = [];
        dbStudentAcademicYearMapping.forEach((student) => {
            const feesForStudent = combinedFeesPayments.filter(
                (fee) => fee.StudentAcademicYearMappingId == student.StudentAcademicYearMappingId
            );

            // Add sections
            const studentSections = dbStudentAcademicYearSectionMapping.filter(
                (s) => s.StudentAcademicYearMappingId === student.StudentAcademicYearMappingId
            );
            student.SectionNames = studentSections.map((s) => s.SectionName).join(',');

            if (feesForStudent.length > 0) {
                feesForStudent.forEach((ffs) => {
                    FeesData.push({
                        TotalPending: ffs.TotalPending,
                        FeesTitle: ffs.FeesTitle,
                        ...student,
                    });
                });
            }
        });
        result = FeesData;
    } else if (body.Status == enums.FeesPaymentStatus.Paid.value) {
        let matchCond = {
            // IsDeleted: false,
            BranchId: Number(body.BranchId),
            AcademicYearId: Number(body.AcademicYearId),
            $and: [{ ReceiptDate: { $gte: body.DueStartDate } }, { ReceiptDate: { $lte: body.DueEndDate } }],
        };

        // get fees payments
        let dbFeesReceipt = await db.FeesReceipt.findAll({
            attributes: [
                ['Id', 'ReceiptId'],
                'ReceiptDate',
                'Note',
                'ReceiptNumber',
                'StudentAcademicYearMappingId',
                'IsDeleted',
                'PayableAmount',
                'TotalAmount',
                'LateFeesCharge',
                'DiscountAmount',
                'FeesData',
                [Sequelize.col('StudentAcademicYearMapping.Student.Id'), 'StudentId'],
                [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'FirstName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'LastName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.FatherName'), 'FatherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.MotherName'), 'MotherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.ParentMobile'), 'ParentMobile'],
                [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                [Sequelize.col('CreatedByData.FirstName'), 'ReceiverFirstName'],
                [Sequelize.col('CreatedByData.LastName'), 'ReceiverLastName'],
            ],

            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: {
                        AcademicYearId: Number(body.AcademicYearId),
                        IsDeleted: false,
                        IsActive: true,
                        ...locationFilter,
                        ...classFilter,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            required: true,
                            where: {
                                IsDeleted: false,
                                // IsInActive: false,
                                BranchId: Number(body.BranchId),
                                ...boardFilter,
                            },
                            attributes: [],
                            include: [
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
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
            where: matchCond,
            raw: true,
        });

        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesReceiptId: { $in: dbFeesReceipt.map((i) => i.ReceiptId) },
            },
            attributes: {
                exclude: ['FeesStudentMappingId'],
            },
            raw: true,
        });

        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbFeesReceipt.map((i) => i.StudentAcademicYearMappingId) },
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

        dbFeesReceipt.forEach((row) => {
            let studentSections = dbStudentAcademicYearSectionMapping.filter(
                (i) => i.StudentAcademicYearMappingId == row.StudentAcademicYearMappingId
            );
            row.SectionNames = studentSections.map((i) => i.SectionName).join(',');
            row.FeesData = JSON.parse(row.FeesData);
            // row.FeesTitle = row.FeesData?.[0]?.FeesTitle || row.FeesData?.[0]?.Title || row.FeesData?.[0]?.Fee?.Title;
            row.FeesTitle = row.FeesData
                ?.map(f => f.FeesTitle || f.Title || f.Fee?.Title)
                .filter(Boolean)
                .join(', ') || null;
        });

        let responseData = [];
        dbFeesPaymentMethod.forEach((row) => {
            let receiptData = dbFeesReceipt.find((i) => i.ReceiptId == row.FeesReceiptId);
            responseData.push({ ...row, ...receiptData });
        });
        result = responseData;
    }

    let dbInstitute = await db.Institute.findOne({
        where: {
            Id: Number(body.InstituteId),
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
    });

    let dbAcademicYear = await db.AcademicYear.findOne({
        where: {
            Id: Number(body.AcademicYearId),
        },
        raw: true,
    });

    return { dbFeesPayments: result, dbAcademicYear: dbAcademicYear, dbInstitute: dbInstitute };
};

// download fees payment report
exports.DownloadFeesPaymentReportPDF = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, attendanceReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let data = {
            DueStartDate: req.body.DueStartDate,
            DueEndDate: req.body.DueEndDate,
            Status: req.body.Status,
            AcademicYearId: req.token.AcademicYearId,
            BranchId: Number(req.token.BranchId),
            InstituteId: Number(req.token.InstituteId),
            LocationIds: req.body.LocationIds,
            ClassIds: req.body.ClassIds,
            BoardIds: req.body.BoardIds,
        };

        const { dbFeesPayments, dbAcademicYear, dbInstitute } = await exports.GetDataForFeeReport(data);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let pdfBuffer = await exports.GenerateFeesPaymentReportPDF(dbFeesPayments, dbAcademicYear, dbInstitute, data);

        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        res.end(pdfBuffer);
    } catch (error) {
        common.throwException(error, res);
    }
};

// generate pdf for fees payment report
exports.GenerateFeesPaymentReportPDF = async function (dbFeesPayments, dbAcademicYear, dbInstitute, body) {
    var html = await common.readFileAsync(__dirname + '/fees-report.html', 'utf8');
    var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

    const browser = await puppeteer.launch({
        headless: 'new',
        executablePath: '/snap/bin/chromium',
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        // defaultViewport: { width: 1920, height: 1080 }
    });

    // Flag for paid status
    let IsStatusPaid = body.Status == enums.FeesPaymentStatus.Paid.value ? true : false;

    let dataToReplace = {};
    dataToReplace.InstituteName = dbInstitute.Name;
    dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
    dataToReplace.InstituteEmail = dbInstitute.InstituteEmail ?? 'N/A';
    dataToReplace.InstituteMobile = dbInstitute.InstituteContactNumber ?? 'N/A';
    dataToReplace.InstituteWebsite = dbInstitute.InstituteWebsite ?? 'N/A';
    dataToReplace.PspCode = dbInstitute.PspCode ?? 'N/A';
    dataToReplace.UdiseCode = dbInstitute.UdiseCode ?? 'N/A';
    dataToReplace.InstituteAddress = dbInstitute.InstituteAddress ? dbInstitute.InstituteAddress : 'N/A';
    dataToReplace.AcademicYearTitle = dbAcademicYear ? dbAcademicYear.Title : '-';
    dataToReplace.ClientLogo = config.clientLogo;
    dataToReplace.ProductLogo = config.productLogo;
    dataToReplace.StartDate = body.DueStartDate;
    dataToReplace.EndDate = body.DueEndDate;
    dataToReplace.FooterNote = '';
    dataToReplace.FeesReportTable = '';

    // Table header
    if (IsStatusPaid) {
        dataToReplace.FooterNote = `<p><strong>Note: </strong><span style="color: red;">*</span> Indicates Fees Receipt is cancelled. </p>`;
        dataToReplace.FeesReportTable += `
                <thead>
                    <tr>
                        <th class="text-center paid">Sr No.</th>
                        <th class="text-center paid">Receipt No.</th>
                        <th class="text-center paid">Receipt Date</th>
                        <th class="text-center paid">Student Name</th>
                        <th class="text-center paid">Father Name</th>
                        <th class="text-center paid">Class</th>
                        <th class="text-center paid">Section</th>
                        <th class="text-center paid">Total Fees(₹)</th>
                        <th class="text-center paid">Payable Fees(₹)</th>
                        <th class="text-center paid">Late Fees Charge(₹)</th>
                        <th class="text-center paid">Amount Paid(₹)</th>
                        <th class="text-center paid">Mode</th>
                        <th class="text-center paid">Received User</th>
                        <th class="text-center paid">Note</th>
                        <th class="text-center paid">Fees Title</th>
                        <th class="text-center paid">Discount Amount</th>
                    </tr>
                </thead>`;
    } else {
        dataToReplace.FeesReportTable += `
                <thead>
                    <tr>
                        <th class="text-center">Sr No.</th>
                        <th class="text-center">Student Name</th>
                        <th class="text-center">Father Name</th>
                        <th class="text-center">Class</th>
                        <th class="text-center">Section</th>
                        <th class="text-center">Pending Amount(₹)</th>
                        <th class="text-center">Fees Title</th>
                    </tr>
                </thead>`;
    }

    dataToReplace.FeesReportTable += `<tbody>`;
    dbFeesPayments.forEach((row, index) => {
        let StudentName = '';
        if (row?.FirstName) StudentName += `${row.FirstName} `;
        if (row?.LastName) StudentName += `${row.LastName}`;

        let ReceivedUserName = '';
        if (row?.ReceiverFirstName) ReceivedUserName += `${row.ReceiverFirstName} `;
        if (row?.ReceiverLastName) ReceivedUserName += `${row.ReceiverLastName}`;

        if (IsStatusPaid) {
            dataToReplace.FeesReportTable += `
                    <tr>
                        <td class="text-center paid">${index + 1}</td>
                        <td class="text-center paid">${row.ReceiptNumber ? row.ReceiptNumber + `<span style="${row.IsDeleted == true ? 'color: red' : 'display: none'}">*</span>` : '-'}</td>
                        <td class="text-center paid">${row.ReceiptDate}</td>
                        <td class="text-center paid">${StudentName}</td>
                        <td class="text-center paid">${row?.FatherName}</td>
                        <td class="text-center paid">${row?.ClassName}</td>
                        <td class="text-center paid">${row?.SectionNames}</td>
                        <td class="text-right paid">${common.currencyFormat(row?.TotalAmount)}</td>
                        <td class="text-right paid">${common.currencyFormat(row?.PayableAmount)}</td>
                        <td class="text-right paid">${common.currencyFormat(row?.LateFeesCharge)}</td>
                        <td class="text-right paid">${common.currencyFormat(row?.AmountPaid)}</td>
                        <td class="text-center paid">${enums.FeesPaymentMethod.get(row?.PaymentMethod)?.toString() ? enums.FeesPaymentMethod.get(row?.PaymentMethod)?.toString() : ''}</td>
                        <td class="text-center paid">${ReceivedUserName}</td>
                        <td class="text-center paid">${row.Note ?? ''}</td>  
                        <td class="text-center paid">${row.FeesTitle ?? ''}</td>  
                        <td class="text-center paid">${common.currencyFormat(row.DiscountAmount)}</td>  
                    </tr>
                    `;
        } else {
            dataToReplace.FeesReportTable += `
                    <tr>
                        <td class="text-center">${index + 1}</td>
                        <td>${StudentName}</td>
                        <td class="text-center">${row?.FatherName}</td>
                        <td class="text-center">${row?.ClassName}</td>
                        <td class="text-center">${row?.SectionNames}</td>
                        <td class="text-right">${common.currencyFormat(row.TotalPending)}</td>
                        <td class="text-center">${row.FeesTitle ?? ''}</td>
                    </tr>
                    `;
        }
    });

    if (IsStatusPaid) {
        dataToReplace.FeesReportTable += `
                    <tr style="border-radius:3px;" scope="col">
                    <td class="border-0 text-right pr-3 paid" colspan="7"><b>Total Amount</b> </td>
                    <td class="border-0 text-right pl-3 paid">
                        <b>${common.currencyFormat(
            _.sumBy(
                dbFeesPayments.filter((i) => i.IsDeleted == false),
                'TotalAmount'
            )
        )}</b>
                    </td>
                    <td class="border-0 text-right pl-3 paid">
                        <b>${common.currencyFormat(
            _.sumBy(
                dbFeesPayments.filter((i) => i.IsDeleted == false),
                'PayableAmount'
            )
        )}</b>
                    </td>
                    <td class="border-0 text-right pl-3 paid">
                    <b>${common.currencyFormat(
            _.sumBy(
                dbFeesPayments.filter((i) => i.IsDeleted == false),
                'LateFeesCharge'
            )
        )}</b>
                    </td>
                    <td class="border-0 text-right pl-3 paid">
                    <b>${common.currencyFormat(
            _.sumBy(
                dbFeesPayments.filter((i) => i.IsDeleted == false),
                'AmountPaid'
            )
        )}</b>
                    </td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td class="border-0 text-right pl-3 paid">
                    <b>${common.currencyFormat(
            _.sumBy(
                dbFeesPayments.filter((i) => i.IsDeleted == false),
                'DiscountAmount'
            )
        )}</b>
                    </td>
                `;
    } else {
        dataToReplace.FeesReportTable += `
                    <tr style="border-radius:3px;" scope="col">
                    <td class="border-0 text-right pr-3" colspan="5"><b>Total Amount</b> </td>
                    <td class="border-0 text-right pl-3">
                        <b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalPending'))}</b>
                    </td>
                `;
    }

    dataToReplace.FeesReportTable += `</tbody>`;

    var htmlToSend = template(dataToReplace);
    // we are using headless mode
    const page = await browser.newPage();
    // We set the page content as the generated html by handlebars
    await page.setContent(htmlToSend, { waitUntil: 'load' });
    const pdfBuffer = await page.pdf({ printBackground: true, format: 'A4', preferCSSPageSize: true, landscape: true });
    await page.close();
    await browser.close();

    return pdfBuffer;
};

exports.DownloadFeesPaymentReportExcel = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, attendanceReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let data = {
            DueStartDate: req.body.DueStartDate,
            DueEndDate: req.body.DueEndDate,
            Status: req.body.Status,
            AcademicYearId: req.token.AcademicYearId,
            BranchId: Number(req.token.BranchId),
            InstituteId: Number(req.token.InstituteId),
            LocationIds: req.body.LocationIds,
            ClassIds: req.body.ClassIds,
            BoardIds: req.body.BoardIds,
        };
        const { dbFeesPayments, dbAcademicYear, dbInstitute } = await exports.GetDataForFeeReport(data);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let workbook = await exports.GenerateFeesPaymentReportExcel(dbFeesPayments, dbAcademicYear, dbInstitute, data);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'FeeReport.xlsx');
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// generate excel for fees payment report
exports.GenerateFeesPaymentReportExcel = async function (dbFeesPayments, dbAcademicYear, dbInstitute, body) {
    // Flag for paid status
    let IsStatusPaid = body.Status == enums.FeesPaymentStatus.Paid.value ? true : false;

    // generate excel
    const workbook = new excelJS.Workbook(); // Create a new workbook
    const worksheet = workbook.addWorksheet('Fee Report'); // New Worksheet

    // Column for data in excel. key must match data key
    let columns = [];

    // Table header
    if (IsStatusPaid) {
        columns = [
            { header: 'Sr No', key: 'SrNo' },
            { header: 'Receipt No.', key: 'ReceiptNumber' },
            { header: 'Receipt Date', key: 'ReceiptDate' },
            { header: 'Is Cancelled', key: 'IsCancelled' },
            { header: 'Student Name', key: 'StudentName' },
            { header: 'Father Name', key: 'FatherName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Section', key: 'SectionNames' },
            { header: 'Total Fees(₹)', key: 'TotalAmount' },
            { header: 'Payable Fees(₹)', key: 'PayableAmount' },
            { header: 'Late Fees Charge(₹)', key: 'LateFeesCharge' },
            { header: 'Amount Paid(₹)', key: 'AmountPaid' },
            { header: 'Mode', key: 'PaymentMethod' },
            { header: 'Received User', key: 'ReceivedUserName' },
            { header: 'Note', key: 'Note' },
            { header: 'Fees Title', key: 'FeesTitle' },
            { header: 'DiscountAmount', key: 'DiscountAmount' },
        ];
    } else {
        columns = [
            { header: 'Sr No', key: 'SrNo' },
            { header: 'Student Name', key: 'StudentName' },
            { header: 'Father Name', key: 'FatherName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Section', key: 'SectionNames' },
            { header: 'Pending Amount(₹)', key: 'TotalPending' },
            { header: 'Fees Title', key: 'FeesTitle' },
        ];
    }

    // adding institute name
    worksheet.addRow([dbInstitute.Name]);

    // merge by start row, start column, end row, end column
    worksheet.mergeCells(1, 1, 1, columns.length);
    let titleRow = worksheet.getRow(1);
    titleRow.font = { bold: true };
    titleRow.alignment = { vertical: 'middle', horizontal: 'center' };

    // adding session title and dates
    worksheet.addRow(['Session', dbAcademicYear ? dbAcademicYear.Title : '-']);
    worksheet.addRow(['From Date', body.DueStartDate ? body.DueStartDate : '-']);
    worksheet.addRow(['To Date', body.DueEndDate ? body.DueEndDate : '-']);
    // worksheet.addRow(['Location', body?.LocationNames ? body?.LocationNames : '-']);
    // worksheet.addRow(['Board', body?.BoardNames ? body?.BoardNames : '-']);
    // worksheet.addRow(['Class', body?.ClassNames ? body?.ClassNames : '-']);

    ['A2', 'A3', 'A4'].map((key) => {
        worksheet.getCell(key).font = { bold: true };
    });

    // Table Head Row
    let tableHeadRow = worksheet.getRow(6);
    tableHeadRow.values = columns.map((i) => i.header);
    tableHeadRow.font = { bold: true };

    // Adding keys in excel
    worksheet.columns = columns.map((i) => {
        return { key: i.key };
    });

    // force the columns to be at least 15.
    worksheet.columns.forEach((column) => {
        column.width = 15;
    });

    // Dump all the data into Excel
    await dbFeesPayments.forEach((data, index) => {
        let StudentName = '';
        if (data?.FirstName) StudentName += `${data.FirstName} `;
        if (data?.LastName) StudentName += `${data.LastName}`;

        let ReceivedUserName = '';
        if (data?.ReceiverFirstName) ReceivedUserName += `${data.ReceiverFirstName} `;
        if (data?.ReceiverLastName) ReceivedUserName += `${data.ReceiverLastName}`;

        if (IsStatusPaid) {
            worksheet.addRow({
                SrNo: index + 1,
                ReceiptNumber: data?.ReceiptNumber ?? '-',
                ReceiptDate: data?.ReceiptDate,
                IsCancelled: data?.IsDeleted == true ? 'Yes' : 'No',
                StudentName: StudentName,
                FatherName: data.FatherName,
                ClassName: data.ClassName,
                SectionNames: data.SectionNames,
                TotalAmount: common.currencyFormat(data?.TotalAmount),
                PayableAmount: common.currencyFormat(data?.PayableAmount),
                LateFeesCharge: common.currencyFormat(data?.LateFeesCharge),
                // AmountPaid: common.currencyFormat(data?.PayableAmount + data?.LateFeesCharge),
                AmountPaid: common.currencyFormat(data?.AmountPaid),
                PaymentMethod: enums.FeesPaymentMethod.get(data?.PaymentMethod)?.toString(),
                ReceivedUserName: ReceivedUserName,
                Note: data?.Note ?? '-',
                FeesTitle: data.FeesTitle,
                DiscountAmount: common.currencyFormat(data?.DiscountAmount),
            });
        } else {
            worksheet.addRow({
                SrNo: index + 1,
                StudentName: StudentName,
                FatherName: data.FatherName,
                ClassName: data.ClassName,
                SectionNames: data.SectionNames,
                TotalPending: common.currencyFormat(data?.TotalPending),
                FeesTitle: data.FeesTitle,
            });
        }
    });

    if (IsStatusPaid) {
        worksheet.addRow({
            SrNo: null,
            ReceiptNumber: null,
            ReceiptDate: null,
            IsCancelled: null,
            StudentName: null,
            FatherName: null,
            ClassName: null,
            SectionNames: 'Total',
            TotalAmount: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'TotalAmount'
                )
            ),
            PayableAmount: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'PayableAmount'
                )
            ),
            LateFeesCharge: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'LateFeesCharge'
                )
            ),
            // AmountPaid: common.currencyFormat(
            //     _.sumBy(
            //         dbFeesPayments.filter((i) => i.IsDeleted == false),
            //         'PayableAmount'
            //     ) +
            //         _.sumBy(
            //             dbFeesPayments.filter((i) => i.IsDeleted == false),
            //             'LateFeesCharge'
            //         )
            // ),
            AmountPaid: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'AmountPaid'
                )
            ),
            PaymentMethod: null,
            ReceivedUserName: null,
            Note: null,
            FeesTitle: null,
            DiscountAmount: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'DiscountAmount'
                )
            ),
        });
    } else {
        worksheet.addRow({
            SrNo: null,
            StudentName: null,
            FatherName: null,
            ClassName: null,
            SectionNames: 'Total',
            TotalPending: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalPending')),
            FeesTitle: null,
        });
    }

    return workbook;
};

const DateTypeFilter = async (req, StartDateName, EndDateName) => {
    let DateFilter = [];
    // set date filters
    if (req.body.DateTypeFilter == con.DATE_FILTER_TYPE_DATE) {
        DateFilter.push({ [StartDateName]: { $gte: req.body.StartDate } });
        DateFilter.push({ [EndDateName]: { $lte: req.body.EndDate } });
    } else if (req.body.DateTypeFilter == con.DATE_FILTER_TYPE_PERIOD) {
        if (req.body.DatePeriod == con.DATE_PERIOD_TODAY) {
            let StartDate = await common.getDate();

            DateFilter.push({ [StartDateName]: StartDate });
        } else if (req.body.DatePeriod == con.DATE_PERIOD_LAST_WEEK) {
            let weekStartDate = await common.addDaysSetHours(-7);
            let weekEndDate = await common.addDaysSetHours(-1);

            DateFilter.push({ [StartDateName]: { $gte: weekStartDate } });
            DateFilter.push({ [EndDateName]: { $lte: weekEndDate } });
        } else if (req.body.DatePeriod == con.DATE_PERIOD_LAST_15_DAYS) {
            let weekStartDate = await common.addDaysSetHours(-15);
            let weekEndDate = await common.addDaysSetHours(-1);

            DateFilter.push({ [StartDateName]: { $gte: weekStartDate } });
            DateFilter.push({ [EndDateName]: { $lte: weekEndDate } });
        } else if (req.body.DatePeriod == con.DATE_PERIOD_LAST_MONTH) {
            let weekStartDate = await common.addDaysSetHours(-30);
            let weekEndDate = await common.addDaysSetHours(-1);

            DateFilter.push({ [StartDateName]: { $gte: weekStartDate } });
            DateFilter.push({ [EndDateName]: { $lte: weekEndDate } });
        }
    }
    return DateFilter;
};

// Get data for fee report
const GetFeesReportDataStudentWise = async (req) => {
    let StudentCond = {
        IsDeleted: false,
        // IsInActive: false,
        IsStudentLeft: false,
        BoardId: { $in: req.body.BoardIds },
    };

    let StudentAcademicCond = {
        AcademicYearId: req?.body?.AcademicYearId ? req.body.AcademicYearId :Number(req.token.AcademicYearId),
        LocationId: req.body.LocationId,
        ClassId: { $in: req.body.ClassIds },
        IsDeleted: false,
        IsActive: true,
    };

    // get find all students
    let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
        where: {
            ...StudentAcademicCond,
        },
        attributes: [
            'Id',
            'AcademicYearId',
            'StudentId',
            'ClassId',
            'LocationId',
            [Sequelize.col('Student.UserProfile.FirstName'), 'FirstName'],
            [Sequelize.col('Student.UserProfile.LastName'), 'LastName'],
            [Sequelize.col('Student.UserProfile.MiddleName'), 'MiddleName'],
            [Sequelize.col('Student.FatherName'), 'FatherName'],
            [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
            [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
            [Sequelize.col('Student.UserProfile.AddressLine1'), 'AddressLine1'],
            [Sequelize.col('Location.Name'), 'LocationName'],
            [Sequelize.col('Student.Board.Name'), 'BoardName'],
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
        order: [
            [{ model: db.Class }, 'Name', 'ASC'],
            [{ model: db.Student }, 'FirstName', 'ASC'],
        ],
    });

    dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

    // find all sections for student
    let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
        where: {
            StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.Id) },
        },
        attributes: ['Id', 'StudentAcademicYearMappingId', 'SectionId', [Sequelize.col('Section.Name'), 'SectionName']],
        include: [
            {
                model: db.Section,
                attributes: [],
            },
        ],
    });

    dbStudentAcademicYearSectionMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearSectionMapping));

    // Due Date Condition
    let DateFilter = await DateTypeFilter(req, 'DueDate', 'DueDate');
    let DateMatchCond = [];
    if (DateFilter?.length > 0) {
        DateMatchCond = DateFilter;
    }
    // if (req.body.StartDate) DateMatchCond.push({ CreatedOn: { $gte: req.body.StartDate } });
    // if (req.body.EndDate) DateMatchCond.push({ CreatedOn: { $lte: req.body.EndDate } });

    // fees condition
    let matchCond = [
        { BoardId: { $in: req.body.BoardIds } },
        { LocationId: req.body.LocationId },
        { BranchId: Number(req.token.BranchId) },
    ];

    let dbFeesPayments = await db.FeesStudentMapping.findAll({
        where: {
            IsDeleted: false,
            StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.Id) },
            $and: DateMatchCond,
        },
        attributes: [
            'StudentAcademicYearMappingId',
            [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayableAmount'],
            [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
            [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscountAmount'],
            [Sequelize.fn('SUM', Sequelize.col('LateFeesCharge')), 'TotalLateFeesCharge'],
        ],
        include: [
            {
                model: db.Fees,
                attributes: [],
                required: false,
                where: {
                    IsDeleted: false,
                    $and: matchCond,
                },
            },
        ],
        group: ['StudentAcademicYearMappingId'],
        raw: true,
    });

    dbStudentAcademicYearMapping.forEach((row) => {
        // adding section name in student
        let Sections = dbStudentAcademicYearSectionMapping
            .filter((i) => i.StudentAcademicYearMappingId == row.Id)
            ?.map((i) => i.SectionName);
        row.SectionNames = Sections?.join(',');

        // finding fees and adding in student
        let studentFees = dbFeesPayments.find((i) => i.StudentAcademicYearMappingId == row.Id);
        row.TotalPayableAmount = studentFees?.TotalPayableAmount || 0;
        row.TotalAmountPaid = studentFees?.TotalAmountPaid || 0;
        row.TotalDiscountAmount = studentFees?.TotalDiscountAmount || 0;
        row.TotalAmountPending = row.TotalPayableAmount - row.TotalAmountPaid - row.TotalDiscountAmount;
        row.TotalLateFeesCharge = studentFees?.TotalLateFeesCharge || 0;
    });

    return dbStudentAcademicYearMapping;
};

// download fees payment report
exports.DownloadFeesReportStudentWisePDF = async function (req, res) {
    let page, browser;
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesStudentWiseModel);
        if (!isValidate)
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const dbFeesPayments = await GetFeesReportDataStudentWise(req);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let dbBoard = await db.Board.findAll({
            where: {
                Id: { $in: req.body.BoardIds },
            },
            raw: true,
            order: ['Name'],
        });

        let dbClass = await db.Class.findAll({
            where: {
                Id: { $in: req.body.ClassIds },
            },
            raw: true,
            order: ['Name'],
        });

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
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.token.AcademicYearId),
            },
        });
        var html = await common.readFileAsync(__dirname + '/student-wise-fee-report.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            headless: 'new',
            executablePath: '/snap/bin/chromium',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            // defaultViewport: { width: 1920, height: 1080 }
        });

        let dataToReplace = {};

        dataToReplace.InstituteName = dbInstitute.Name;
        dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
        dataToReplace.InstituteEmail = dbInstitute.dataValues.InstituteEmail ?? 'N/A';
        dataToReplace.InstituteMobile = dbInstitute.dataValues.InstituteContactNumber ?? 'N/A';
        dataToReplace.InstituteWebsite = dbInstitute.dataValues.InstituteWebsite ?? 'N/A';
        dataToReplace.PspCode = dbInstitute.dataValues.PspCode ?? 'N/A';
        dataToReplace.UdiseCode = dbInstitute.dataValues.UdiseCode ?? 'N/A';
        dataToReplace.InstituteAddress = dbInstitute.dataValues.InstituteAddress ? dbInstitute.dataValues.InstituteAddress : 'N/A';
        dataToReplace.ClassName = dbClass.map((i) => i.Name);
        dataToReplace.BoardName = dbBoard.map((i) => i.Name);
        dataToReplace.SectionNames = 'All';
        dataToReplace.AcademicYearTitle = dbAcademicYear ? dbAcademicYear.Title : '-';

        dataToReplace.FeesReportTable = '';
        dbFeesPayments.forEach((item, index) => {
            let StudentName = '';
            if (item.FirstName) StudentName = `${item.FirstName} `;
            if (item.MiddleName) StudentName += `${item.MiddleName ?? ''} `;
            if (item.LastName) StudentName += `${item.LastName}`;

            dataToReplace.FeesReportTable += `
            <tr>
                <td>${index + 1}</td>
                <td class="text-center">${item.SchoolSrNo}</td>
                <td style="max-width: 120px">${StudentName}</td>
                <td style="max-width: 110px">${item.FatherName}</td>
                <td class="text-center">${item.BoardName}</td>
                <td class="text-center">${item.ClassName}</td>
                <td class="text-center">${item.SectionNames}</td>
                <td class="text-right">${common.currencyFormat(item.TotalPayableAmount)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalLateFeesCharge)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalAmountPaid)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalDiscountAmount)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalAmountPending)} </td>
                <td class="text-center">${item.ContactNumber || '-'}</td>
                <td style="max-width: 180px">${item.AddressLine1 || '-'}</td>
            </tr>
            `;
        });

        // table summary
        dataToReplace.FeesReportTable += `
        <tr>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td><b>Total(₹)</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalPayableAmount'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalLateFeesCharge'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPaid'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPending'))}</b></td>
            <td></td>
            <td></td>
        </tr>`;

        var htmlToSend = template(dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend, { waitUntil: 'load' });
        const pdfBuffer = await page.pdf({ printBackground: true, preferCSSPageSize: true, landscape: true });
        await page.close();
        await browser.close();
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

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

// download fees payment report
exports.DownloadFeesReportStudentWiseExcel = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesStudentWiseModel);
        if (!isValidate)
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const dbFeesPayments = await GetFeesReportDataStudentWise(req);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let dbBoard = await db.Board.findAll({
            where: {
                Id: { $in: req.body.BoardIds },
            },
            raw: true,
            order: ['Name'],
        });

        let dbClass = await db.Class.findAll({
            where: {
                Id: { $in: req.body.ClassIds },
            },
            raw: true,
            order: ['Name'],
        });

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
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.token.AcademicYearId),
            },
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Fees Report'); // New Worksheet

        // Column for data in excel. key must match data key
        let columns = [
            { header: 'SNo', key: 'SNo' },
            { header: 'SchoolSrNo', key: 'SchoolSrNo' },
            { header: 'Student Name', key: 'StudentName' },
            { header: 'Father Name', key: 'FatherName' },
            { header: 'Board', key: 'BoardName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Section', key: 'SectionNames' },
            { header: 'Total Payable Amount', key: 'TotalPayableAmount' },
            { header: 'Late Fees Charge', key: 'TotalLateFeesCharge' },
            { header: 'TotalAmountPaid', key: 'TotalAmountPaid' },
            { header: 'Total Discount Amount', key: 'TotalDiscountAmount' },
            { header: 'Total Amount Pending', key: 'TotalAmountPending' },
            { header: 'Contact Number', key: 'ContactNumber' },
            { header: 'Address', key: 'AddressLine1' },
        ];

        // adding institute name
        worksheet.addRow([dbInstitute.Name]);

        // merge by start row, start column, end row, end column
        worksheet.mergeCells(1, 1, 1, columns.length);

        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

        // adding class, section and session title
        worksheet.addRow(['Board', dbBoard.map((i) => i.Name)?.join(',')]);
        worksheet.addRow(['Class', dbClass.map((i) => i.Name)?.join(',')]);
        worksheet.addRow(['Section', 'All']);
        worksheet.addRow(['Session', dbAcademicYear ? dbAcademicYear.Title : '-']);

        worksheet.getCell('A2').font = { bold: true };
        worksheet.getCell('A3').font = { bold: true };
        worksheet.getCell('A4').font = { bold: true };

        worksheet.getRow(6).values = columns.map((i) => i.header);

        worksheet.columns = columns.map((i) => {
            return { key: i.key };
        });
        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        // worksheet.columns.forEach((column) => {
        //     column.width = column.header.length < 12 ? 12 : column.header.length;
        // });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(6).font = { bold: true };

        // Dump all the data into Excel
        await dbFeesPayments.forEach(async (data, index) => {
            let StudentName = data.FirstName + ' ' + (data.MiddleName ?? '') + ' ' + data.LastName;
            worksheet.addRow({
                SNo: index + 1,
                SchoolSrNo: data?.SchoolSrNo,
                StudentName: StudentName,
                FatherName: data?.FatherName,
                BoardName: data?.BoardName,
                ClassName: data?.ClassName,
                SectionNames: data?.SectionNames,
                TotalPayableAmount: common.currencyFormat(data?.TotalPayableAmount),
                TotalLateFeesCharge: common.currencyFormat(data?.TotalLateFeesCharge),
                TotalAmountPaid: common.currencyFormat(data?.TotalAmountPaid),
                TotalDiscountAmount: common.currencyFormat(data?.TotalDiscountAmount),
                TotalAmountPending: common.currencyFormat(data?.TotalAmountPending),
                ContactNumber: data?.ContactNumber,
                AddressLine1: data?.AddressLine1,
            });
        });

        // adding table summary
        worksheet.addRow({
            SNo: null,
            SchoolSrNo: null,
            StudentName: null,
            FatherName: null,
            SectionNames: 'Total(₹)',
            TotalPayableAmount: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalPayableAmount')),
            TotalLateFeesCharge: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalLateFeesCharge')),
            TotalAmountPaid: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPaid')),
            TotalDiscountAmount: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount')),
            TotalAmountPending: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPending')),
            ContactNumber: null,
            AddressLine1: null,
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get data for fee report
const GetFeesReportDataClassWise = async (req) => {
    let dbClass = await db.Class.findAll({
        attributes: ['Id', 'Name', 'BranchId'],
        where: {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            Id: { $in: req.body.ClassIds },
        },
        include: [
            {
                model: db.FeesClassMapping,
                // attributes: ['Id', 'FeesId', 'ClassId'],
                required: true,
                attributes: [],
                include: [
                    {
                        model: db.Fees,
                        required: true,
                        attributes: [],
                        where: {
                            IsDeleted: false,
                            BranchId: Number(req.token.BranchId),
                        },
                    },
                ],
            },
        ],
        order: ['Name'],
    });
    dbClass = JSON.parse(JSON.stringify(dbClass));

    let StudentCond = {
        IsDeleted: false,
        // IsInActive: false,
        IsStudentLeft: false,
        BoardId: { $in: req.body.BoardIds },
    };

    let StudentAcademicCond = {
        AcademicYearId: req?.body?.AcademicYearId ? req.body.AcademicYearId : Number(req.token.AcademicYearId),
        LocationId: req.body.LocationId,
        ClassId: { $in: dbClass.map((i) => i.Id) },
        IsDeleted: false,
        IsActive: true,
    };

    // get find all students
    let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
        where: {
            ...StudentAcademicCond,
        },
        attributes: ['Id', 'AcademicYearId', 'StudentId', 'ClassId', 'LocationId', [Sequelize.col('Student.BoardId'), 'BoardId']],
        include: [
            {
                model: db.Student,
                required: true,
                where: StudentCond,
                attributes: [],
            },
        ],
    });
    dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

    // Due Date Condition
    let DateFilter = await DateTypeFilter(req, 'DueDate', 'DueDate');
    let DateMatchCond = [];
    if (DateFilter?.length > 0) {
        DateMatchCond = DateFilter;
    }

    // fees condition
    let matchCond = [
        { BoardId: { $in: req.body.BoardIds } },
        { LocationId: req.body.LocationId },
        { BranchId: Number(req.token.BranchId) },
    ];

    let dbFeesPayments = await db.FeesStudentMapping.findAll({
        where: {
            IsDeleted: false,
            StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.Id) },
            $and: DateMatchCond,
        },
        attributes: [
            'StudentAcademicYearMappingId',
            [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayableAmount'],
            [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
            [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscountAmount'],
        ],
        include: [
            {
                model: db.Fees,
                attributes: [],
                where: {
                    IsDeleted: false,
                    $and: matchCond,
                },
            },
        ],
        group: ['StudentAcademicYearMappingId'],
        raw: true,
    });

    let dbBoard = await db.Board.findAll({
        attributes: ['Id', 'Name'],
        where: {
            Id: { $in: req.body.BoardIds },
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        },
        raw: true,
    });

    let NewData = [];
    dbBoard.forEach((board) => {
        dbClass.forEach((classRow) => {
            let obj = {
                BoardName: board.Name,
                BoardId: board.Id,
                ClassName: classRow.Name,
                ClassId: classRow.Id,
            };

            let students = dbStudentAcademicYearMapping.filter((i) => i.ClassId == classRow.Id && i.BoardId == board.Id);
            obj.StudentCount = students?.length;
            obj.TotalFees = 0;
            obj.TotalFeesPaid = 0;
            obj.TotalDiscountAmount = 0;

            if (students?.length > 0) {
                let studentsFee = dbFeesPayments.filter((i) => students.map((s) => s.Id)?.includes(i.StudentAcademicYearMappingId));
                obj.TotalFees = _.sumBy(studentsFee, 'TotalPayableAmount');
                obj.TotalFeesPaid = _.sumBy(studentsFee, 'TotalAmountPaid');
                obj.TotalDiscountAmount = _.sumBy(studentsFee, 'TotalDiscountAmount');
                // _.sumBy(dbFeesPayments, 'TotalPayableAmount')
            }
            obj.TotalFeesPending = obj.TotalFees - obj.TotalFeesPaid - obj.TotalDiscountAmount;

            NewData.push(obj);
        });
    });
    return NewData;
};

// download fees payment report pdf class wise
exports.DownloadFeesReportClassWisePDF = async function (req, res) {
    let page, browser;
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesClassWiseModel);
        if (!isValidate)
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const dbFeesPayments = await GetFeesReportDataClassWise(req);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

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
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.token.AcademicYearId),
            },
        });

        var html = await common.readFileAsync(__dirname + '/class-wise-fee-report.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        let dataToReplace = {};

        dataToReplace.InstituteName = dbInstitute.Name;
        dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
        dataToReplace.InstituteEmail = dbInstitute.dataValues.InstituteEmail ?? 'N/A';
        dataToReplace.InstituteMobile = dbInstitute.dataValues.InstituteContactNumber ?? 'N/A';
        dataToReplace.InstituteWebsite = dbInstitute.dataValues.InstituteWebsite ?? 'N/A';
        dataToReplace.PspCode = dbInstitute.dataValues.PspCode ?? 'N/A';
        dataToReplace.UdiseCode = dbInstitute.dataValues.UdiseCode ?? 'N/A';
        dataToReplace.InstituteAddress = dbInstitute.dataValues.InstituteAddress ? dbInstitute.dataValues.InstituteAddress : 'N/A';
        dataToReplace.BoardNames = _.uniqBy(dbFeesPayments, 'BoardId')
            ?.map((i) => i.BoardName)
            ?.join(',');
        dataToReplace.AcademicYearTitle = dbAcademicYear ? dbAcademicYear.Title : '-';

        dataToReplace.FeesReportTable = '';
        dbFeesPayments.forEach((item, index) => {
            dataToReplace.FeesReportTable += `
            <tr>
                <td class="text-center">${index + 1}</td>
                <td>${item.ClassName} (${item.BoardName})</td>
                <td class="text-center">${item.StudentCount}</td>
                <td class="text-right">${common.currencyFormat(item.TotalFees)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalFeesPaid)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalDiscountAmount)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalFeesPending)} </td>
            </tr>
            `;
        });

        // table summary
        dataToReplace.FeesReportTable += `
        <tr>
            <td></td>
            <td><b>Total</b></td>
            <td class="text-center"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'StudentCount'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFees'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFeesPaid'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFeesPending'))}</b></td>
        </tr>`;

        var htmlToSend = template(dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend, { waitUntil: 'load' });
        const pdfBuffer = await page.pdf({ printBackground: true, preferCSSPageSize: true });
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

// download fees payment report excel class wise
exports.DownloadFeesReportClassWiseExcel = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesClassWiseModel);
        if (!isValidate)
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const dbFeesPayments = await GetFeesReportDataClassWise(req);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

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
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.token.AcademicYearId),
            },
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Fees Report'); // New Worksheet

        // Column for data in excel. key must match data key
        let columns = [
            { header: 'Sr No', key: 'SrNo' },
            { header: 'Class', key: 'ClassName' },
            { header: 'No. Of Student', key: 'StudentCount' },
            { header: 'Fees(₹)', key: 'TotalFees' },
            { header: 'Paid(₹)', key: 'TotalFeesPaid' },
            { header: 'Discount(₹)', key: 'TotalDiscountAmount' },
            { header: 'Balance(₹)', key: 'TotalFeesPending' },
        ];

        // adding institute name
        worksheet.addRow([dbInstitute.Name]);

        // merge by start row, start column, end row, end column
        worksheet.mergeCells(1, 1, 1, columns.length);

        let titleRow = worksheet.getRow(1);
        titleRow.font = { bold: true };
        titleRow.alignment = { vertical: 'middle', horizontal: 'center' };

        // adding board and session title
        worksheet.addRow([
            'Board',
            _.uniqBy(dbFeesPayments, 'BoardId')
                ?.map((i) => i.BoardName)
                ?.join(','),
        ]);
        worksheet.addRow(['Session', dbAcademicYear ? dbAcademicYear.Title : '-']);

        worksheet.getCell('A2').font = { bold: true };
        worksheet.getCell('A3').font = { bold: true };

        // Table Head Row
        let tableHeadRow = worksheet.getRow(5);
        tableHeadRow.values = columns.map((i) => i.header);
        tableHeadRow.font = { bold: true };

        worksheet.columns = columns.map((i) => {
            return { key: i.key };
        });

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = 15;
        });

        // Dump all the data into Excel
        await dbFeesPayments.forEach(async (data, index) => {
            worksheet.addRow({
                SrNo: index + 1,
                ClassName: `${data?.ClassName} (${data?.BoardName})`,
                StudentCount: data?.StudentCount,
                TotalFees: common.currencyFormat(data?.TotalFees),
                TotalFeesPaid: common.currencyFormat(data?.TotalFeesPaid),
                TotalDiscountAmount: common.currencyFormat(data?.TotalDiscountAmount),
                TotalFeesPending: common.currencyFormat(data?.TotalFeesPending),
            });
        });

        // adding table summary
        worksheet.addRow({
            SrNo: null,
            ClassName: 'Total',
            StudentCount: _.sumBy(dbFeesPayments, 'StudentCount'),
            TotalFees: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFees')),
            TotalFeesPaid: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFeesPaid')),
            TotalDiscountAmount: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount')),
            TotalFeesPending: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFeesPending')),
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');

        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// send email with PDC date
exports.SendDuePdcDateEmailToAdmin = async function (req, res) {
    try {
        // eslint-disable-next-line no-unused-vars
        let currentDate = await common.getDate();
        // get all fees payments
        let dbFeesPayments = await db.FeesPayment.findAll({
            where: {
                $and: [
                    { IsDeleted: false },
                    { BranchId: parseInt(req.token.BranchId) },
                    { AcademicYearId: parseInt(req.token.AcademicYearId) },
                    { PaymentStatus: enums.FeesPaymentStatus.PDC.value },
                    // { ChequeDate: { $gte: currentDate } },
                ],
            },
            include: [
                {
                    model: db.FeesStudentAcademicYearMapping,
                    attributes: [],
                    include: [
                        {
                            model: db.StudentAcademicYearMapping,
                            attributes: ['Id'],
                            include: [
                                {
                                    model: db.Student,
                                    attributes: ['Id'],
                                    include: [
                                        {
                                            model: db.Board,
                                            attributes: ['Id'],
                                        },
                                    ],
                                },
                                {
                                    model: db.Class,
                                    attributes: ['Id'],
                                },
                                {
                                    model: db.Location,
                                    attributes: ['Id'],
                                },
                            ],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('FeesStudentAcademicYearMapping.StudentAcademicYearMappingId'), 'StudentAcademicYearMappingId'],
                    [Sequelize.col('FeesStudentAcademicYearMapping.StudentAcademicYearMapping.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('FeesStudentAcademicYearMapping.StudentAcademicYearMapping.Student.LastName'), 'LastName'],
                    [Sequelize.col('FeesStudentAcademicYearMapping.StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                    [Sequelize.col('FeesStudentAcademicYearMapping.StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                    [Sequelize.col('FeesStudentAcademicYearMapping.StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                    [Sequelize.col('FeesStudentAcademicYearMapping.StudentAcademicYearMapping.Location.Name'), 'LocationName'],
                ],
            },
        });

        // get student section & subject data
        let stuAcaYearSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbFeesPayments.map((e) => e.dataValues.StudentAcademicYearMappingId) },
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                    required: true,
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'SectionName']],
            },
        });
        let stuAcaYearSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbFeesPayments.map((e) => e.dataValues.StudentAcademicYearMappingId) },
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                    required: true,
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
            },
        });
        dbFeesPayments.forEach((data) => {
            data.dataValues.SectionNames = stuAcaYearSectionMappingData
                .filter((e) => e.StudentAcademicYearMappingId == data.dataValues.StudentAcademicYearMappingId)
                .map((e) => e.dataValues.SectionName)
                .join(', ');
            data.dataValues.SubjectNames = stuAcaYearSubjectMappingData
                .filter((e) => e.StudentAcademicYearMappingId == data.dataValues.StudentAcademicYearMappingId)
                .map((e) => e.dataValues.SubjectName)
                .join(', ');
        });

        if (dbFeesPayments.length == 0) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        var html = await common.readFileAsync(__dirname + '/fees-email.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        let dataToReplace = {};
        dataToReplace.FeesPaymentBody = '';
        await dbFeesPayments.forEach(async (item) => {
            let firstName = item.dataValues.FirstName ?? '';
            let lastName = item.dataValues.LastName ?? '';
            let name = firstName + ` ` + lastName;
            if (name.length > 17) {
                name = name.substring(0, 17) + '..';
            }
            let paymentStatus = item.dataValues.PaymentStatus
                ? enums.FeesPaymentStatus.enums.find((e) => e.value == item.dataValues.PaymentStatus).key
                : '-';
            let paymentMethod = item.dataValues.PaymentMethod
                ? enums.FeesPaymentMethod.enums.find((e) => e.value == item.dataValues.PaymentMethod).key
                : '-';
            let createdOn = item.dataValues.CreatedOn ? await common.getFromFormat(item.dataValues.CreatedOn, 'dd-mm-yyyy') : '-';
            let updatedOn = item.dataValues.UpdatedOn ? await common.getFromFormat(item.dataValues.UpdatedOn, 'dd-mm-yyyy') : '-';
            let dueOn = item.dataValues.DueOn ? await common.getFromFormat(item.dataValues.DueOn, 'dd-mm-yyyy') : '-';
            let chequeOn = item.dataValues.ChequeOn ? await common.getFromFormat(item.dataValues.ChequeOn, 'dd-mm-yyyy') : '-';
            dataToReplace.FeesPaymentBody +=
                `<tr style="border-radius:3px;">
                        <td class="border-0" width="11.66%">` +
                name +
                `</td>
                        <td class="border-0 text-center" width="11.66%">` +
                item.dataValues.EnrolmentNo +
                `</td>
                        <td class="border-0 text-center" width="6.66%">` +
                (item.dataValues.IsPartPayment ? 'true' : 'false') +
                `</td>
                        <td class="border-0 text-center" width="6.66%">` +
                (item.dataValues.PartNo ? item.dataValues.PartNo : '-') +
                `</td>
                        <td class="border-0 text-center" width="8.66%">` +
                (item.dataValues.PayableAmount ? item.dataValues.PayableAmount : '-') +
                `</td>
                        <td class="border-0 text-center" width="8.66%">` +
                paymentStatus +
                `</td>
                        <td class="border-0 text-center" width="8.66%">` +
                paymentMethod +
                `</td>
                        <td class="border-0 text-center" width="8.66%">` +
                createdOn +
                `</td>
                        <td class="border-0 text-center" width="8.66%">` +
                dueOn +
                `</td>
                        <td class="border-0 text-center" width="8.66%">` +
                updatedOn +
                `</td>
                        <td class="border-0 text-center" width="8.66%">` +
                chequeOn +
                `</td>
                        `;
            dataToReplace.FeesPaymentBody += ' ';
            dataToReplace.FeesPaymentBody += `</tr>`;
        });
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;

        var htmlToSend = template(dataToReplace);

        // get all admin emails
        let adminData = await db.Admin.findAll({
            where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('UserProfile.Email'), 'Email']],
            },
        });

        // send email to admins
        let emailObj = {
            To: adminData.map((e) => e.dataValues.Email).join(', '),
            EmailTemplate: htmlToSend,
            Subject: 'PDC Due Date',
        };
        common.sendEmail(emailObj, Number(req.token.BranchId));

        auditLog.addAuditLogs(
            AuditModules.FeesPayment,
            enums.AuditAction.BulkEmailed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: 'Email Sent.',
            // data: responseData.rows,
            // total: responseData.count
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download fess report excel
exports.DownloadExcelFeesReport = async function (req, res) {
    try {
        // get all student
        let dbStuAcaYearMapping = await db.FeesStudentMapping.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: [],
                    required: true,
                    where: {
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
                                {
                                    model: db.CasteCategory,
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
                },
                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        AcademicYearId: Number(req.token.AcademicYearId),
                    },
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'FirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.LastName'), 'LastName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.User.Username'), 'Username'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'RollNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                    [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.ParentMobile'), 'ParentMobile'],
                    [Sequelize.col('FeesIdData.Title'), 'FeesTitle'],
                ],
            },
        });

        // get all student's sections
        let dbStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStuAcaYearMapping.map((e) => e.StudentAcademicYearMappingId) },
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

        // get all student's subjects
        let dbStuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStuAcaYearMapping.map((e) => e.StudentAcademicYearMappingId) },
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Subject.Name'), 'SubjectName']],
            },
        });

        // set sections and subjects in students
        dbStuAcaYearMapping.forEach((data) => {
            // add section data
            data.dataValues.SectionNames = [
                ...new Set(
                    dbStuAcaYearSectionMapping
                        .filter((e) => e.StudentAcademicYearMappingId == data.StudentAcademicYearMappingId)
                        .map((e) => e.dataValues.SectionName)
                ),
            ].join(', ');
            // add subject data
            data.dataValues.SubjectNames = [
                ...new Set(
                    dbStuAcaYearSubjectMapping
                        .filter((e) => e.StudentAcademicYearMappingId == data.StudentAcademicYearMappingId)
                        .map((e) => e.dataValues.SubjectName)
                ),
            ].join(', ');
        });

        // sort by Student Assessment Percentage
        dbStuAcaYearMapping = _.orderBy(dbStuAcaYearMapping, ['StudentAcademicYearMappingId'], ['asc']);

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Students'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            // { header: "Sr No", key: "SrNo" },
            { header: 'First Name', key: 'FirstName' },
            { header: 'Last Name', key: 'LastName' },
            { header: 'Username', key: 'Username' },
            { header: 'Location', key: 'LocationName' },
            { header: 'Board', key: 'BoardName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Section(s)', key: 'SectionNames' },
            { header: 'Subject(s)', key: 'SubjectNames' },
            { header: 'Roll No', key: 'RollNo' },
            { header: 'School Sr No', key: 'SchoolSrNo' },
            { header: 'Enrolment No', key: 'EnrolmentNo' },
            { header: 'Parent Contact', key: 'ParentMobile' },
            { header: 'Fees Title', key: 'FeesTitle' },
            { header: 'Part Payment?', key: 'IsPartPayment' },
            { header: 'Total Parts', key: 'TotalParts' },
            { header: 'Part No', key: 'PartNo' },
            { header: 'Total Amount', key: 'TotalAmount' },
            { header: 'Discount Amount', key: 'DiscountAmount' },
            { header: 'Payable Amount', key: 'PayableAmount' },
            { header: 'Amount Paid', key: 'AmountPaid' },
            { header: 'Status', key: 'Status' },
            { header: 'Due Date', key: 'DueDate' },
            { header: 'Note', key: 'Note' },
            { header: 'Invoice Date', key: 'InvoiceDate' },
            { header: 'Updated On', key: 'UpdatedOn' },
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
                FirstName: data.dataValues.FirstName,
                LastName: data.dataValues.LastName,
                Username: data.dataValues.Username,
                ClassName: data.dataValues.ClassName,
                LocationName: data.dataValues.LocationName,
                BoardName: data.dataValues.BoardName,
                SectionNames: data.dataValues.SectionNames,
                SubjectNames: data.dataValues.SubjectNames,
                RollNo: data.dataValues.RollNo,
                SchoolSrNo: data.dataValues.SchoolSrNo,
                EnrolmentNo: data.dataValues.EnrolmentNo,
                ParentContact: data.dataValues.ParentContact,
                CasteCategoryName: data.dataValues.CasteCategoryName,
                FeesTitle: data.dataValues.FeesTitle,
                IsPartPayment: data.dataValues.IsPartPayment ? 'Yes' : 'No',
                TotalParts: data.dataValues.TotalParts,
                PartNo: data.dataValues.PartNo,
                TotalAmount: data.dataValues.TotalAmount,
                DiscountAmount: data.dataValues.DiscountAmount,
                PayableAmount: data.dataValues.PayableAmount,
                AmountPaid: data.dataValues.AmountPaid,
                Status: data.dataValues.Status
                    ? enums.FeesPaymentStatus.enums.find((e) => e.value == data.dataValues.Status).key + ' '
                    : '',
                DueDate: data.dataValues.DueDate,
                Note: data.dataValues.Note,
                InvoiceDate: data.dataValues.InvoiceDate,
                UpdatedOn: data.dataValues.UpdatedOn,
            });
        });
        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_hh:ii');
        let fileName = 'Fees_Report_Exported_On' + currentDate + '.xlsx';
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + fileName);

        auditLog.addAuditLogs(
            AuditModules.Fees,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create, update - Branch Cron Config
exports.ManageBranchCronConfig = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, BranchCronConfigModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        req.body.Module = enums.CronModule.FeeReport.value;
        await common.manageCronConfig(req);
        auditLog.addAuditLogs(
            AuditModules.BranchCronConfig,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: 'Config updated.',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Branch Cron Config
exports.GetBranchCronConfig = async function (req, res) {
    try {
        req.body.Module = enums.CronModule.FeeReport.value;
        var data = await common.getCronConfig(req);
        auditLog.addAuditLogs(
            AuditModules.BranchCronConfig,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.status(HttpStatusCode.OK).json({
            data: data,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//NEW FEES REPORT CARDS

const PaidFeesReportModel = {
    DueStartDate: 'required',
    DueEndDate: 'required',
    LocationIds: 'required',
    BoardIds: 'required',
    ClassIds: 'required',
};

const PendingFeesReportModel = {
    DueStartDate: 'required',
    DueEndDate: 'required',
    LocationIds: 'required',
    BoardIds: 'required',
    ClassIds: 'required',
};

const DiscountFeesReportModel = {
    // DueStartDate: 'required',
    // DueEndDate: 'required',
    LocationIds: 'required',
    BoardIds: 'required',
    ClassIds: 'required',
};

// paid fees payment report
exports.GetAllPaidFeesPaymentReport = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, PaidFeesReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let result = [];
        var classFilter = {};
        var locationFilter = {};
        var boardFilter = {};
        var SectionFilter = {};
        var TxnAndChqNumberFilter = {};
        var PaymentMethodFilter = {};
        var amountFilter = {};

        // filters
        if (req.body?.ClassIds?.length > 0) {
            classFilter.ClassId = { $in: req.body?.ClassIds };
        }
        if (req.body?.LocationIds?.length > 0) {
            locationFilter.LocationId = { $in: req.body?.LocationIds };
        }
        if (req.body?.BoardIds?.length > 0) {
            boardFilter.BoardId = { $in: req.body?.BoardIds };
        }
        if (req.body?.SectionIds?.length > 0) {
            SectionFilter.SectionId = { $in: req.body?.SectionIds };
        }
        if (req.body?.PaymentMethod) {
            PaymentMethodFilter.PaymentMethod = req.body.PaymentMethod;
        }
        if (req.body.TxnAndChqNumber) {
            TxnAndChqNumberFilter = {
                $or: [
                    { ChequeNo: { $like: '%' + req.body.TxnAndChqNumber + '%' } },
                    { TransactionNo: { $like: '%' + req.body.TxnAndChqNumber + '%' } },
                ],
            };
        }
        if (req.body.AmountType === enums.AmountFilterType.GreaterThen.value) {
            amountFilter.AmountPaid = { $gte: req.body.Amount }
        }
        if (req.body.AmountType === enums.AmountFilterType.LessThen.value) {
            amountFilter.AmountPaid = { $lte: req.body.Amount }
        }
        if (req.body.AmountType === enums.AmountFilterType.Equal.value) {
            amountFilter.AmountPaid = { $eq: req.body.Amount }
        }

        // get fees payments

        let matchCond = {
            // IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: req?.body?.AcademicYearId ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
            $and: [{ ReceiptDate: { $gte: req.body.DueStartDate } }, { ReceiptDate: { $lte: req.body.DueEndDate } }, amountFilter],
        };

        let dbFeesReceipt = await db.FeesReceipt.findAll({
            attributes: [
                ['Id', 'ReceiptId'],
                'ReceiptDate',
                'Note',
                'ReceiptNumber',
                'StudentAcademicYearMappingId',
                'IsDeleted',
                'PayableAmount',
                'TotalAmount',
                'LateFeesCharge',
                'DiscountAmount',
                'FeesData',
                'AmountPaid',
                [Sequelize.col('StudentAcademicYearMapping.Student.Id'), 'StudentId'],
                [Sequelize.col('StudentAcademicYearMapping.AcademicYearId'), 'AcademicYearId'],
                [Sequelize.col('StudentAcademicYearMapping.Student.FatherName'), 'FatherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.MotherName'), 'MotherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.ParentMobile'), 'ParentMobile'],
                [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UIDNumber'), 'UIDNumber'],
                [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'RollNo'],
                [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                [Sequelize.col('StudentAcademicYearMapping.StudentAcademicYearSectionMappings.Section.Name'), 'SectionNames'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.MiddleName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('CreatedByData.FirstName'),
                        ' ',
                        Sequelize.col('CreatedByData.LastName')
                    ),
                    'ReceivedUserName',
                ],
            ],

            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: {
                        AcademicYearId: req.body.AcademicYearId ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
                        IsDeleted: false,
                        IsActive: true,
                        ...locationFilter,
                        ...classFilter,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.StudentAcademicYearSectionMapping,
                            as: 'StudentAcademicYearSectionMappings',
                            where: { ...SectionFilter },
                            attributes: [],
                            include:
                            {
                                model: db.Section,
                                attributes: [],
                            },
                        },
                        {
                            model: db.Student,
                            required: true,
                            where: {
                                IsDeleted: false,
                                // IsInActive: false,
                                BranchId: Number(req.token.BranchId),
                                ...boardFilter,
                            },
                            attributes: [],
                            include: [
                                {
                                    model: db.Board,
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
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                // {
                //     model: db.FeesPaymentMethod,
                //     where: {
                //         ...PaymentMethodFilter,
                //         ...TxnAndChqNumberFilter,
                //     },
                //     required: false,
                //     attributes: [],
                // },
            ],
            where: matchCond,
            raw: true,
        });

        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesReceiptId: { $in: dbFeesReceipt.map((i) => i.ReceiptId) },
                ...PaymentMethodFilter,
                ...TxnAndChqNumberFilter,
            },
            attributes: {
                exclude: ['FeesStudentMappingId'],
            },
            raw: true,
        });


        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: req?.body?.AcademicYearId ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
            },
            raw: true,
        });

        // Collect all FeesId from all receipts FeesData
        const allFeesIds = dbFeesReceipt
            .flatMap((receipt) => {
                const feesData = JSON.parse(receipt.FeesData);
                return feesData.map((f) => f.FeesId);
            })
            .filter(Boolean);

        const uniqueFeesIds = [...new Set(allFeesIds)];

        // Fetch IsForRte and ForStudent from Fees table
        const dbFeesList = await db.Fees.findAll({
            where: {
                Id: uniqueFeesIds,
            },
            attributes: ['Id', 'ForRTEStudent', 'ForStudent'],
            raw: true,
        });

        let feesRteMap = {};
        dbFeesList.forEach((f) => {
            feesRteMap[f.Id] = f.ForRTEStudent;
        });

        dbFeesReceipt.forEach((row) => {
            row.AcademicName = dbAcademicYear.Title
            row.FeesData = JSON.parse(row.FeesData);

            //ForRTEStudent Add According to fees
            row.FeesData = row.FeesData.map((feeItem) => ({
                ...feeItem,
                ForRTEStudent: feesRteMap[feeItem.FeesId],
            }));
            // row.FeesTitle = row.FeesData?.[0]?.FeesTitle || row.FeesData?.[0]?.Title || row.FeesData?.[0]?.Fee?.Title;
            const title = row.FeesData
            ?.map(fee => {
                const baseTitle = fee.FeesTitle || fee.Title || fee.Fee?.Title || '';
                return fee.ForRTEStudent ? `${baseTitle} (RTE)` : baseTitle;
            })
                .filter(Boolean)
                .join(', ') || null;

            const anyRTE = row.FeesData.some(fee => fee.ForRTEStudent);
            row.FeesTitle = title;
            row.ForRTEStudent = anyRTE ?? false;
        });

        let responseData = [];
        dbFeesPaymentMethod.forEach((row) => {
            let receiptData = dbFeesReceipt.find((i) => i.ReceiptId == row.FeesReceiptId);
            responseData.push({ ...row, ...receiptData });
        });
        
        //RTE Filter
         if (req.body.RTEFilter == enums.RTEFilter.True.value) {
            responseData = responseData.filter((row) => row.ForRTEStudent == true);
        } else if(req.body.RTEFilter == enums.RTEFilter.False.value){
            responseData = responseData.filter((row) => row.ForRTEStudent == false);
        } else {
            responseData;
        }

        result = responseData;

        // auditLog
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        // response
        return res.status(HttpStatusCode.OK).json({
            data: result,
        });

    } catch (error) {
        common.throwException(error, res);
    }
};

// pending fees payment report V2
exports.GetAllPendingFeesPaymentReport = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, PendingFeesReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        var classFilter = {};
        var locationFilter = {};
        var boardFilter = {};
        var sectionFilter = {};
        var studentFilter = {};

        // filters
        if (req.body?.ClassIds?.length > 0) {
            classFilter.ClassId = { $in: req.body?.ClassIds };
        }
        if (req.body?.LocationIds?.length > 0) {
            locationFilter.LocationId = { $in: req.body?.LocationIds };
        }
        if (req.body?.BoardIds?.length > 0) {
            boardFilter.BoardId = { $in: req.body?.BoardIds };
        }
        if (req.body?.SectionIds?.length > 0) {
            sectionFilter.SectionId = { $in: req.body?.SectionIds };
        }
        if (req.body?.StudentAcademicYearMappingId) {
            studentFilter.Id = req?.body?.StudentAcademicYearMappingId;
        }

        // Amount filter
        // if (req.body.AmountType === enums.AmountFilterType.GreaterThen.value) {
        //     amountFilter.PayableAmount = { $gte: req.body.Amount };
        // }
        // if (req.body.AmountType === enums.AmountFilterType.LessThen.value) {
        //     amountFilter.PayableAmount = { $lte: req.body.Amount };
        // }
        // if (req.body.AmountType === enums.AmountFilterType.Equal.value) {
        //     amountFilter.PayableAmount = { $eq: req.body.Amount };
        // }

        // Main match condition for fees
        const matchCond = {
            IsDeleted: false,
            // Status: enums.FeesPaymentStatus.Pending.value,
            $and: [
                { DueDate: { $gte: req.body.DueStartDate } },
                { DueDate: { $lte: req.body.DueEndDate } },
                // amountFilter
            ],
        };

        const StudentAcademicCond = {
            AcademicYearId: req.body.AcademicYearId ? req.body.AcademicYearId : Number(req.token.AcademicYearId),
            ...classFilter,
            ...locationFilter,
            IsDeleted: false,
            IsActive: true,
        };


        // Get all students with basic information
        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: {...StudentAcademicCond, ...studentFilter},
            attributes: [
                'Id',
                'AcademicYearId',
                ['Id', 'StudentAcademicYearMappingId'],
                [Sequelize.col('Student.Id'), 'StudentId'],
                // [Sequelize.col('Student.FirstName'), 'FirstName'],
                // [Sequelize.col('Student.LastName'), 'LastName'],
                [Sequelize.col('Student.FatherName'), 'FatherName'],
                [Sequelize.col('Student.MotherName'), 'MotherName'],
                [Sequelize.col('Student.ParentMobile'), 'ParentMobile'],
                [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UIDNumber'), 'UIDNumber'],
                [Sequelize.col('Student.RollNo'), 'RollNo'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.MiddleName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
            ],
            include: [
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    where: { ...sectionFilter },
                    attributes: [],
                    include:
                    {
                        model: db.Section,
                        attributes: [],
                    },
                },
                {
                    model: db.Student,
                    required: true,
                    where: {
                        IsDeleted: false,
                        IsStudentLeft: false,
                        ...boardFilter
                    },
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
            order: [
                [{ model: db.Class }, 'Name', 'ASC'],
                [{ model: db.Student }, 'FirstName', 'ASC'],
            ],
        });

        dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

        // Get fees payments for these students
        const dbFeesPayments = await db.FeesStudentMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map(i => i.Id) },
                ...matchCond
            },
            attributes: [
                'StudentAcademicYearMappingId',
                'Note',
                [Sequelize.col('FeesIdData.Title'), 'FeesTitle'],
                [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayableAmount'],
                [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
                [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscountAmount'],
                [Sequelize.fn('SUM', Sequelize.col('LateFeesCharge')), 'TotalLateFeesCharge'],
                // [Sequelize.fn('SUM', Sequelize.col('TotalAmount')), 'TotalAmount'],
                [Sequelize.literal('TotalAmount'), 'TotalAmount']
            ],
            include: [

                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                    required: false,
                    where: {
                        IsDeleted: false,
                        ...boardFilter,
                        ...locationFilter,
                        BranchId: req.token.BranchId,
                    },
                }],
            group: ['StudentAcademicYearMappingId', 'FeesIdData.Title', 'Note', 'TotalAmount'],
            raw: true,
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
            },
            raw: true,
        });


        // Combine all data
        dbStudentAcademicYearMapping.forEach((row) => {
            let studentFeesList = dbFeesPayments.filter((i) => i.StudentAcademicYearMappingId === row.Id);

            // let section = dbStudentAcademicYearSectionMapping.find((i) => i.StudentAcademicYearMappingId === row.Id);
            row.SectionName = row?.SectionName || '';
            row.AcademicName = dbAcademicYear.Title

            row.FeesDetails = studentFeesList.map(fee => ({
                StudentAcademicYearMappingId: fee.StudentAcademicYearMappingId,
                FeesId: fee.FeesId,
                FeesTitle: fee.FeesTitle,
                PayableAmount: fee.TotalPayableAmount || 0,
                AmountPaid: fee.TotalAmountPaid || 0,
                DiscountAmount: fee.TotalDiscountAmount || 0,
                LateFeesCharge: fee.TotalLateFeesCharge || 0,
                TotalAmount: fee.TotalAmount || 0,
                DueDate: fee.DueDate,
                Note: fee.Note,
            }));

            // Calculate totals
            row.TotalPayableAmount = row.FeesDetails.reduce((sum, f) => sum + (f.PayableAmount || 0), 0);
            row.TotalAmountPaid = row.FeesDetails.reduce((sum, f) => sum + (f.AmountPaid || 0), 0);
            row.TotalDiscountAmount = row.FeesDetails.reduce((sum, f) => sum + (f.DiscountAmount || 0), 0);
            row.TotalLateFeesCharge = row.FeesDetails.reduce((sum, f) => sum + (f.LateFeesCharge || 0), 0);
            row.TotalAmount = row.FeesDetails.reduce((sum, f) => sum + (f.TotalAmount || 0), 0);
            row.TotalAmountPending = row.TotalPayableAmount - row.TotalDiscountAmount - row.TotalAmountPaid;
        });

        // Apply amount filter if specified
        let filteredResults = dbStudentAcademicYearMapping;

        if (req.body.AmountType && req.body.Amount) {
            filteredResults = dbStudentAcademicYearMapping.filter(row => {
                const pendingAmount = row.TotalAmountPending || 0;

                switch (req.body.AmountType) {
                    case enums.AmountFilterType.GreaterThen.value:
                        return pendingAmount >= req.body.Amount;
                    case enums.AmountFilterType.LessThen.value:
                        return pendingAmount <= req.body.Amount;
                    case enums.AmountFilterType.Equal.value:
                        return pendingAmount === req.body.Amount;
                    default:
                        return true;
                }
            });
        }

        filteredResults = filteredResults.filter(row => row.TotalAmountPending > 0);

        // auditLog
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        // response
        return res.status(HttpStatusCode.OK).json({
            data: filteredResults,
        });

    } catch (error) {
        common.throwException(error, res);
    }
};

// discount fees payment report
exports.GetAllDiscountFeesPaymentReport = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, DiscountFeesReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let result = [];
        var classFilter = {};
        var locationFilter = {};
        var boardFilter = {};
        var SectionFilter = {};
        var TxnAndChqNumberFilter = {};
        var PaymentMethodFilter = {};
        var amountFilter = {};
        var dueStartDateFilter = {};
        var dueEndDateFilter = {};

        // filters
        if (req.body?.ClassIds?.length > 0) {
            classFilter.ClassId = { $in: req.body?.ClassIds };
        }
        if (req.body?.LocationIds?.length > 0) {
            locationFilter.LocationId = { $in: req.body?.LocationIds };
        }
        if (req.body?.BoardIds?.length > 0) {
            boardFilter.BoardId = { $in: req.body?.BoardIds };
        }
        if (req.body?.SectionIds?.length > 0) {
            SectionFilter.SectionId = { $in: req.body?.SectionIds };
        }
        if (req.body?.PaymentMethod) {
            PaymentMethodFilter.PaymentMethod = req.body.PaymentMethod;
        }
        if (req.body.TxnAndChqNumber) {
            TxnAndChqNumberFilter = {
                $or: [
                    { ChequeNo: { $like: '%' + req.body.TxnAndChqNumber + '%' } },
                    { TransactionNo: { $like: '%' + req.body.TxnAndChqNumber + '%' } },
                ],
            };
        }
        if (req.body.AmountType === enums.AmountFilterType.GreaterThen.value) {
            amountFilter.AmountPaid = { $gte: req.body.Amount }
        }
        if (req.body.AmountType === enums.AmountFilterType.LessThen.value) {
            amountFilter.AmountPaid = { $lte: req.body.Amount }
        }
        if (req.body.AmountType === enums.AmountFilterType.Equal.value) {
            amountFilter.AmountPaid = { $eq: req.body.Amount }
        }
        if (req.body.DueStartDate) {
            dueStartDateFilter.ReceiptDate = { $gte: req.body.DueStartDate }
        }
        if (req.body.DueEndDate) {
            dueEndDateFilter.ReceiptDate = { $lte: req.body.DueEndDate }
        }
        // get fees payments

        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
            $and: [
                dueStartDateFilter,
                dueEndDateFilter,
                amountFilter,
                { DiscountAmount: { $gt: 0 } }
            ],
        };

        let dbFeesReceipt = await db.FeesReceipt.findAll({
            attributes: [
                ['Id', 'ReceiptId'],
                'ReceiptDate',
                'Note',
                'ReceiptNumber',
                'StudentAcademicYearMappingId',
                'IsDeleted',
                'PayableAmount',
                'TotalAmount',
                'LateFeesCharge',
                'DiscountAmount',
                'FeesData',
                [Sequelize.col('StudentAcademicYearMapping.Student.Id'), 'StudentId'],
                [Sequelize.col('StudentAcademicYearMapping.Student.FatherName'), 'FatherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.MotherName'), 'MotherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.ParentMobile'), 'ParentMobile'],
                [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UIDNumber'), 'UIDNumber'],
                [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'RollNo'],
                [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                [Sequelize.col('StudentAcademicYearMapping.StudentAcademicYearSectionMappings.Section.Name'), 'SectionNames'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.MiddleName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('CreatedByData.FirstName'),
                        ' ',
                        Sequelize.col('CreatedByData.LastName')
                    ),
                    'ReceivedUserName',
                ],
            ],
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: {
                        AcademicYearId: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
                        IsDeleted: false,
                        IsActive: true,
                        ...locationFilter,
                        ...classFilter,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.StudentAcademicYearSectionMapping,
                            as: 'StudentAcademicYearSectionMappings',
                            where: { ...SectionFilter },
                            attributes: [],
                            include:
                            {
                                model: db.Section,
                                attributes: [],
                            },
                        },
                        {
                            model: db.Student,
                            required: true,
                            where: {
                                IsDeleted: false,
                                // IsInActive: false,
                                BranchId: Number(req.token.BranchId),
                                ...boardFilter,
                            },
                            attributes: [],
                            include: [
                                {
                                    model: db.Board,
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
                        }
                    ],
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
            where: matchCond,
            raw: true,
        });

        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesReceiptId: { $in: dbFeesReceipt.map((i) => i.ReceiptId) },
                ...PaymentMethodFilter,
                ...TxnAndChqNumberFilter,
            },
            attributes: {
                exclude: ['FeesStudentMappingId'],
            },
            raw: true,
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
            },
            raw: true,
        });


        dbFeesReceipt.forEach((row) => {
            row.AcademicName = dbAcademicYear.Title
            row.AcademicYearId = dbAcademicYear.Id
            row.FeesData = JSON.parse(row.FeesData);
            // row.FeesTitle = row.FeesData?.[0]?.FeesTitle || row.FeesData?.[0]?.Title || row.FeesData?.[0]?.Fee?.Title;
            row.FeesTitle = row.FeesData
                ?.map(f => f.FeesTitle || f.Title || f.Fee?.Title)
                .filter(Boolean)
                .join(', ') || null;
        });

        let responseData = [];
        dbFeesPaymentMethod.forEach((row) => {
            let receiptData = dbFeesReceipt.find((i) => i.ReceiptId == row.FeesReceiptId);
            responseData.push({ ...row, ...receiptData });
        });

        result = responseData;

        // auditLog
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        // response
        return res.status(HttpStatusCode.OK).json({
            data: result,
        });

    } catch (error) {
        common.throwException(error, res);
    }
};


// Get data for fee report V2
exports.GetDataForFeeReportV2 = async (body) => {
    let result = [];
    var classFilter = {};
    var locationFilter = {};
    var boardFilter = {};
    var amountFilter = {};
    var sectionFilter = {};
    var TxnAndChqNumberFilter = {};
    var PaymentMethodFilter = {};
    var studentFilter = {};

    // filters
    if (body.ClassIds?.length > 0) {
        classFilter.ClassId = { $in: body.ClassIds };
    }
    if (body.LocationIds?.length > 0) {
        locationFilter.LocationId = { $in: body.LocationIds };
    }
    if (body.BoardIds?.length > 0) {
        boardFilter.BoardId = { $in: body.BoardIds };
    }
    if (body.SectionIds?.length > 0) {
        sectionFilter.SectionId = { $in: body.SectionIds };
    }
    if (body.AmountType === enums.AmountFilterType.GreaterThen.value) {
        amountFilter.AmountPaid = { $gte: body.Amount }
    }
    if (body.AmountType === enums.AmountFilterType.LessThen.value) {
        amountFilter.AmountPaid = { $lte: body.Amount }
    }
    if (body.AmountType === enums.AmountFilterType.Equal.value) {
        amountFilter.AmountPaid = { $eq: body.Amount }
    }
    if (body.StudentAcademicYearMappingId) {
        studentFilter.Id = body.StudentAcademicYearMappingId
    }


    if (body.TxnAndChqNumber) {
        TxnAndChqNumberFilter = {
            $or: [
                { ChequeNo: { $like: '%' + body.TxnAndChqNumber + '%' } },
                { TransactionNo: { $like: '%' + body.TxnAndChqNumber + '%' } },
            ],
        };
    }
    if (body?.PaymentMethod) {
        PaymentMethodFilter.PaymentMethod = body.PaymentMethod;
    }

    if (body.Status == enums.FeesPaymentStatus.Pending.value) {
        // Main match condition for fees
        const matchCond = {
            IsDeleted: false,
            // Status: enums.FeesPaymentStatus.Pending.value,
            $and: [
                { DueDate: { $gte: body.DueStartDate } },
                { DueDate: { $lte: body.DueEndDate } },
                // amountFilter
            ],
        };

        // Student academic condition
        const StudentAcademicCond = {
            AcademicYearId: body.AcademicYearId,
            ...classFilter,
            ...locationFilter,
            ...studentFilter,
            IsDeleted: false,
            IsActive: true,
        };

        // Get all students with basic information
        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: StudentAcademicCond,
            attributes: [
                'Id',
                ['Id', 'StudentAcademicYearMappingId'],
                [Sequelize.col('Student.Id'), 'StudentId'],
                // [Sequelize.col('Student.FirstName'), 'FirstName'],
                // [Sequelize.col('Student.LastName'), 'LastName'],
                [Sequelize.col('Student.FatherName'), 'FatherName'],
                [Sequelize.col('Student.MotherName'), 'MotherName'],
                [Sequelize.col('Student.ParentMobile'), 'ParentMobile'],
                [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UIDNumber'), 'UIDNumber'],
                [Sequelize.col('Student.RollNo'), 'RollNo'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.MiddleName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
            ],
            include: [
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    where: { ...sectionFilter },
                    attributes: [],
                    include:
                    {
                        model: db.Section,
                        attributes: [],
                    },
                },
                {
                    model: db.Student,
                    required: true,
                    where: {
                        IsDeleted: false,
                        IsStudentLeft: false,
                        ...boardFilter
                    },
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
            order: [
                [{ model: db.Class }, 'Name', 'ASC'],
                [{ model: db.Student }, 'FirstName', 'ASC'],
            ],
        });

        dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

        // Get fees payments for these students
        const dbFeesPayments = await db.FeesStudentMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map(i => i.Id) },
                ...matchCond
            },
            attributes: [
                'StudentAcademicYearMappingId',
                'Note',
                [Sequelize.col('FeesIdData.Title'), 'FeesTitle'],
                [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayableAmount'],
                [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
                [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscountAmount'],
                [Sequelize.fn('SUM', Sequelize.col('LateFeesCharge')), 'TotalLateFeesCharge'],
                // [Sequelize.fn('SUM', Sequelize.col('TotalAmount')), 'TotalAmount'],
                [Sequelize.literal('TotalAmount'), 'TotalAmount']
            ],
            include: [{
                model: db.Fees,
                as: 'FeesIdData',
                attributes: [],
                required: false,
                where: {
                    IsDeleted: false,
                    ...boardFilter,
                    ...locationFilter,
                    BranchId: body.BranchId,
                },
            }],
            group: ['StudentAcademicYearMappingId', 'FeesIdData.Title', 'Note', 'TotalAmount'],
            raw: true,
        });

        // Combine all data
        dbStudentAcademicYearMapping.forEach((row) => {
            let studentFeesList = dbFeesPayments.filter((i) => i.StudentAcademicYearMappingId === row.Id);
            // let section = dbStudentAcademicYearSectionMapping.find((i) => i.StudentAcademicYearMappingId === row.Id);
            row.SectionName = row?.SectionName || '';

            row.FeesDetails = studentFeesList.map(fee => ({
                StudentAcademicYearMappingId: fee.StudentAcademicYearMappingId,
                FeesId: fee.FeesId,
                FeesTitle: fee.FeesTitle,
                PayableAmount: fee.TotalPayableAmount || 0,
                AmountPaid: fee.TotalAmountPaid || 0,
                DiscountAmount: fee.TotalDiscountAmount || 0,
                LateFeesCharge: fee.TotalLateFeesCharge || 0,
                TotalAmount: fee.TotalAmount || 0,
                DueDate: fee.DueDate,
                Note: fee.Note,
            }));

            // Calculate totals
            row.TotalPayableAmount = row.FeesDetails.reduce((sum, f) => sum + (f.PayableAmount || 0), 0);
            row.TotalAmountPaid = row.FeesDetails.reduce((sum, f) => sum + (f.AmountPaid || 0), 0);
            row.TotalDiscountAmount = row.FeesDetails.reduce((sum, f) => sum + (f.DiscountAmount || 0), 0);
            row.TotalLateFeesCharge = row.FeesDetails.reduce((sum, f) => sum + (f.LateFeesCharge || 0), 0);
            row.TotalAmount = row.FeesDetails.reduce((sum, f) => sum + (f.TotalAmount || 0), 0);
            row.TotalAmountPending = row.TotalPayableAmount - row.TotalDiscountAmount - row.TotalAmountPaid;

        });

        // Apply amount filter if specified
        let filteredResults = dbStudentAcademicYearMapping;

        if (body.AmountType && body.Amount) {
            filteredResults = dbStudentAcademicYearMapping.filter(row => {
                const pendingAmount = row.TotalAmountPending || 0;

                switch (body.AmountType) {
                    case enums.AmountFilterType.GreaterThen.value:
                        return pendingAmount >= body.Amount;
                    case enums.AmountFilterType.LessThen.value:
                        return pendingAmount <= body.Amount;
                    case enums.AmountFilterType.Equal.value:
                        return pendingAmount === body.Amount;
                    default:
                        return true;
                }
            });
        }

        result = filteredResults.filter(row => row.TotalAmountPending > 0);

        // result = dbStudentAcademicYearMapping;

    } else if (body.Status == enums.FeesPaymentStatus.Paid.value) {
        let matchCond = {
            // IsDeleted: false,
            BranchId: Number(body.BranchId),
            AcademicYearId: Number(body.AcademicYearId),
            $and: [{ ReceiptDate: { $gte: body.DueStartDate } }, { ReceiptDate: { $lte: body.DueEndDate } }, amountFilter],
        };

        // get fees payments
        let dbFeesReceipt = await db.FeesReceipt.findAll({
            attributes: [
                ['Id', 'ReceiptId'],
                'ReceiptDate',
                'Note',
                'ReceiptNumber',
                'StudentAcademicYearMappingId',
                'IsDeleted',
                'PayableAmount',
                'TotalAmount',
                'LateFeesCharge',
                'DiscountAmount',
                'FeesData',
                'AmountPaid',
                [Sequelize.col('StudentAcademicYearMapping.Student.Id'), 'StudentId'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.FirstName'), 'FirstName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.MiddleName'), 'MiddleName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.LastName'), 'LastName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.FatherName'), 'FatherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.MotherName'), 'MotherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.ParentMobile'), 'ParentMobile'],
                [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                [Sequelize.col('CreatedByData.FirstName'), 'ReceiverFirstName'],
                [Sequelize.col('CreatedByData.LastName'), 'ReceiverLastName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'RollNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UIDNumber'), 'UIDNumber'],
                [Sequelize.col('StudentAcademicYearMapping.StudentAcademicYearSectionMappings.Section.Name'), 'SectionNames'],

            ],

            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: {
                        AcademicYearId: Number(body.AcademicYearId),
                        IsDeleted: false,
                        IsActive: true,
                        ...locationFilter,
                        ...classFilter,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.StudentAcademicYearSectionMapping,
                            as: 'StudentAcademicYearSectionMappings',
                            where: { ...sectionFilter },
                            attributes: [],
                            include:
                            {
                                model: db.Section,
                                attributes: [],
                            },
                        },
                        {
                            model: db.Student,
                            required: true,
                            where: {
                                IsDeleted: false,
                                // IsInActive: false,
                                BranchId: Number(body.BranchId),
                                ...boardFilter,
                            },
                            attributes: [],
                            include: [
                                {
                                    model: db.Board,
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
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
            where: matchCond,
            raw: true,
        });

        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesReceiptId: { $in: dbFeesReceipt.map((i) => i.ReceiptId) },
                ...PaymentMethodFilter,
                ...TxnAndChqNumberFilter,
            },
            attributes: {
                exclude: ['FeesStudentMappingId'],
            },
            raw: true,
        });

        // Collect all FeesId from all receipts FeesData
        const allFeesIds = dbFeesReceipt
            .flatMap((receipt) => {
                const feesData = JSON.parse(receipt.FeesData);
                return feesData.map((f) => f.FeesId);
            })
            .filter(Boolean);

        const uniqueFeesIds = [...new Set(allFeesIds)];

        // Fetch IsForRte and ForStudent from Fees table
        const dbFeesList = await db.Fees.findAll({
            where: {
                Id: uniqueFeesIds,
            },
            attributes: ['Id', 'ForRTEStudent', 'ForStudent'],
            raw: true,
        });

        let feesRteMap = {};
        dbFeesList.forEach((f) => {
            feesRteMap[f.Id] = f.ForRTEStudent;
        });

        dbFeesReceipt.forEach((row) => {
            row.FeesData = JSON.parse(row.FeesData);
            // row.FeesTitle = row.FeesData?.[0]?.FeesTitle || row.FeesData?.[0]?.Title || row.FeesData?.[0]?.Fee?.Title;
            row.FeesData = row.FeesData.map((feeItem) => ({
                ...feeItem,
                ForRTEStudent: feesRteMap[feeItem.FeesId],
            }));
            const title = row.FeesData
            ?.map(fee => {
                const baseTitle = fee.FeesTitle || fee.Title || fee.Fee?.Title || '';
                return fee.ForRTEStudent ? `${baseTitle} (RTE)` : baseTitle;
            })
                .filter(Boolean)
                .join(', ') || null;

            const anyRTE = row.FeesData.some(fee => fee.ForRTEStudent);
            row.FeesTitle = title;
            row.ForRTEStudent = anyRTE ?? false;
        });

        let responseData = [];
        dbFeesPaymentMethod.forEach((row) => {
            let receiptData = dbFeesReceipt.find((i) => i.ReceiptId == row.FeesReceiptId);
            responseData.push({ ...row, ...receiptData });
        });

        //RTE Filter
        if (body.RTEFilter == enums.RTEFilter.True.value) {
            responseData = responseData.filter((row) => row.ForRTEStudent == true);
        } else if(body.RTEFilter == enums.RTEFilter.False.value){
            responseData = responseData.filter((row) => row.ForRTEStudent == false);
        } else {
            responseData;
        }

        result = responseData;

    }
    // 6 is use for discount fees
    else if (body.Status == 6) {
        var dueStartDateFilter = {};
        var dueEndDateFilter = {};

        if (body.DueStartDate) {
            dueStartDateFilter.ReceiptDate = { $gte: body.DueStartDate }
        }
        if (body.DueEndDate) {
            dueEndDateFilter.ReceiptDate = { $lte: body.DueEndDate }
        }
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(body.BranchId),
            AcademicYearId: Number(body.AcademicYearId),
            $and: [
                dueStartDateFilter,
                dueEndDateFilter,
                amountFilter,
                { DiscountAmount: { $gt: 0 } }
            ],
        };

        // get fees payments
        let dbFeesReceipt = await db.FeesReceipt.findAll({
            attributes: [
                ['Id', 'ReceiptId'],
                'ReceiptDate',
                'Note',
                'ReceiptNumber',
                'StudentAcademicYearMappingId',
                'IsDeleted',
                'PayableAmount',
                'TotalAmount',
                'LateFeesCharge',
                'DiscountAmount',
                'FeesData',
                [Sequelize.col('StudentAcademicYearMapping.Student.Id'), 'StudentId'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.FirstName'), 'FirstName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.MiddleName'), 'MiddleName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.LastName'), 'LastName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.FatherName'), 'FatherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.MotherName'), 'MotherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.ParentMobile'), 'ParentMobile'],
                [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                [Sequelize.col('CreatedByData.FirstName'), 'ReceiverFirstName'],
                [Sequelize.col('CreatedByData.LastName'), 'ReceiverLastName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.RollNo'), 'RollNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UIDNumber'), 'UIDNumber'],
                [Sequelize.col('StudentAcademicYearMapping.StudentAcademicYearSectionMappings.Section.Name'), 'SectionNames'],
            ],

            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: {
                        AcademicYearId: Number(body.AcademicYearId),
                        IsDeleted: false,
                        IsActive: true,
                        ...locationFilter,
                        ...classFilter,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.StudentAcademicYearSectionMapping,
                            as: 'StudentAcademicYearSectionMappings',
                            where: { ...sectionFilter },
                            attributes: [],
                            include:
                            {
                                model: db.Section,
                                attributes: [],
                            },
                        },
                        {
                            model: db.Student,
                            required: true,
                            where: {
                                IsDeleted: false,
                                // IsInActive: false,
                                BranchId: Number(body.BranchId),
                                ...boardFilter,
                            },
                            attributes: [],
                            include: [
                                {
                                    model: db.Board,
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
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
            where: matchCond,
            raw: true,
        });

        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesReceiptId: { $in: dbFeesReceipt.map((i) => i.ReceiptId) },
                ...PaymentMethodFilter,
                ...TxnAndChqNumberFilter,
            },
            attributes: {
                exclude: ['FeesStudentMappingId'],
            },
            raw: true,
        });

        dbFeesReceipt.forEach((row) => {
            row.FeesData = JSON.parse(row.FeesData);
            // row.FeesTitle = row.FeesData?.[0]?.FeesTitle || row.FeesData?.[0]?.Title || row.FeesData?.[0]?.Fee?.Title;
            row.FeesTitle = row.FeesData
                ?.map(f => f.FeesTitle || f.Title || f.Fee?.Title)
                .filter(Boolean)
                .join(', ') || null;
        });

        let responseData = [];
        dbFeesPaymentMethod.forEach((row) => {
            let receiptData = dbFeesReceipt.find((i) => i.ReceiptId == row.FeesReceiptId);
            responseData.push({ ...row, ...receiptData });
        });

        result = responseData;

    }

    let dbInstitute = await db.Institute.findOne({
        where: {
            Id: Number(body.InstituteId),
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
    });

    let dbAcademicYear = await db.AcademicYear.findOne({
        where: {
            Id: Number(body.AcademicYearId),
        },
        raw: true,
    });

    return { dbFeesPayments: result, dbAcademicYear: dbAcademicYear, dbInstitute: dbInstitute };
};

// generate pdf for fees payment report
exports.GenerateFeesPaymentReportPDFV2 = async function (dbFeesPayments, dbAcademicYear, dbInstitute, body) {
    var html = await common.readFileAsync(__dirname + '/new-fees-report.html', 'utf8');
    var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

    const browser = await puppeteer.launch({
        headless: 'new',
        executablePath: '/snap/bin/chromium',
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        defaultViewport: { width: 1920, height: 1080 }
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
    dataToReplace.AcademicYearTitle = dbAcademicYear ? dbAcademicYear.Title : '-';
    dataToReplace.ClientLogo = config.clientLogo;
    dataToReplace.ProductLogo = config.productLogo;
    dataToReplace.StartDate = body.DueStartDate;
    dataToReplace.EndDate = body.DueEndDate;
    dataToReplace.FooterNote = '';
    dataToReplace.FeesReportTable = '';

    // Table header
    if (body.Status == enums.FeesPaymentStatus.Paid.value) {
        dataToReplace.FeesSummary = 'Paid-Fee Summary';
        dataToReplace.FooterNote = `<p><strong>Note: </strong><span style="color: red;">*</span> Indicates Fees Receipt is cancelled. </p>`;
        dataToReplace.FeesReportTable += `
                <thead>
                    <tr>
                        <th class="text-center paid">Sr No.</th>
                        <th class="text-center paid">Receipt No.</th>
                        <th class="text-center paid">Receipt Date</th>
                        <th class="text-center paid">Roll No</th>
                        <th class="text-center paid">Student Name</th>
                        <th class="text-center paid">Contact Number</th>
                        <th class="text-center paid">UID Number</th>
                        <th class="text-center paid">Father Name</th>
                        <th class="text-center paid">Class</th>
                        <th class="text-center paid">Board</th>
                        <th class="text-center paid">Section</th>
                        <th class="text-center paid">Total Fees(₹)</th>
                        <th class="text-center paid">Discount Amount</th>
                        <th class="text-center paid">Late Fees Charge(₹)</th>
                        <th class="text-center paid">Amount Paid(₹)</th>
                        <th class="text-center paid">Payment Mode</th>
                        <th class="text-center paid">Transaction No</th>
                        <th class="text-center paid">Bank Name</th>
                        <th class="text-center paid">Cheque No</th>
                        <th class="text-center paid">Cheque Date</th>
                        <th class="text-center paid">Received User</th>
                        <th class="text-center paid">Note</th>
                        <th class="text-center paid">Fees Title</th>
                    </tr>
                </thead>`;
    } else if (body.Status == enums.FeesPaymentStatus.Pending.value) {
        dataToReplace.FeesSummary = 'Pending-Fee Summary';

        dataToReplace.FeesReportTable += `
                <thead>
                    <tr>
                        <th class="text-center paid">Sr No.</th>
                        <th class="text-center paid">Roll No.</th>
                        <th class="text-center paid">Student Name</th>
                        <th class="text-center paid">Contact Number</th>
                        <th class="text-center paid">UID Number</th>
                        <th class="text-center paid">Father Name</th>
                        <th class="text-center paid">Class</th>
                        <th class="text-center paid">Board</th>
                        <th class="text-center paid">Section</th>
                        <th class="text-center paid">Total Fees(₹)</th>
                        <th class="text-center paid">Discount Amount(₹)</th>
                        <th class="text-center paid">Late Fees Charge(₹)</th>
                        <th class="text-center paid">Received Total Fees(₹)</th>
                        <th class="text-center paid">Pending Fees(₹)</th>
                    </tr>
                </thead>`;
    }
    // 6 is use for discount fees
    else if (body.Status == 6) {
        dataToReplace.FeesSummary = 'Discount-Fee Summary';

        dataToReplace.FeesReportTable += `
                <thead>
                    <tr>
                        <th class="text-center paid">Sr No.</th>
                        <th class="text-center paid">Receipt No.</th>
                        <th class="text-center paid">Receipt Date</th>
                        <th class="text-center paid">Roll No</th>
                        <th class="text-center paid">Student Name</th>
                        <th class="text-center paid">Contact Number</th>
                        <th class="text-center paid">UID Number</th>
                        <th class="text-center paid">Father Name</th>
                        <th class="text-center paid">Class</th>
                        <th class="text-center paid">Board</th>
                        <th class="text-center paid">Section</th>
                        <th class="text-center paid">Total Fees(₹)</th>
                        <th class="text-center paid">Deduction Reason</th>
                        <th class="text-center paid">Fees Title</th>
                        <th class="text-center paid">Discount Amount</th>
                    </tr>
                </thead>`;

    }

    dataToReplace.FeesReportTable += `<tbody>`;
    dbFeesPayments.forEach((row, index) => {
        let StudentName = '';
        if (row?.FirstName) StudentName += `${row.FirstName} `;
        if (row?.MiddleName) StudentName += `${row.MiddleName} `;
        if (row?.LastName) StudentName += `${row.LastName}`;

        let ReceivedUserName = '';
        if (row?.ReceiverFirstName) ReceivedUserName += `${row.ReceiverFirstName} `;
        if (row?.ReceiverLastName) ReceivedUserName += `${row.ReceiverLastName}`;

        if (body.Status == enums.FeesPaymentStatus.Paid.value) {
            dataToReplace.FeesReportTable += `
                    <tr>
                        <td class="text-center paid">${index + 1}</td>
                        <td class="text-center paid">${row.ReceiptNumber ? row.ReceiptNumber + `<span style="${row.IsDeleted == true ? 'color: red' : 'display: none'}">*</span>` : '-'}</td>
                        <td class="text-center paid">${row.ReceiptDate}</td>
                        <td class="text-center paid">${row?.RollNo ?? ''}</td>
                        <td class="text-center paid">${StudentName}</td>
                        <td class="text-center paid">${row?.ContactNumber ?? '-'}</td>
                        <td class="text-center paid">${row?.UIDNumber ?? ''}</td>
                        <td class="text-center paid">${row?.FatherName}</td>
                        <td class="text-center paid">${row?.ClassName}</td>
                        <td class="text-center paid">${row?.BoardName}</td>
                        <td class="text-center paid">${row?.SectionNames}</td>
                        <td class="text-right paid">${common.currencyFormat(row?.TotalAmount)}</td>
                        <td class="text-center paid">${common.currencyFormat(row.DiscountAmount)}</td>  
                        <td class="text-right paid">${common.currencyFormat(row?.LateFeesCharge)}</td>
                        <td class="text-right paid">${common.currencyFormat(row?.AmountPaid)}</td>
                        <td class="text-center paid">${enums.FeesPaymentMethod.get(row?.PaymentMethod)?.toString() ? enums.FeesPaymentMethod.get(row?.PaymentMethod)?.toString() : ''}</td>
                        <td class="text-center paid">${row?.TransactionNo ?? ''}</td>
                        <td class="text-center paid">${row?.BankName ?? ''}</td>
                        <td class="text-center paid">${row?.ChequeNo ?? ''}</td>
                        <td class="text-center paid">${row?.ChequeDate ?? ''}</td>
                        <td class="text-center paid">${ReceivedUserName}</td>
                        <td class="text-center paid">${row.Note ?? ''}</td>  
                        <td class="text-center paid">${row.FeesTitle ?? ''}</td>  
                    </tr>
                    `;
        } else if (body.Status == enums.FeesPaymentStatus.Pending.value) {
            dataToReplace.FeesReportTable += `
                    <tr>
                        <td class="text-center paid">${index + 1}</td>
                        <td class="text-center paid">${row?.RollNo ?? ''}</td>
                        <td class="text-center paid">${row?.StudentName}</td>
                        <td class="text-center paid">${row?.ContactNumber ?? ''}</td>
                        <td class="text-center paid">${row?.UIDNumber ?? ''}</td>
                        <td class="text-center paid">${row?.FatherName}</td>
                        <td class="text-center paid">${row?.ClassName}</td>
                        <td class="text-center paid">${row?.BoardName}</td>
                        <td class="text-center paid">${row?.SectionName}</td>
                        <td class="text-right paid">${common.currencyFormat(row.TotalPayableAmount)}</td>
                        <td class="text-right paid">${common.currencyFormat(row.TotalDiscountAmount)}</td>
                        <td class="text-right paid">${common.currencyFormat(row.TotalLateFeesCharge)}</td>
                        <td class="text-right paid">${common.currencyFormat(row.TotalAmountPaid)}</td>
                        <td class="text-right paid">${common.currencyFormat(row.TotalAmountPending)}</td>
                    </tr>
                    `;
        }
        // 6 is use for discount fees
        else if (body.Status == 6) {
            dataToReplace.FeesReportTable += `
                    <tr>
                        <td class="text-center paid">${index + 1}</td>
                        <td class="text-center paid">${row.ReceiptNumber ? row.ReceiptNumber + `<span style="${row.IsDeleted == true ? 'color: red' : 'display: none'}">*</span>` : '-'}</td>
                        <td class="text-center paid">${row.ReceiptDate}</td>
                        <td class="text-center paid">${row?.RollNo ?? ''}</td>
                        <td class="text-center paid">${StudentName}</td>
                        <td class="text-center paid">${row?.ContactNumber ?? '-'}</td>
                        <td class="text-center paid">${row?.UIDNumber ?? ''}</td>
                        <td class="text-center paid">${row?.FatherName}</td>
                        <td class="text-center paid">${row?.ClassName}</td>
                        <td class="text-center paid">${row?.BoardName}</td>
                        <td class="text-center paid">${row?.SectionNames}</td>
                        <td class="text-right paid">${common.currencyFormat(row?.TotalAmount)}</td>
                        <td class="text-center paid">${row.Note ?? ''}</td>  
                        <td class="text-center paid">${row.FeesTitle ?? ''}</td>  
                        <td class="text-center paid">${common.currencyFormat(row.DiscountAmount)}</td>  
                    </tr>
                    `;
        }
    });

    if (body.Status == enums.FeesPaymentStatus.Paid.value) {
        dataToReplace.FeesReportTable += `
                <tr style="border-radius:3px;" scope="col">
                    <td class="border-0 text-right pr-3 paid" colspan="11"><b>Total Amount</b></td>
                    <td class="border-0 text-right paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'TotalAmount'))}</b></td>
                    <td class="border-0 text-right paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'DiscountAmount'))}</b></td>
                    <td class="border-0 text-right paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'LateFeesCharge'))}</b></td>
                    <td class="border-0 text-right paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'AmountPaid'))}</b></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td></td>
                </tr>
        `;
    } else if (body.Status == enums.FeesPaymentStatus.Pending.value) {
        dataToReplace.FeesReportTable += `
                    <tr style="border-radius:3px;" scope="col">
                    <td class="border-0 text-right pr-3 paid" colspan="9"><b>Total Amount</b> </td>
                                        <td class="border-0 text-right pl-3 paid">
                        <b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalPayableAmount'))}</b>
                    </td>
                                                            <td class="border-0 text-right pl-3 paid">
                        <b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount'))}</b>
                    </td>
                                                            <td class="border-0 text-right pl-3 paid">
                        <b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalLateFeesCharge'))}</b>
                    </td>
                                        <td class="border-0 text-right pl-3 paid">
                        <b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPaid'))}</b>
                    </td>
                                        </td>
                    <td class="border-0 text-right pl-3 paid">
                        <b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPending'))}</b>
                    </td>
                `;
    }
    // 6 is use for discount fees
    else if (body.Status == 6) {
        dataToReplace.FeesReportTable += `
                <tr style="border-radius:3px;" scope="col">
                    <td class="border-0 text-right pr-3 paid" colspan="11"><b>Total Amount</b></td>
                    <td class="border-0 text-right paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'TotalAmount'))}</b></td>
                    <td></td>
                    <td></td>
                    <td class="border-0 text-right paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'DiscountAmount'))}</b></td>
                </tr>
        `;
    }

    dataToReplace.FeesReportTable += `</tbody>`;

    var htmlToSend = template(dataToReplace);
    // we are using headless mode
    const page = await browser.newPage();
    // We set the page content as the generated html by handlebars
    await page.setContent(htmlToSend, { waitUntil: 'load' });
    const pdfBuffer = await page.pdf({ printBackground: true, format: 'A4', preferCSSPageSize: true, landscape: true });
    await page.close();
    await browser.close();

    return pdfBuffer;
};

// download fees payment report
exports.DownloadFeesPaymentReportPDFV2 = async function (req, res) {
    try {

        let attendanceReportModel1 = req.body.Status === 6 ? DiscountFeesReportModel : attendanceReportModel
        // validate request data
        let { isValidate, validationError } = await validator(req.body, attendanceReportModel1);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let data = {
            DueStartDate: req.body.DueStartDate,
            DueEndDate: req.body.DueEndDate,
            Status: req.body.Status,
            AcademicYearId: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
            BranchId: Number(req.token.BranchId),
            InstituteId: Number(req.token.InstituteId),
            LocationIds: req.body.LocationIds,
            ClassIds: req.body.ClassIds,
            BoardIds: req.body.BoardIds,
            SectionIds: req.body.SectionIds,
            AmountType: req.body.AmountType,
            Amount: req.body.Amount,
            TransactionType: req.body.TransactionType,
            TxnAndChqNumber: req.body.TxnAndChqNumber,
            PaymentMethod: req.body.PaymentMethod,
            StudentAcademicYearMappingId: req?.body?.StudentAcademicYearMappingId,
            RTEFilter: req.body.RTEFilter,
        };

        const { dbFeesPayments, dbAcademicYear, dbInstitute } = await exports.GetDataForFeeReportV2(data);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let pdfBuffer = await exports.GenerateFeesPaymentReportPDFV2(dbFeesPayments, dbAcademicYear, dbInstitute, data);

        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        res.end(pdfBuffer);
    } catch (error) {
        common.throwException(error, res);
    }
};

// generate excel for fees payment reportV2
exports.GenerateFeesPaymentReportExcelV2 = async function (dbFeesPayments, dbAcademicYear, dbInstitute, body) {

    // generate excel
    const workbook = new excelJS.Workbook(); // Create a new workbook
    const worksheet = workbook.addWorksheet('Fee Report'); // New Worksheet

    // Column for data in excel. key must match data key
    let columns = [];

    // Table header
    if (body.Status == enums.FeesPaymentStatus.Paid.value) {
        columns = [
            { header: 'Sr No', key: 'SrNo' },
            { header: 'Receipt No.', key: 'ReceiptNumber' },
            { header: 'Receipt Date', key: 'ReceiptDate' },
            { header: 'Roll No', key: 'RollNo' },
            { header: 'Is Cancelled', key: 'IsCancelled' },
            { header: 'Student Name', key: 'StudentName' },
            { header: 'Contact Number', key: 'ContactNumber' },
            { header: 'UID Number', key: 'UIDNumber' },
            { header: 'Father Name', key: 'FatherName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Board', key: 'BoardName' },
            { header: 'Section', key: 'SectionNames' },
            { header: 'Total Fees(₹)', key: 'TotalAmount' },
            { header: 'Discount Amount(₹)', key: 'DiscountAmount' },
            { header: 'Late Fees Charge(₹)', key: 'LateFeesCharge' },
            // { header: 'Payable Fees(₹)', key: 'PayableAmount' },
            { header: 'Amount Paid(₹)', key: 'AmountPaid' },
            { header: 'Payment Mode', key: 'PaymentMethod' },
            { header: 'Transaction No', key: 'TransactionNo' },
            { header: 'Bank Name', key: 'BankName' },
            { header: 'Cheque Number', key: 'ChequeNo' },
            { header: 'Cheque Date', key: 'ChequeDate' },
            { header: 'Note', key: 'Note' },
            { header: 'Fees Title', key: 'FeesTitle' },
        ];
    } else if (body.Status == enums.FeesPaymentStatus.Pending.value) {
        columns = [
            { header: 'Sr No', key: 'SrNo' },
            { header: 'Student Name', key: 'StudentName' },
            { header: 'Roll No', key: 'RollNo' },
            { header: 'Contact Name', key: 'ContactNumber' },
            { header: 'UID Number', key: 'UIDNumber' },
            { header: 'Father Name', key: 'FatherName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Board', key: 'BoardName' },
            { header: 'Section', key: 'SectionName' },
            { header: 'Total Amount(₹)', key: 'TotalPayableAmount' },
            { header: 'Discount Amount(₹)', key: 'TotalDiscountAmount' },
            { header: 'Late Fees Charge(₹)', key: 'TotalLateFeesCharge' },
            { header: 'Paid Amount(₹)', key: 'TotalAmountPaid' },
            { header: 'Pending Amount(₹)', key: 'TotalAmountPending' },
        ];
    }
    // 6 is use for discount fees
    else if (body.Status == 6) {
        columns = [
            { header: 'Sr No', key: 'SrNo' },
            { header: 'Receipt No.', key: 'ReceiptNumber' },
            { header: 'Receipt Date', key: 'ReceiptDate' },
            { header: 'Roll No', key: 'RollNo' },
            { header: 'Student Name', key: 'StudentName' },
            { header: 'Contact Number', key: 'ContactNumber' },
            { header: 'UID Number', key: 'UIDNumber' },
            { header: 'Father Name', key: 'FatherName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Board', key: 'BoardName' },
            { header: 'Section', key: 'SectionNames' },
            { header: 'Total Fees(₹)', key: 'TotalAmount' },
            { header: 'Note', key: 'Note' },
            { header: 'Fees Title', key: 'FeesTitle' },
            { header: 'DiscountAmount', key: 'DiscountAmount' },
        ];
    }

    // adding institute name
    worksheet.addRow([dbInstitute.Name]);

    // merge by start row, start column, end row, end column
    worksheet.mergeCells(1, 1, 1, columns.length);
    let titleRow = worksheet.getRow(1);
    titleRow.font = { bold: true };
    titleRow.alignment = { vertical: 'middle', horizontal: 'center' };

    // adding session title and dates
    worksheet.addRow(['Session', dbAcademicYear ? dbAcademicYear.Title : '-']);
    worksheet.addRow(['From Date', body.DueStartDate ? body.DueStartDate : '-']);
    worksheet.addRow(['To Date', body.DueEndDate ? body.DueEndDate : '-']);
    // worksheet.addRow(['Location', body?.LocationNames ? body?.LocationNames : '-']);
    // worksheet.addRow(['Board', body?.BoardNames ? body?.BoardNames : '-']);
    // worksheet.addRow(['Class', body?.ClassNames ? body?.ClassNames : '-']);

    ['A2', 'A3', 'A4'].map((key) => {
        worksheet.getCell(key).font = { bold: true };
    });

    // Table Head Row
    let tableHeadRow = worksheet.getRow(6);
    tableHeadRow.values = columns.map((i) => i.header);
    tableHeadRow.font = { bold: true };

    // Adding keys in excel
    worksheet.columns = columns.map((i) => {
        return { key: i.key };
    });

    // force the columns to be at least 15.
    worksheet.columns.forEach((column) => {
        column.width = 15;
    });

    // Dump all the data into Excel
    await dbFeesPayments.forEach((data, index) => {
        let StudentName = '';
        if (data?.FirstName) StudentName += `${data.FirstName} `;
        if (data?.MiddleName) StudentName += `${data.MiddleName} `;
        if (data?.LastName) StudentName += `${data.LastName}`;

        // let ReceivedUserName = '';
        // if (data?.ReceiverFirstName) ReceivedUserName += `${data.ReceiverFirstName} `;

        if (body.Status == enums.FeesPaymentStatus.Paid.value) {
            worksheet.addRow({
                SrNo: index + 1,
                ReceiptNumber: data?.ReceiptNumber ?? '-',
                ReceiptDate: data?.ReceiptDate,
                RollNo: data?.RollNo,
                IsCancelled: data?.IsDeleted == true ? 'Yes' : 'No',
                StudentName: StudentName,
                ContactNumber: data?.ContactNumber,
                UIDNumber: data?.UIDNumber,
                FatherName: data.FatherName,
                ClassName: data.ClassName,
                BoardName: data.BoardName,
                SectionNames: data.SectionNames,
                TotalAmount: common.currencyFormat(data?.TotalAmount),
                DiscountAmount: common.currencyFormat(data?.DiscountAmount),
                LateFeesCharge: common.currencyFormat(data?.LateFeesCharge),
                // PayableAmount: common.currencyFormat(data?.PayableAmount),
                // AmountPaid: common.currencyFormat(data?.PayableAmount + data?.LateFeesCharge),
                AmountPaid: common.currencyFormat(data?.AmountPaid),
                PaymentMethod: enums.FeesPaymentMethod.get(data?.PaymentMethod)?.toString(),
                TransactionNo: data?.TransactionNo,
                BankName: data?.BankName,
                ChequeNo: data?.ChequeNo,
                ChequeDate: data?.ChequeDate,
                Note: data?.Note ?? '-',
                FeesTitle: data.FeesTitle,
            });
        } else if (body.Status == enums.FeesPaymentStatus.Pending.value) {
            worksheet.addRow({
                SrNo: index + 1,
                StudentName: data.StudentName,
                RollNo: data?.RollNo,
                ContactNumber: data?.ContactNumber,
                UIDNumber: data?.UIDNumber,
                FatherName: data.FatherName,
                ClassName: data.ClassName,
                BoardName: data.BoardName,
                SectionName: data.SectionName,
                TotalPayableAmount: common.currencyFormat(data?.TotalPayableAmount),
                TotalDiscountAmount: common.currencyFormat(data?.TotalDiscountAmount),
                TotalLateFeesCharge: common.currencyFormat(data?.TotalLateFeesCharge),
                TotalAmountPaid: common.currencyFormat(data?.TotalAmountPaid),
                TotalAmountPending: common.currencyFormat(data?.TotalAmountPending),
            });
        }
        // 6 is use for discount fees
        else if (body.Status == 6) {
            worksheet.addRow({
                SrNo: index + 1,
                ReceiptNumber: data?.ReceiptNumber ?? '-',
                ReceiptDate: data?.ReceiptDate,
                RollNo: data?.RollNo,
                IsCancelled: data?.IsDeleted == true ? 'Yes' : 'No',
                StudentName: StudentName,
                ContactNumber: data?.ContactNumber,
                UIDNumber: data?.UIDNumber,
                FatherName: data.FatherName,
                ClassName: data.ClassName,
                BoardName: data.BoardName,
                SectionNames: data.SectionNames,
                TotalAmount: common.currencyFormat(data?.TotalAmount),
                Note: data?.Note ?? '-',
                FeesTitle: data.FeesTitle,
                DiscountAmount: common.currencyFormat(data?.DiscountAmount),
            });
        }
    });

    if (body.Status == enums.FeesPaymentStatus.Paid.value) {
        worksheet.addRow({
            SrNo: null,
            ReceiptNumber: null,
            ReceiptDate: null,
            RollNo: null,
            IsCancelled: null,
            StudentName: null,
            ContactNumber: null,
            UIDNumber: null,
            FatherName: null,
            ClassName: null,
            BoardName: null,
            SectionNames: null,
            TotalAmount: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'TotalAmount'
                )
            ),
            DiscountAmount: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'DiscountAmount'
                )
            ),
            LateFeesCharge: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'LateFeesCharge'
                )
            ),
            // PayableAmount: common.currencyFormat(
            //     _.sumBy(
            //         dbFeesPayments.filter((i) => i.IsDeleted == false),
            //         'PayableAmount'
            //     )
            // ),
            // AmountPaid: common.currencyFormat(
            //     _.sumBy(
            //         dbFeesPayments.filter((i) => i.IsDeleted == false),
            //         'PayableAmount'
            //     ) +
            //         _.sumBy(
            //             dbFeesPayments.filter((i) => i.IsDeleted == false),
            //             'LateFeesCharge'
            //         )
            // ),
            AmountPaid: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'AmountPaid'
                )
            ),
            PaymentMethod: null,
            TransactionNo: null,
            BankName: null,
            ChequeNo: null,
            ChequeDate: null,
            ReceivedUserName: null,
            Note: null,
            FeesTitle: null,
        });
    } else if (body.Status == enums.FeesPaymentStatus.Pending.value) {
        worksheet.addRow({
            SrNo: null,
            StudentName: null,
            RollNo: null,
            ContactNumber: null,
            UIDNumber: null,
            FatherName: null,
            ClassName: null,
            BoardName: null,
            SectionName: null,
            TotalPayableAmount: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalPayableAmount')),
            TotalDiscountAmount: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount')),
            TotalLateFeesCharge: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalLateFeesCharge')),
            TotalAmountPaid: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPaid')),
            TotalAmountPending: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPending')),
        });
    }
    // 6 is use for discount fees
    else if (body.Status == 6) {
        worksheet.addRow({
            SrNo: null,
            ReceiptNumber: null,
            ReceiptDate: null,
            RollNo: null,
            IsCancelled: null,
            StudentName: null,
            ContactNumber: null,
            UIDNumber: null,
            FatherName: null,
            ClassName: null,
            BoardName: null,
            SectionNames: null,
            TotalAmount: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'TotalAmount'
                )
            ),
            Note: null,
            FeesTitle: null,
            DiscountAmount: common.currencyFormat(
                _.sumBy(
                    dbFeesPayments.filter((i) => i.IsDeleted == false),
                    'DiscountAmount'
                )
            ),
        });
    }

    return workbook;
};

// download excel fees payment report
exports.DownloadFeesPaymentReportExcelV2 = async function (req, res) {
    try {
        let attendanceReportModel1 = req.body.Status === 6 ? DiscountFeesReportModel : attendanceReportModel
        // validate request data
        let { isValidate, validationError } = await validator(req.body, attendanceReportModel1);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let data = {
            DueStartDate: req.body.DueStartDate,
            DueEndDate: req.body.DueEndDate,
            Status: req.body.Status,
            AcademicYearId: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
            BranchId: Number(req.token.BranchId),
            InstituteId: Number(req.token.InstituteId),
            LocationIds: req.body.LocationIds,
            ClassIds: req.body.ClassIds,
            BoardIds: req.body.BoardIds,
            SectionIds: req.body.SectionIds,
            AmountType: req.body.AmountType,
            Amount: req.body.Amount,
            TransactionType: req.body.TransactionType,
            TxnAndChqNumber: req.body.TxnAndChqNumber,
            PaymentMethod: req.body.PaymentMethod,
            StudentAcademicYearMappingId: req?.body?.StudentAcademicYearMappingId,
            RTEFilter: req.body.RTEFilter,
        };

        const { dbFeesPayments, dbAcademicYear, dbInstitute } = await exports.GetDataForFeeReportV2(data);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let fileName = (data.Status == enums.FeesPaymentStatus.Pending.value) ? "PendingFeeReport" : "PaidFeeReport";

        let workbook = await exports.GenerateFeesPaymentReportExcelV2(dbFeesPayments, dbAcademicYear, dbInstitute, data);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + `${fileName}.xlsx`);
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Fee Collection Report

const FeeCollectionReportModel = {
    DueStartDate: 'required',
    DueEndDate: 'required',
};

const PublishedFeeReportModel = {
    LocationIds: 'required',
    BoardIds: 'required',
    ClassIds: 'required',
    // SectionIds: 'required',
};

exports.GetAllPaymentForFeeCollectionReport = async function (req, res) {
    try {

        // validate request data
        let { isValidate, validationError } = await validator(req.body, FeeCollectionReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            $and: [{ ReceiptDate: { $gte: req.body.DueStartDate } }, { ReceiptDate: { $lte: req.body.DueEndDate } }],
        };

        // get fees payments
        let dbFeesReceipt = await db.FeesReceipt.findAll({
            attributes: [
                ['Id', 'ReceiptId'],
                'ReceiptDate',
                'Note',
                'ReceiptNumber',
                'StudentAcademicYearMappingId',
                'IsDeleted',
                'PayableAmount',
                'TotalAmount',
                'LateFeesCharge',
                'DiscountAmount',
                'DiscountAmount',
                'FeesData',
                [Sequelize.col('StudentAcademicYearMapping.Student.Id'), 'StudentId'],
                [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'FirstName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.MotherName'), 'MotherName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.ParentMobile'), 'ParentMobile'],
                [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
                [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
                [Sequelize.col('CreatedByData.FirstName'), 'ReceiverFirstName'],
                [Sequelize.col('CreatedByData.LastName'), 'ReceiverLastName'],
                [Sequelize.col('StudentAcademicYearMapping.Student.UIDNumber'), 'UIDNumber'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.MiddleName'),
                        ' ',
                        Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('CreatedByData.FirstName'),
                        ' ',
                        Sequelize.col('CreatedByData.LastName')
                    ),
                    'ReceivedUserName',
                ],
            ],
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: {
                        AcademicYearId: Number(req.token.AcademicYearId),
                        IsDeleted: false,
                        IsActive: true,
                        // ...locationFilter,
                        // ...classFilter,
                    },
                    attributes: [],
                    include: [
                        {
                            model: db.Student,
                            required: true,
                            where: {
                                IsDeleted: false,
                                // IsInActive: false,
                                BranchId: Number(req.token.BranchId),
                                // ...boardFilter,
                            },
                            attributes: [],
                            include: [
                                {
                                    model: db.Board,
                                    attributes: [],
                                },
                                {
                                    model: db.UserProfile,
                                    attributes: []
                                }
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
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
            where: matchCond,
            raw: true,
        });

        // Get Fees Payment Method
        let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
            where: {
                FeesReceiptId: { $in: dbFeesReceipt.map((i) => i.ReceiptId) },
            },
            attributes: {
                exclude: ['FeesStudentMappingId'],
            },
            raw: true,
        });

        // Get Section Details
        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbFeesReceipt.map((i) => i.StudentAcademicYearMappingId) },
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

        dbFeesReceipt.forEach((row) => {
            let studentSections = dbStudentAcademicYearSectionMapping.filter(
                (i) => i.StudentAcademicYearMappingId == row.StudentAcademicYearMappingId
            );
            row.SectionNames = studentSections.map((i) => i.SectionName).join(',');
            row.FeesData = JSON.parse(row.FeesData);
            row.FeesType = row.FeesData?.[0]?.FeesType
            // row.FeesTitle = row.FeesData?.[0]?.FeesTitle || row.FeesData?.[0]?.Title || row.FeesData?.[0]?.Fee?.Title;
            row.FeesTitle = row.FeesData
                ?.map(f => f.FeesTitle || f.Title || f.Fee?.Title)
                .filter(Boolean)
                .join(', ') || null;
        });

        let responseData = [];
        dbFeesPaymentMethod.forEach((row) => {
            let receiptData = dbFeesReceipt.find((i) => i.ReceiptId == row.FeesReceiptId);
            responseData.push({ ...row, ...receiptData });
        });

        // auditLog
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        // response
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            total: responseData.length,
        });

    } catch (error) {
        common.throwException(error, res);
    }
}

// Get data for fee FeeCollectionReport
exports.GetDataForPaymentForFeeCollectionReport = async (body) => {

    let matchCond = {
        IsDeleted: false,
        BranchId: Number(body.BranchId),
        AcademicYearId: Number(body.AcademicYearId),
        $and: [{ ReceiptDate: { $gte: body.DueStartDate } }, { ReceiptDate: { $lte: body.DueEndDate } }],
    };

    // get fees payments
    let dbFeesReceipt = await db.FeesReceipt.findAll({
        attributes: [
            ['Id', 'ReceiptId'],
            'ReceiptDate',
            'Note',
            'ReceiptNumber',
            'StudentAcademicYearMappingId',
            'IsDeleted',
            'PayableAmount',
            'TotalAmount',
            'LateFeesCharge',
            'DiscountAmount',
            'FeesData',
            [Sequelize.col('StudentAcademicYearMapping.Student.Id'), 'StudentId'],
            [Sequelize.col('StudentAcademicYearMapping.Student.FirstName'), 'FirstName'],
            [Sequelize.col('StudentAcademicYearMapping.Student.MotherName'), 'MotherName'],
            [Sequelize.col('StudentAcademicYearMapping.Student.ParentMobile'), 'ParentMobile'],
            [Sequelize.col('StudentAcademicYearMapping.Student.EnrolmentNo'), 'EnrolmentNo'],
            [Sequelize.col('StudentAcademicYearMapping.Student.SchoolSrNo'), 'SchoolSrNo'],
            [Sequelize.col('StudentAcademicYearMapping.Location.Name'), 'LocationName'],
            [Sequelize.col('StudentAcademicYearMapping.Student.Board.Name'), 'BoardName'],
            [Sequelize.col('StudentAcademicYearMapping.Class.Name'), 'ClassName'],
            [Sequelize.col('CreatedByData.FirstName'), 'ReceiverFirstName'],
            [Sequelize.col('CreatedByData.LastName'), 'ReceiverLastName'],
            [Sequelize.col('StudentAcademicYearMapping.Student.UIDNumber'), 'UIDNumber'],
            [
                Sequelize.fn(
                    'concat',
                    Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.FirstName'),
                    ' ',
                    Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.MiddleName'),
                    ' ',
                    Sequelize.col('StudentAcademicYearMapping.Student.UserProfile.LastName')
                ),
                'StudentName',
            ],
        ],

        include: [
            {
                model: db.StudentAcademicYearMapping,
                where: {
                    AcademicYearId: Number(body.AcademicYearId),
                    IsDeleted: false,
                    IsActive: true,
                    // ...locationFilter,
                    // ...classFilter,
                },
                attributes: [],
                include: [
                    {
                        model: db.Student,
                        required: true,
                        where: {
                            IsDeleted: false,
                            // IsInActive: false,
                            BranchId: Number(body.BranchId),
                            // ...boardFilter,
                        },
                        attributes: [],
                        include: [
                            {
                                model: db.Board,
                                attributes: [],
                            },
                            {
                                model: db.UserProfile,
                                attributes: []
                            }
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
            },
            {
                model: db.User,
                as: 'CreatedByData',
                attributes: [],
            },
        ],
        where: matchCond,
        raw: true,
    });

    // Get Fees Payment Method
    let dbFeesPaymentMethod = await db.FeesPaymentMethod.findAll({
        where: {
            FeesReceiptId: { $in: dbFeesReceipt.map((i) => i.ReceiptId) },
        },
        attributes: {
            exclude: ['FeesStudentMappingId'],
        },
        raw: true,
    });

    // Get Section Details
    let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
        where: {
            StudentAcademicYearMappingId: { $in: dbFeesReceipt.map((i) => i.StudentAcademicYearMappingId) },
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

    dbFeesReceipt.forEach((row) => {
        let studentSections = dbStudentAcademicYearSectionMapping.filter(
            (i) => i.StudentAcademicYearMappingId == row.StudentAcademicYearMappingId
        );
        row.SectionNames = studentSections.map((i) => i.SectionName).join(',');
        row.FeesData = JSON.parse(row.FeesData);
        row.FeesType = row.FeesData?.[0]?.FeesType
        // row.FeesTitle = row.FeesData?.[0]?.FeesTitle || row.FeesData?.[0]?.Title || row.FeesData?.[0]?.Fee?.Title;
        row.FeesTitle = row.FeesData
            ?.map(f => f.FeesTitle || f.Title || f.Fee?.Title)
            .filter(Boolean)
            .join(', ') || null;
    });

    // response
    let responseData = [];
    dbFeesPaymentMethod.forEach((row) => {
        let receiptData = dbFeesReceipt.find((i) => i.ReceiptId == row.FeesReceiptId);
        responseData.push({ ...row, ...receiptData });
    });


    // Institute data
    let dbInstitute = await db.Institute.findOne({
        where: {
            Id: Number(body.InstituteId),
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
    });

    // Academic Data
    let dbAcademicYear = await db.AcademicYear.findOne({
        where: {
            Id: Number(body.AcademicYearId),
        },
        raw: true,
    });

    return { dbFeesPayments: responseData, dbAcademicYear: dbAcademicYear, dbInstitute: dbInstitute };
};

// generate pdf for FeeCollectionReport
exports.GeneratePaymentForFeeCollectionReportPDF = async function (dbFeesPayments, dbAcademicYear, dbInstitute, body) {
    var html = await common.readFileAsync(__dirname + '/new-fees-report.html', 'utf8');
    var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

    const browser = await puppeteer.launch({
        headless: 'new',
        executablePath: '/snap/bin/chromium',
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        defaultViewport: { width: 1920, height: 1080 }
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
    dataToReplace.AcademicYearTitle = dbAcademicYear ? dbAcademicYear.Title : '-';
    dataToReplace.ClientLogo = config.clientLogo;
    dataToReplace.ProductLogo = config.productLogo;
    dataToReplace.StartDate = body.DueStartDate;
    dataToReplace.EndDate = body.DueEndDate;
    dataToReplace.FooterNote = '';
    dataToReplace.FeesReportTable = '';

    // Table header
    dataToReplace.FeesSummary = 'Fees-Collection Summary';
    // dataToReplace.FooterNote = `<p><strong>Note: </strong><span style="color: red;">*</span> Indicates Fees Receipt is cancelled. </p>`;
    dataToReplace.FeesReportTable += `
                <thead>
                    <tr>
                        <th class="text-center paid">Sr No.</th>
                        <th class="text-center paid">Receipt No.</th>
                        <th class="text-center paid">Student Name</th>
                        <th class="text-center paid">UID Number</th>
                        <th class="text-center paid">Fees Title</th>
                        <th class="text-center paid">Fees Type</th>
                        <th class="text-center paid">Total Fees(₹)</th>
                        <th class="text-center paid">Discount Amount</th>
                        <th class="text-center paid">Late Fees Charge(₹)</th>
                        <th class="text-center paid">Amount Paid(₹)</th>
                        <th class="text-center paid">Payment Mode</th>
                        <th class="text-center paid">Txn Number</th>
                        <th class="text-center paid">Txn Date</th>
                        <th class="text-center paid">Received User</th>
                    </tr>
                </thead>`;


    // table body
    dataToReplace.FeesReportTable += `<tbody>`;
    dbFeesPayments.forEach((row, index) => {

        let ReceivedUserName = '';
        if (row?.ReceiverFirstName) ReceivedUserName += `${row.ReceiverFirstName} `;
        if (row?.ReceiverLastName) ReceivedUserName += `${row.ReceiverLastName}`;

        dataToReplace.FeesReportTable += `
                    <tr>
                        <td class="text-center paid">${index + 1}</td>
                        <td class="text-center paid">${row.ReceiptNumber}</td>
                        <td class="text-center paid">${row?.StudentName}</td>
                        <td class="text-center paid">${row?.UIDNumber ?? ''}</td>
                        <td class="text-center paid">${row?.FeesTitle}</td>
                        <td class="text-center paid">${enums.FeesType.get(row?.FeesType)}</td>
                        <td class="text-center paid">${common.currencyFormat(row?.TotalAmount)}</td>
                        <td class="text-center paid">${common.currencyFormat(row.DiscountAmount)}</td>  
                        <td class="text-center paid">${common.currencyFormat(row?.LateFeesCharge)}</td>
                        <td class="text-center paid">${common.currencyFormat(row?.AmountPaid)}</td>
                        <td class="text-center paid">${enums.FeesPaymentMethod.get(row?.PaymentMethod)?.toString() ? enums.FeesPaymentMethod.get(row?.PaymentMethod)?.toString() : ''}</td>
                        <td class="text-center paid">${row?.TransactionNo ?? ''}</td>
                        <td class="text-center paid">${row?.TransactionDate ?? ''}</td>
                        <td class="text-center paid">${ReceivedUserName}</td>
                    </tr>
                    `;
    }
    );

    // table footer
    dataToReplace.FeesReportTable += `
                <tr style="border-radius:3px;" scope="col">
                    <td class="border-0 text-center pr-3 paid" colspan="6"><b>Total Amount</b></td>
                    <td class="border-0 text-center paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'TotalAmount'))}</b></td>
                    <td class="border-0 text-center paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'DiscountAmount'))}</b></td>
                    <td class="border-0 text-center paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'LateFeesCharge'))}</b></td>
                    <td class="border-0 text-center paid"><b>${common.currencyFormat(_.sumBy(dbFeesPayments.filter(i => !i.IsDeleted), 'AmountPaid'))}</b></td>
                `;

    dataToReplace.FeesReportTable += `</tbody>`;

    var htmlToSend = template(dataToReplace);
    // we are using headless mode
    const page = await browser.newPage();
    // We set the page content as the generated html by handlebars
    await page.setContent(htmlToSend, { waitUntil: 'load' });
    const pdfBuffer = await page.pdf({ printBackground: true, format: 'A4', preferCSSPageSize: true, landscape: true });
    await page.close();
    await browser.close();

    return pdfBuffer;
};

// download FeeCollectionReportPDF
exports.DownloadPaymentForFeeCollectionReportPDF = async function (req, res) {
    try {

        // validate request data
        let { isValidate, validationError } = await validator(req.body, FeeCollectionReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let data = {
            DueStartDate: req.body.DueStartDate,
            DueEndDate: req.body.DueEndDate,
            AcademicYearId: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
            BranchId: Number(req.token.BranchId),
            InstituteId: Number(req.token.InstituteId),
        };

        const { dbFeesPayments, dbAcademicYear, dbInstitute } = await exports.GetDataForPaymentForFeeCollectionReport(data);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let pdfBuffer = await exports.GeneratePaymentForFeeCollectionReportPDF(dbFeesPayments, dbAcademicYear, dbInstitute, data);

        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });

        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        res.end(pdfBuffer);

    } catch (error) {
        common.throwException(error, res);
    }
};

// generate excel for Fees Collection Report
exports.GeneratePaymentForFeeCollectionReportExcel = async function (dbFeesPayments, dbAcademicYear, dbInstitute, body) {

    // generate excel
    const workbook = new excelJS.Workbook(); // Create a new workbook
    const worksheet = workbook.addWorksheet('Fee Report'); // New Worksheet

    // Column for data in excel. key must match data key
    let columns = [];

    // Table header
    columns = [
        { header: 'Sr No', key: 'SrNo' },
        { header: 'Receipt No.', key: 'ReceiptNumber' },
        // { header: 'Is Cancelled', key: 'IsCancelled' },
        { header: 'Student Name', key: 'StudentName' },
        { header: 'UID Number', key: 'UIDNumber' },
        { header: 'Fees Title', key: 'FeesTitle' },
        { header: 'Fees Type', key: 'FeesType' },
        { header: 'Total Fees(₹)', key: 'TotalAmount' },
        { header: 'Discount Amount(₹)', key: 'DiscountAmount' },
        { header: 'Late Fees Charge(₹)', key: 'LateFeesCharge' },
        // { header: 'Payable Fees(₹)', key: 'PayableAmount' },
        // { header: 'Amount Paid(₹)', key: 'AmountPaid' },
        { header: 'Payment Mode', key: 'PaymentMethod' },
        { header: 'Transaction No', key: 'TransactionNo' },
        { header: 'Transaction Date', key: 'TransactionDate' },
        { header: 'Received User', key: 'ReceivedUserName' },
    ];

    // adding institute name
    worksheet.addRow([dbInstitute.Name]);

    // merge by start row, start column, end row, end column
    worksheet.mergeCells(1, 1, 1, columns.length);
    let titleRow = worksheet.getRow(1);
    titleRow.font = { bold: true };
    titleRow.alignment = { vertical: 'middle', horizontal: 'center' };

    // adding session title and dates
    worksheet.addRow(['Session', dbAcademicYear ? dbAcademicYear.Title : '-']);
    worksheet.addRow(['From Date', body.DueStartDate ? body.DueStartDate : '-']);
    worksheet.addRow(['To Date', body.DueEndDate ? body.DueEndDate : '-']);
    // worksheet.addRow(['Location', body?.LocationNames ? body?.LocationNames : '-']);
    // worksheet.addRow(['Board', body?.BoardNames ? body?.BoardNames : '-']);
    // worksheet.addRow(['Class', body?.ClassNames ? body?.ClassNames : '-']);

    ['A2', 'A3', 'A4'].map((key) => {
        worksheet.getCell(key).font = { bold: true };
    });

    // Table Head Row
    let tableHeadRow = worksheet.getRow(6);
    tableHeadRow.values = columns.map((i) => i.header);
    tableHeadRow.font = { bold: true };

    // Adding keys in excel
    worksheet.columns = columns.map((i) => {
        return { key: i.key };
    });

    // force the columns to be at least 15.
    worksheet.columns.forEach((column) => {
        column.width = 15;
    });

    // Dump all the data into Excel
    await dbFeesPayments.forEach((data, index) => {

        let ReceivedUserName = '';
        if (data?.ReceiverFirstName) ReceivedUserName += `${data.ReceiverFirstName} `;

        worksheet.addRow({
            SrNo: index + 1,
            ReceiptNumber: data?.ReceiptNumber ?? '-',
            // IsCancelled: data?.IsDeleted == true ? 'Yes' : 'No',
            StudentName: data?.StudentName,
            UIDNumber: data?.UIDNumber,
            FeesTitle: data?.FeesTitle,
            FeesType: enums.FeesType.get(data.FeesType),
            TotalAmount: common.currencyFormat(data?.TotalAmount),
            DiscountAmount: common.currencyFormat(data?.DiscountAmount),
            LateFeesCharge: common.currencyFormat(data?.LateFeesCharge),
            // PayableAmount: common.currencyFormat(data?.PayableAmount),
            // AmountPaid: common.currencyFormat(data?.PayableAmount + data?.LateFeesCharge),
            AmountPaid: common.currencyFormat(data?.AmountPaid),
            PaymentMethod: enums.FeesPaymentMethod.get(data?.PaymentMethod)?.toString(),
            TransactionNo: data?.TransactionNo,
            TransactionDate: data?.TransactionDate,
            ReceivedUserName: ReceivedUserName,
        });
    }
    );

    worksheet.addRow({
        SrNo: 'Total',
        ReceiptNumber: null,
        // IsCancelled: null,
        StudentName: null,
        UIDNumber: null,
        FeesType: null,
        FeesTitle: null,
        TotalAmount: common.currencyFormat(
            _.sumBy(
                dbFeesPayments.filter((i) => i.IsDeleted == false),
                'TotalAmount'
            )
        ),
        DiscountAmount: common.currencyFormat(
            _.sumBy(
                dbFeesPayments.filter((i) => i.IsDeleted == false),
                'DiscountAmount'
            )
        ),
        LateFeesCharge: common.currencyFormat(
            _.sumBy(
                dbFeesPayments.filter((i) => i.IsDeleted == false),
                'LateFeesCharge'
            )
        ),
        // PayableAmount: common.currencyFormat(
        //     _.sumBy(
        //         dbFeesPayments.filter((i) => i.IsDeleted == false),
        //         'PayableAmount'
        //     )
        // ),
        // AmountPaid: common.currencyFormat(
        //     _.sumBy(
        //         dbFeesPayments.filter((i) => i.IsDeleted == false),
        //         'PayableAmount'
        //     ) +
        //         _.sumBy(
        //             dbFeesPayments.filter((i) => i.IsDeleted == false),
        //             'LateFeesCharge'
        //         )
        // ),
        AmountPaid: common.currencyFormat(
            _.sumBy(
                dbFeesPayments.filter((i) => i.IsDeleted == false),
                'AmountPaid'
            )
        ),
        PaymentMethod: null,
        TransactionNo: null,
        TransactionDate: null,
        ReceivedUserName: null,
    });


    return workbook;
};

// download excel fees payment report
exports.DownloadPaymentForFeesCollectionReportExcel = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, FeeCollectionReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let data = {
            DueStartDate: req.body.DueStartDate,
            DueEndDate: req.body.DueEndDate,
            AcademicYearId: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
            BranchId: Number(req.token.BranchId),
            InstituteId: Number(req.token.InstituteId),
        };

        const { dbFeesPayments, dbAcademicYear, dbInstitute } = await exports.GetDataForPaymentForFeeCollectionReport(data);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let fileName = "FeesCollectionReport";

        let workbook = await exports.GeneratePaymentForFeeCollectionReportExcel(dbFeesPayments, dbAcademicYear, dbInstitute, data);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + `${fileName}.xlsx`);
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return workbook.xlsx.write(res).then(function () {
            res.status(HttpStatusCode.OK).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Published Fees Report
exports.GetAllDataForPublishedFeeReport = async function (req, res) {
    try {

        // validate request data
        let { isValidate, validationError } = await validator(req.body, PublishedFeeReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        var classFilter = {};
        var locationFilter = {};
        var boardFilter = {};
        var sectionFilter = {};

        // filters
        if (req.body?.ClassIds?.length > 0) {
            classFilter.ClassId = { $in: req.body?.ClassIds };
        }
        if (req.body?.LocationIds?.length > 0) {
            locationFilter.LocationId = { $in: req.body?.LocationIds };
        }
        if (req.body?.BoardIds?.length > 0) {
            boardFilter.Id = { $in: req.body?.BoardIds };
        }
        if (req.body?.SectionIds?.length > 0) {
            sectionFilter.Id = { $in: req.body?.SectionIds };
        }

        // get find all students
        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: {
                AcademicYearId: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
                IsDeleted: false,
                IsActive: true,
                ...locationFilter,
                ...classFilter
            },
            attributes: [
                'Id',
                'AcademicYearId',
                'StudentId',
                'ClassId',
                'LocationId',
                ['Id', 'StudentAcademicYearMappingId'],
                [Sequelize.col('Student.Id'), 'StudentId'],
                [Sequelize.col('Student.UserProfile.MiddleName'), 'MiddleName'],
                [Sequelize.col('Student.FatherName'), 'FatherName'],
                [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UserProfile.AddressLine1'), 'AddressLine1'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UIDNumber'), 'UIDNumber'],
                [Sequelize.col('Student.RollNo'), 'RollNo'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [
                    Sequelize.fn(
                        'concat',
                        Sequelize.col('Student.UserProfile.FirstName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.MiddleName'),
                        ' ',
                        Sequelize.col('Student.UserProfile.LastName')
                    ),
                    'StudentName',
                ],
            ],
            include: [
                {
                    model: db.Student,
                    required: true,
                    // where: StudentCond,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            required: true,
                            attributes: [],
                        },
                        {
                            model: db.Board,
                            where: {
                                ...boardFilter
                            },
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
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    attributes: [],
                    include:
                    {
                        model: db.Section,
                        where: {
                            ...sectionFilter
                        },
                        attributes: [],
                    },
                    required: true
                },
            ],
            order: [
                [{ model: db.Class }, 'Name', 'ASC'],
                [{ model: db.Student }, 'FirstName', 'ASC'],
            ],
        });

        dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

        // Get fees payments for these students
        const dbFeesPayments = await db.FeesStudentMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map(i => i.Id) },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: [
                'StudentAcademicYearMappingId',
                'Note',
                [Sequelize.col('FeesIdData.Title'), 'FeesTitle'],
                [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayableAmount'],
                [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
                [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscountAmount'],
                [Sequelize.fn('SUM', Sequelize.col('LateFeesCharge')), 'TotalLateFeesCharge'],
                // [Sequelize.fn('SUM', Sequelize.col('TotalAmount')), 'TotalAmount'],
                [Sequelize.literal('TotalAmount'), 'TotalAmount']
            ],
            include: [

                {
                    model: db.Fees,
                    as: 'FeesIdData',
                    attributes: [],
                    required: false,
                    where: {
                        IsDeleted: false,
                        ...boardFilter,
                        ...locationFilter,
                        BranchId: req.token.BranchId,
                    },
                }],
            group: ['StudentAcademicYearMappingId', 'FeesIdData.Title', 'Note', 'TotalAmount'],
            raw: true,
        });

        // Academic Data
        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
            },
            raw: true,
        });

        // Combine all data
        dbStudentAcademicYearMapping.forEach((row) => {
            let studentFeesList = dbFeesPayments.filter((i) => i.StudentAcademicYearMappingId === row.Id);

            // let section = dbStudentAcademicYearSectionMapping.find((i) => i.StudentAcademicYearMappingId === row.Id);
            row.SectionName = row?.SectionName || '';
            row.AcademicName = dbAcademicYear.Title

            row.FeesDetails = studentFeesList.map(fee => ({
                StudentAcademicYearMappingId: fee.StudentAcademicYearMappingId,
                FeesId: fee.FeesId,
                FeesTitle: fee.FeesTitle,
                PayableAmount: fee.TotalPayableAmount || 0,
                AmountPaid: fee.TotalAmountPaid || 0,
                DiscountAmount: fee.TotalDiscountAmount || 0,
                LateFeesCharge: fee.TotalLateFeesCharge || 0,
                TotalAmount: fee.TotalAmount || 0,
                DueDate: fee.DueDate,
                Note: fee.Note,
            }));

            // Calculate totals
            row.TotalPayableAmount = row.FeesDetails.reduce((sum, f) => sum + (f.PayableAmount || 0), 0);
            row.TotalAmountPaid = row.FeesDetails.reduce((sum, f) => sum + (f.AmountPaid || 0), 0);
            row.TotalDiscountAmount = row.FeesDetails.reduce((sum, f) => sum + (f.DiscountAmount || 0), 0);
            row.TotalLateFeesCharge = row.FeesDetails.reduce((sum, f) => sum + (f.LateFeesCharge || 0), 0);
            row.TotalAmount = row.FeesDetails.reduce((sum, f) => sum + (f.TotalAmount || 0), 0);
            row.TotalAmountPending = row.TotalPayableAmount - row.TotalDiscountAmount - row.TotalAmountPaid;
        });

        // auditLog
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        // response
        return res.status(HttpStatusCode.OK).json({
            data: dbStudentAcademicYearMapping,
            total: dbStudentAcademicYearMapping.length,
        });

    } catch (error) {
        common.throwException(error, res);
    }
}

// Get data for fee FeeCollectionReport
exports.GetDataForPublishedFeeReport = async (body) => {

    var classFilter = {};
    var locationFilter = {};
    var boardFilter = {};
    var sectionFilter = {};

    // filters
    if (body?.ClassIds?.length > 0) {
        classFilter.ClassId = { $in: body?.ClassIds };
    }
    if (body?.LocationIds?.length > 0) {
        locationFilter.LocationId = { $in: body?.LocationIds };
    }
    if (body?.BoardIds?.length > 0) {
        boardFilter.Id = { $in: body?.BoardIds };
    }
    if (body?.SectionIds?.length > 0) {
        sectionFilter.Id = { $in: body?.SectionIds };
    }

    // get find all students
    let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
        where: {
            AcademicYearId: Number(body.AcademicYearId),
            ...locationFilter,
            ...classFilter,
            IsDeleted: false,
            IsActive: true,
        },
        attributes: [
            'Id',
            'AcademicYearId',
            'StudentId',
            'ClassId',
            'LocationId',
            ['Id', 'StudentAcademicYearMappingId'],
            [Sequelize.col('Student.Id'), 'StudentId'],
            [Sequelize.col('Student.UserProfile.MiddleName'), 'MiddleName'],
            [Sequelize.col('Student.FatherName'), 'FatherName'],
            [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
            [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
            [Sequelize.col('Student.UserProfile.AddressLine1'), 'AddressLine1'],
            [Sequelize.col('Location.Name'), 'LocationName'],
            [Sequelize.col('Student.Board.Name'), 'BoardName'],
            [Sequelize.col('Class.Name'), 'ClassName'],
            [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
            [Sequelize.col('Student.UIDNumber'), 'UIDNumber'],
            [Sequelize.col('Student.RollNo'), 'RollNo'],
            [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
            [
                Sequelize.fn(
                    'concat',
                    Sequelize.col('Student.UserProfile.FirstName'),
                    ' ',
                    Sequelize.col('Student.UserProfile.MiddleName'),
                    ' ',
                    Sequelize.col('Student.UserProfile.LastName')
                ),
                'StudentName',
            ],
        ],
        include: [
            {
                model: db.Student,
                required: true,
                // where: StudentCond,
                attributes: [],
                include: [
                    {
                        model: db.UserProfile,
                        required: true,
                        attributes: [],
                    },
                    {
                        model: db.Board,
                        where: {
                            ...boardFilter
                        },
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
            {
                model: db.StudentAcademicYearSectionMapping,
                as: 'StudentAcademicYearSectionMappings',
                attributes: [],
                include:
                {
                    model: db.Section,
                    where: {
                        ...sectionFilter
                    },
                    attributes: [],
                },
                required: true
            },
        ],
        order: [
            [{ model: db.Class }, 'Name', 'ASC'],
            [{ model: db.Student }, 'FirstName', 'ASC'],
        ],
    });

    dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

    // Get fees payments for these students
    const dbFeesPayments = await db.FeesStudentMapping.findAll({
        where: {
            StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map(i => i.Id) },
            IsDeleted: false,
            BranchId: Number(body.BranchId),
        },
        attributes: [
            'StudentAcademicYearMappingId',
            'Note',
            [Sequelize.col('FeesIdData.Title'), 'FeesTitle'],
            [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayableAmount'],
            [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
            [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscountAmount'],
            [Sequelize.fn('SUM', Sequelize.col('LateFeesCharge')), 'TotalLateFeesCharge'],
            // [Sequelize.fn('SUM', Sequelize.col('TotalAmount')), 'TotalAmount'],
            [Sequelize.literal('TotalAmount'), 'TotalAmount']
        ],
        include: [

            {
                model: db.Fees,
                as: 'FeesIdData',
                attributes: [],
                required: false,
                where: {
                    IsDeleted: false,
                    ...boardFilter,
                    ...locationFilter,
                    BranchId: body.BranchId,
                },
            }],
        group: ['StudentAcademicYearMappingId', 'FeesIdData.Title', 'Note', 'TotalAmount'],
        raw: true,
    });

    // Combine all data
    dbStudentAcademicYearMapping.forEach((row) => {
        let studentFeesList = dbFeesPayments.filter((i) => i.StudentAcademicYearMappingId === row.Id);

        // let section = dbStudentAcademicYearSectionMapping.find((i) => i.StudentAcademicYearMappingId === row.Id);
        row.SectionName = row?.SectionName || '';

        row.FeesDetails = studentFeesList.map(fee => ({
            StudentAcademicYearMappingId: fee.StudentAcademicYearMappingId,
            FeesId: fee.FeesId,
            FeesTitle: fee.FeesTitle,
            PayableAmount: fee.TotalPayableAmount || 0,
            AmountPaid: fee.TotalAmountPaid || 0,
            DiscountAmount: fee.TotalDiscountAmount || 0,
            LateFeesCharge: fee.TotalLateFeesCharge || 0,
            TotalAmount: fee.TotalAmount || 0,
            DueDate: fee.DueDate,
            Note: fee.Note,
        }));

        // Calculate totals
        row.TotalPayableAmount = row.FeesDetails.reduce((sum, f) => sum + (f.PayableAmount || 0), 0);
        row.TotalAmountPaid = row.FeesDetails.reduce((sum, f) => sum + (f.AmountPaid || 0), 0);
        row.TotalDiscountAmount = row.FeesDetails.reduce((sum, f) => sum + (f.DiscountAmount || 0), 0);
        row.TotalLateFeesCharge = row.FeesDetails.reduce((sum, f) => sum + (f.LateFeesCharge || 0), 0);
        row.TotalAmount = row.FeesDetails.reduce((sum, f) => sum + (f.TotalAmount || 0), 0);
        row.TotalAmountPending = row.TotalPayableAmount - row.TotalDiscountAmount - row.TotalAmountPaid;
    });


    // Institute data
    let dbInstitute = await db.Institute.findOne({
        where: {
            Id: Number(body.InstituteId),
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
    });

    // Academic Data
    let dbAcademicYear = await db.AcademicYear.findOne({
        where: {
            Id: Number(body.AcademicYearId),
        },
        raw: true,
    });

    return { dbFeesPayments: dbStudentAcademicYearMapping, dbAcademicYear: dbAcademicYear, dbInstitute: dbInstitute };
};

// generate pdf for FeeCollectionReport
exports.GeneratePublishedFeeReportPDF = async function (dbFeesPayments, dbAcademicYear, dbInstitute, body) {
    var html = await common.readFileAsync(__dirname + '/published-fee-report.html', 'utf8');
    var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

    const browser = await puppeteer.launch({
        headless: 'new',
        executablePath: '/snap/bin/chromium',
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        defaultViewport: { width: 1920, height: 1080 }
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
    dataToReplace.AcademicYearTitle = dbAcademicYear ? dbAcademicYear.Title : '-';
    dataToReplace.ClientLogo = config.clientLogo;
    dataToReplace.ProductLogo = config.productLogo;
    // dataToReplace.StartDate = body.DueStartDate;
    // dataToReplace.EndDate = body.DueEndDate;
    dataToReplace.FooterNote = '';
    dataToReplace.FeesReportTable = '';

    // Table header
    dataToReplace.FeesReportTable += `
        <thead>
            <tr>
                <th class="text-center paid" rowspan="2">Sr No.</th>
                <th class="text-center paid" rowspan="2">Student Name</th>
                <th class="text-center paid" rowspan="2">Contact Number</th>
                <th class="text-center paid" rowspan="2">UID Number</th>
                <th class="text-center paid" rowspan="2">Location Name</th>
                <th class="text-center paid" rowspan="2">Board Name</th>
                <th class="text-center paid" rowspan="2">Class Name</th>
                <th class="text-center paid" rowspan="2">Section Name</th>
                <th class="text-center paid" colspan="3">Debit (₹)</th>
                <th class="text-center paid" colspan="4">Credit (₹)</th>
                <th class="text-center paid" rowspan="2">Total Due (₹)</th>
            </tr>
            <tr>
                <th class="text-center paid">Payable Amount</th>
                <th class="text-center paid">Discount</th>
                <th class="text-center paid">Late Fees</th>
                <th class="text-center paid">Payable Amount</th>
                <th class="text-center paid">Discount</th>
                <th class="text-center paid">Late Fees</th>
                <th class="text-center paid" >Amount Paid</th>
            </tr>
        </thead>
        <tbody>`;

    // Table body
    dbFeesPayments.forEach((row, index) => {
        dataToReplace.FeesReportTable += `
            <tr>
                <td class="text-center paid">${index + 1}</td>
                <td class="text-center paid">${row?.StudentName ?? ''}</td>
                <td class="text-center paid">${row?.ContactNumber ?? ''}</td>
                <td class="text-center paid">${row?.UIDNumber ?? ''}</td>
                <td class="text-center paid">${row?.LocationName ?? ''}</td>
                <td class="text-center paid">${row?.BoardName ?? ''}</td>
                <td class="text-center paid">${row?.ClassName ?? ''}</td>
                <td class="text-center paid">${row?.SectionName ?? ''}</td>
                <td class="text-center paid">${common.currencyFormat(row.TotalPayableAmount)}</td>
                <td class="text-center paid">${common.currencyFormat(row.TotalDiscountAmount)}</td>
                <td class="text-center paid">${common.currencyFormat(row.TotalLateFeesCharge)}</td>
                <td class="text-center paid">${common.currencyFormat(row.TotalPayableAmount)}</td>
                <td class="text-center paid">${common.currencyFormat(row.TotalDiscountAmount)}</td>
                <td class="text-center paid">${common.currencyFormat(row.TotalLateFeesCharge)}</td>
                <td class="text-center paid">${common.currencyFormat(row.TotalAmountPaid)}</td>
                <td class="text-center paid">${common.currencyFormat(row.TotalAmountPending)}</td>
            </tr>`;
    });

    // Table footer (totals)
    const validRows = dbFeesPayments.filter(i => !i.IsDeleted);
    dataToReplace.FeesReportTable += `
        <tr>
            <td colspan="8" class="text-right paid"><strong>Total</strong></td>
            <td class="text-center paid"><strong>${common.currencyFormat(_.sumBy(validRows, 'TotalPayableAmount'))}</strong></td>
            <td class="text-center paid"><strong>${common.currencyFormat(_.sumBy(validRows, 'TotalDiscountAmount'))}</strong></td>
            <td class="text-center paid"><strong>${common.currencyFormat(_.sumBy(validRows, 'TotalLateFeesCharge'))}</strong></td>
            <td class="text-center paid"><strong>${common.currencyFormat(_.sumBy(validRows, 'TotalPayableAmount'))}</strong></td>
            <td class="text-center paid"><strong>${common.currencyFormat(_.sumBy(validRows, 'TotalDiscountAmount'))}</strong></td>
            <td class="text-center paid"><strong>${common.currencyFormat(_.sumBy(validRows, 'TotalLateFeesCharge'))}</strong></td>
            <td class="text-center paid"><strong>${common.currencyFormat(_.sumBy(validRows, 'TotalAmountPaid'))}</strong></td>
            <td class="text-center paid"><strong>${common.currencyFormat(_.sumBy(validRows, 'TotalAmountPending'))}</strong></td>
        </tr>
        </tbody>`;

    // Generate PDF from HTML
    const htmlToSend = template(dataToReplace);
    const page = await browser.newPage();
    await page.setContent(htmlToSend, { waitUntil: 'load' });
    const pdfBuffer = await page.pdf({
        printBackground: true,
        format: 'A4',
        preferCSSPageSize: true,
        landscape: true
    });

    await page.close();
    await browser.close();

    return pdfBuffer;
};

// download FeeCollectionReportPDF
exports.DownloadPublishedFeesReportReportPDF = async function (req, res) {
    try {

        // validate request data
        let { isValidate, validationError } = await validator(req.body, PublishedFeeReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let data = {
            DueStartDate: req.body.DueStartDate,
            DueEndDate: req.body.DueEndDate,
            AcademicYearId: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
            BranchId: Number(req.token.BranchId),
            InstituteId: Number(req.token.InstituteId),
            LocationIds: req.body.LocationIds,
            BoardIds: req.body.BoardIds,
            ClassIds: req.body.ClassIds,
            SectionIds: req.body.SectionIds
        };

        const { dbFeesPayments, dbAcademicYear, dbInstitute } = await exports.GetDataForPublishedFeeReport(data);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let pdfBuffer = await exports.GeneratePublishedFeeReportPDF(dbFeesPayments, dbAcademicYear, dbInstitute, data);

        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });

        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        res.end(pdfBuffer);

    } catch (error) {
        common.throwException(error, res);
    }
};

// generate excel for Fee Collection Report
exports.GeneratePublishedFeeReportExcel = async function (dbFeesPayments, dbAcademicYear, dbInstitute, body) {
    const workbook = new excelJS.Workbook();
    const worksheet = workbook.addWorksheet('Fee Collection Report');

    // STEP 1: Add Institute Name as main header
    worksheet.addRow([dbInstitute ? dbInstitute.Name : 'Institute Name Not Available']);
    worksheet.mergeCells('A1:P1');
    const titleRow = worksheet.getRow(1);
    titleRow.font = { bold: true, size: 16 };
    titleRow.alignment = { vertical: 'middle', horizontal: 'center' };

    // STEP 2: Add report metadata
    worksheet.addRow(['Academic Year:', dbAcademicYear ? dbAcademicYear.Title : '-']);
    worksheet.addRow(['Generated On:', new Date().toLocaleDateString()]);

    // STEP 3: Add empty row for spacing
    worksheet.addRow([]);

    // STEP 4: Define headers but DON'T use worksheet.columns yet
    const headers = [
        { header: 'Sr No.', key: 'SrNo', width: 8 },
        { header: 'Student Name', key: 'StudentName', width: 25 },
        { header: 'Contact Number', key: 'ContactNumber', width: 15 },
        { header: 'UID Number', key: 'UIDNumber', width: 15 },
        { header: 'Location Name', key: 'LocationName', width: 15 },
        { header: 'Board Name', key: 'BoardName', width: 15 },
        { header: 'Class Name', key: 'ClassName', width: 15 },
        { header: 'Section Name', key: 'SectionName', width: 15 },
        // Debit columns
        { header: 'Payable Amount', key: 'DebitPayableAmount', width: 15 },
        { header: 'Discount', key: 'DebitDiscount', width: 15 },
        { header: 'Late Fees', key: 'DebitLateFees', width: 15 },
        // Credit columns
        { header: 'Payable Amount', key: 'CreditPayableAmount', width: 15 },
        { header: 'Discount', key: 'CreditDiscount', width: 15 },
        { header: 'Late Fees', key: 'CreditLateFees', width: 15 },
        { header: 'Amount Paid', key: 'AmountPaid', width: 15 },
        { header: 'Total Due', key: 'TotalDue', width: 15 }
    ];

    // STEP 5: Set column widths manually (without overwriting existing rows)
    headers.forEach((header, index) => {
        const column = worksheet.getColumn(index + 1);
        column.width = header.width;
    });

    // STEP 6: Add Debit/Credit section headers
    const subHeaderRow = worksheet.getRow(5);
    subHeaderRow.values = ['', '', '', '', '', '', '', '', 'Debit (₹)', '', '', 'Credit (₹)', '', '', '', ''];
    subHeaderRow.font = { bold: true };
    subHeaderRow.alignment = { horizontal: 'center' };

    // Merge cells for Debit and Credit sections
    worksheet.mergeCells('I5:K5'); // Merge Debit columns
    worksheet.mergeCells('L5:O5'); // Merge Credit columns

    // Add borders to merged sub-header cells
    ['I5', 'J5', 'K5', 'L5', 'M5', 'N5', 'O5'].forEach(cellAddress => {
        const cell = worksheet.getCell(cellAddress);
        cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
        };
    });

    // STEP 7: Add main column headers manually
    const headerRow = worksheet.getRow(6);
    headerRow.values = headers.map(h => h.header);
    headerRow.font = { bold: true };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.eachCell(cell => {
        cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
        };
    });

    // STEP 8: Add data rows
    dbFeesPayments.forEach((row, index) => {
        const dataRow = {
            SrNo: index + 1,
            StudentName: row?.StudentName ?? '',
            ContactNumber: row?.ContactNumber ?? '',
            UIDNumber: row?.UIDNumber ?? '',
            LocationName: row?.LocationName ?? '',
            BoardName: row?.BoardName ?? '',
            ClassName: row?.ClassName ?? '',
            SectionName: row?.SectionName ?? '',
            // Debit values
            DebitPayableAmount: common.currencyFormat(row.TotalPayableAmount),
            DebitDiscount: common.currencyFormat(row.TotalDiscountAmount),
            DebitLateFees: common.currencyFormat(row.TotalLateFeesCharge),
            // Credit values
            CreditPayableAmount: common.currencyFormat(row.TotalPayableAmount),
            CreditDiscount: common.currencyFormat(row.TotalDiscountAmount),
            CreditLateFees: common.currencyFormat(row.TotalLateFeesCharge),
            AmountPaid: common.currencyFormat(row.TotalAmountPaid),
            TotalDue: common.currencyFormat(row.TotalAmountPending)
        };

        // Add row manually using values array instead of object
        const addedRow = worksheet.addRow([
            dataRow.SrNo,
            dataRow.StudentName,
            dataRow.ContactNumber,
            dataRow.UIDNumber,
            dataRow.LocationName,
            dataRow.BoardName,
            dataRow.ClassName,
            dataRow.SectionName,
            dataRow.DebitPayableAmount,
            dataRow.DebitDiscount,
            dataRow.DebitLateFees,
            dataRow.CreditPayableAmount,
            dataRow.CreditDiscount,
            dataRow.CreditLateFees,
            dataRow.AmountPaid,
            dataRow.TotalDue
        ]);

        // Add borders to each cell
        addedRow.eachCell(cell => {
            cell.border = {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            };
        });
    });

    // STEP 9: Add totals row
    const validRows = dbFeesPayments.filter(i => !i.IsDeleted);
    const totalsRow = worksheet.addRow([
        'Total',
        '', '', '', '', '', '', '', // Empty cells for first 8 columns
        common.currencyFormat(_.sumBy(validRows, 'TotalPayableAmount')), // Debit Payable
        common.currencyFormat(_.sumBy(validRows, 'TotalDiscountAmount')), // Debit Discount
        common.currencyFormat(_.sumBy(validRows, 'TotalLateFeesCharge')), // Debit Late Fees
        common.currencyFormat(_.sumBy(validRows, 'TotalPayableAmount')), // Credit Payable
        common.currencyFormat(_.sumBy(validRows, 'TotalDiscountAmount')), // Credit Discount
        common.currencyFormat(_.sumBy(validRows, 'TotalLateFeesCharge')), // Credit Late Fees
        common.currencyFormat(_.sumBy(validRows, 'TotalAmountPaid')), // Amount Paid
        common.currencyFormat(_.sumBy(validRows, 'TotalAmountPending')) // Total Due
    ]);

    // Style totals row
    totalsRow.font = { bold: true };
    totalsRow.eachCell(cell => {
        cell.alignment = { horizontal: 'center' };
        cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
        };
    });

    // STEP 10: Apply right alignment to numeric columns
    const numberCols = ['I', 'J', 'K', 'L', 'M', 'N', 'O', 'P'];
    for (let row = 7; row <= worksheet.rowCount; row++) {
        numberCols.forEach(col => {
            const cell = worksheet.getCell(`${col}${row}`);
            cell.alignment = { horizontal: 'right' };
        });
    }

    return workbook;
};

// download excel fees payment report
exports.DownloadPublishedFeesReportExcel = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, PublishedFeeReportModel);
        if (!isValidate) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let data = {
            DueStartDate: req.body.DueStartDate,
            DueEndDate: req.body.DueEndDate,
            AcademicYearId: Number(req.body.AcademicYearId) ? Number(req.body.AcademicYearId) : req.token.AcademicYearId,
            BranchId: Number(req.token.BranchId),
            InstituteId: Number(req.token.InstituteId),
            LocationIds: req.body.LocationIds,
            BoardIds: req.body.BoardIds,
            ClassIds: req.body.ClassIds,
            SectionIds: req.body.SectionIds
        };

        const { dbFeesPayments, dbAcademicYear, dbInstitute } = await exports.GetDataForPublishedFeeReport(data);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let fileName = "PublishedFeesReport";

        let workbook = await exports.GeneratePublishedFeeReportExcel(dbFeesPayments, dbAcademicYear, dbInstitute, data);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + `${fileName}.xlsx`);
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return workbook.xlsx.write(res).then(function () {
            res.status(HttpStatusCode.OK).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Fees Data StudentWise
exports.GetFeesStudentWiseData = async function (req, res) {
    try {
        let StudentCond = {
            IsDeleted: false,
            // IsInActive: false,
            IsStudentLeft: false,
            BoardId: { $in: req.body.BoardIds },
        };

        let StudentAcademicCond = {
            AcademicYearId: req?.body?.AcademicYearId ? req.body.AcademicYearId : Number(req.token.AcademicYearId),
            LocationId: req.body.LocationId,
            ClassId: { $in: req.body.ClassIds },
            IsDeleted: false,
            IsActive: true,
        };

        // get find all students
        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: {
                ...StudentAcademicCond,
            },
            attributes: [
                'Id',
                'AcademicYearId',
                'StudentId',
                'ClassId',
                'LocationId',
                [Sequelize.col('Student.UserProfile.FirstName'), 'FirstName'],
                                [Sequelize.col('Student.UserProfile.LastName'), 'LastName'],
                [Sequelize.col('Student.UserProfile.MiddleName'), 'MiddleName'],
                [Sequelize.col('Student.FatherName'), 'FatherName'],
                [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UserProfile.AddressLine1'), 'AddressLine1'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('AcademicYear.Title'), 'AcademicYearTitle'],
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
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: [],
                },
            ],
            order: [
                [{ model: db.Class }, 'Name', 'ASC'],
                [{ model: db.Student }, 'FirstName', 'ASC'],
            ],
        });

        dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

        // find all sections for student
        let dbStudentAcademicYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.Id) },
            },
            attributes: ['Id', 'StudentAcademicYearMappingId', 'SectionId', [Sequelize.col('Section.Name'), 'SectionName']],
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
        });

        dbStudentAcademicYearSectionMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearSectionMapping));

        // Due Date Condition
        let DateFilter = await DateTypeFilter(req, 'DueDate', 'DueDate');
        let DateMatchCond = [];
        if (DateFilter?.length > 0) {
            DateMatchCond = DateFilter;
        }
        // if (req.body.StartDate) DateMatchCond.push({ CreatedOn: { $gte: req.body.StartDate } });
        // if (req.body.EndDate) DateMatchCond.push({ CreatedOn: { $lte: req.body.EndDate } });

        // fees condition
        let matchCond = [
            { BoardId: { $in: req.body.BoardIds } },
            { LocationId: req.body.LocationId },
            { BranchId: Number(req.token.BranchId) },
        ];

        let dbFeesPayments = await db.FeesStudentMapping.findAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.Id) },
                $and: DateMatchCond,
            },
            attributes: [
                'StudentAcademicYearMappingId',
                [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayableAmount'],
                [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
                [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscountAmount'],
                [Sequelize.fn('SUM', Sequelize.col('LateFeesCharge')), 'TotalLateFeesCharge'],
            ],
            include: [
                {
                    model: db.Fees,
                    attributes: [],
                    required: false,
                    where: {
                        IsDeleted: false,
                        $and: matchCond,
                    },
                },
            ],
            group: ['StudentAcademicYearMappingId'],
            raw: true,
        });

        dbStudentAcademicYearMapping.forEach((row) => {
            // adding section name in student
            let Sections = dbStudentAcademicYearSectionMapping
                .filter((i) => i.StudentAcademicYearMappingId == row.Id)
                ?.map((i) => i.SectionName);
            row.SectionNames = Sections?.join(',');

            // finding fees and adding in student
            let studentFees = dbFeesPayments.find((i) => i.StudentAcademicYearMappingId == row.Id);
            row.TotalPayableAmount = studentFees?.TotalPayableAmount || 0;
            row.TotalAmountPaid = studentFees?.TotalAmountPaid || 0;
            row.TotalDiscountAmount = studentFees?.TotalDiscountAmount || 0;
            row.TotalAmountPending = row.TotalPayableAmount - row.TotalAmountPaid - row.TotalDiscountAmount;
            row.TotalLateFeesCharge = studentFees?.TotalLateFeesCharge || 0;
        });

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: dbStudentAcademicYearMapping,
            total: dbStudentAcademicYearMapping.length
        });

    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Fees Data ClassWise
exports.GetFeesClassWiseData = async function (req, res) {
    try {

        let dbClass = await db.Class.findAll({
            attributes: ['Id', 'Name', 'BranchId'],
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                Id: { $in: req.body.ClassIds },
            },
            include: [
                {
                    model: db.FeesClassMapping,
                    // attributes: ['Id', 'FeesId', 'ClassId'],
                    required: true,
                    attributes: [],
                    include: [
                        {
                            model: db.Fees,
                            required: true,
                            attributes: [],
                            where: {
                                IsDeleted: false,
                                BranchId: Number(req.token.BranchId),
                            },
                        },
                    ],
                },
            ],
            order: ['Name'],
        });
        dbClass = JSON.parse(JSON.stringify(dbClass));

        let StudentCond = {
            IsDeleted: false,
            // IsInActive: false,
            IsStudentLeft: false,
            BoardId: { $in: req.body.BoardIds },
        };

        let StudentAcademicCond = {
            AcademicYearId: req?.body?.AcademicYearId ? req.body.AcademicYearId : Number(req.token.AcademicYearId),
            LocationId: req.body.LocationId,
            ClassId: { $in: dbClass.map((i) => i.Id) },
            IsDeleted: false,
            IsActive: true,
        };

        // get find all students
        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: {
                ...StudentAcademicCond,
            },
            attributes: ['Id', 'AcademicYearId', 'StudentId', 'ClassId', 'LocationId', [Sequelize.col('Student.BoardId'), 'BoardId'], [Sequelize.col('AcademicYear.Title'), 'AcademicYearTitle']],
            include: [
                {
                    model: db.Student,
                    required: true,
                    where: StudentCond,
                    attributes: [],
                },
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: [],
                },
            ],
        });
        dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

        // Due Date Condition
        let DateFilter = await DateTypeFilter(req, 'DueDate', 'DueDate');
        let DateMatchCond = [];
        if (DateFilter?.length > 0) {
            DateMatchCond = DateFilter;
        }

        // fees condition
        let matchCond = [
            { BoardId: { $in: req.body.BoardIds } },
            { LocationId: req.body.LocationId },
            { BranchId: Number(req.token.BranchId) },
        ];

        let dbFeesPayments = await db.FeesStudentMapping.findAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.Id) },
                $and: DateMatchCond,
            },
            attributes: [
                'StudentAcademicYearMappingId',
                [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayableAmount'],
                [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
                [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscountAmount'],
            ],
            include: [
                {
                    model: db.Fees,
                    attributes: [],
                    where: {
                        IsDeleted: false,
                        $and: matchCond,
                    },
                },
            ],
            group: ['StudentAcademicYearMappingId'],
            raw: true,
        });

        let dbBoard = await db.Board.findAll({
            attributes: ['Id', 'Name'],
            where: {
                Id: { $in: req.body.BoardIds },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
        });

        let NewData = [];
        dbBoard.forEach((board) => {
            dbClass.forEach((classRow) => {
                let obj = {
                    BoardName: board.Name,
                    BoardId: board.Id,
                    ClassName: classRow.Name,
                    ClassId: classRow.Id,
                };

                let students = dbStudentAcademicYearMapping.filter((i) => i.ClassId == classRow.Id && i.BoardId == board.Id);
                obj.StudentCount = students?.length;
                obj.TotalFees = 0;
                obj.TotalFeesPaid = 0;
                obj.TotalDiscountAmount = 0;
                dbStudentAcademicYearMapping.forEach((s) => {
                    obj.AcademicYearTitle = s.AcademicYearTitle;
                } )

                if (students?.length > 0) {
                    let studentsFee = dbFeesPayments.filter((i) => students.map((s) => s.Id)?.includes(i.StudentAcademicYearMappingId));
                    obj.TotalFees = _.sumBy(studentsFee, 'TotalPayableAmount');
                    obj.TotalFeesPaid = _.sumBy(studentsFee, 'TotalAmountPaid');
                    obj.TotalDiscountAmount = _.sumBy(studentsFee, 'TotalDiscountAmount');
                    // _.sumBy(dbFeesPayments, 'TotalPayableAmount')
                }
                obj.TotalFeesPending = obj.TotalFees - obj.TotalFeesPaid - obj.TotalDiscountAmount;

                NewData.push(obj);
            });
        });

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: NewData,
            total: NewData.length
        });

    } catch (error) {
        common.throwException(error, res);
    }
};

// download fees payment report
exports.DownloadFeesReportStudentWisePDFV2 = async function (req, res) {
    let page, browser;
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesStudentWiseModel);
        if (!isValidate)
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const dbFeesPayments = await GetFeesReportDataStudentWise(req);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let dbBoard = await db.Board.findAll({
            where: {
                Id: { $in: req.body.BoardIds },
            },
            raw: true,
            order: ['Name'],
        });

        let dbClass = await db.Class.findAll({
            where: {
                Id: { $in: req.body.ClassIds },
            },
            raw: true,
            order: ['Name'],
        });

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
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: req?.body?.AcademicYearId ? req.body.AcademicYearId : Number(req.token.AcademicYearId),
            },
        });
        var html = await common.readFileAsync(__dirname + '/student-wise-fee-report-v2.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            headless: 'new',
            executablePath: '/snap/bin/chromium',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            // defaultViewport: { width: 1920, height: 1080 }
        });

        let dataToReplace = {};

        dataToReplace.InstituteName = dbInstitute.Name;
        dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
        dataToReplace.InstituteEmail = dbInstitute.dataValues.InstituteEmail ?? 'N/A';
        dataToReplace.InstituteMobile = dbInstitute.dataValues.InstituteContactNumber ?? 'N/A';
        dataToReplace.InstituteWebsite = dbInstitute.dataValues.InstituteWebsite ?? 'N/A';
        dataToReplace.PspCode = dbInstitute.dataValues.PspCode ?? 'N/A';
        dataToReplace.UdiseCode = dbInstitute.dataValues.UdiseCode ?? 'N/A';
        dataToReplace.InstituteAddress = dbInstitute.dataValues.InstituteAddress ? dbInstitute.dataValues.InstituteAddress : 'N/A';
        dataToReplace.ClassName = dbClass.map((i) => i.Name);
        dataToReplace.BoardName = dbBoard.map((i) => i.Name);
        dataToReplace.SectionNames = 'All';
        dataToReplace.AcademicYearTitle = dbAcademicYear ? dbAcademicYear.Title : '-';

        dataToReplace.FeesReportTable = '';
        dbFeesPayments.forEach((item, index) => {
            let StudentName = '';
            if (item.FirstName) StudentName = `${item.FirstName} `;
            if (item.MiddleName) StudentName += `${item.MiddleName ?? ''} `;
            if (item.LastName) StudentName += `${item.LastName}`;

            dataToReplace.FeesReportTable += `
            <tr>
                <td>${index + 1}</td>
                <td class="text-center">${item.SchoolSrNo}</td>
                <td style="max-width: 120px">${StudentName}</td>
                <td class="text-center">${item.ContactNumber || '-'}</td>
                <td style="max-width: 180px">${item.AddressLine1 || '-'}</td>
                <td class="text-center">${item.BoardName}</td>
                <td class="text-center">${item.ClassName}</td>
                <td class="text-center">${item.SectionNames}</td>
                <td class="text-right">${common.currencyFormat(item.TotalPayableAmount)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalDiscountAmount)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalLateFeesCharge)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalAmountPaid)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalAmountPending)} </td>

            </tr>
            `;
        });

        // table summary
        dataToReplace.FeesReportTable += `
        <tr>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td><b>Total(₹)</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalPayableAmount'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalLateFeesCharge'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPaid'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPending'))}</b></td>
        </tr>`;

        var htmlToSend = template(dataToReplace);
        // we are using headless mode
         page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend, { waitUntil: 'load' });
        const pdfBuffer = await page.pdf({ printBackground: true, preferCSSPageSize: true, landscape: true });
        await page.close();
        await browser.close();
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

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

// download fees payment report
exports.DownloadFeesReportStudentWiseExcelV2 = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesStudentWiseModel);
        if (!isValidate)
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const dbFeesPayments = await GetFeesReportDataStudentWise(req);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

        let dbBoard = await db.Board.findAll({
            where: {
                Id: { $in: req.body.BoardIds },
            },
            raw: true,
            order: ['Name'],
        });

        let dbClass = await db.Class.findAll({
            where: {
                Id: { $in: req.body.ClassIds },
            },
            raw: true,
            order: ['Name'],
        });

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
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: req?.body?.AcademicYearId ? req.body.AcademicYearId : Number(req.token.AcademicYearId),
            },
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Fees Report'); // New Worksheet

        // Column for data in excel. key must match data key
        let columns = [
            { header: 'SNo', key: 'SNo' },
            { header: 'SchoolSrNo', key: 'SchoolSrNo' },
            { header: 'Student Name', key: 'StudentName' },
            // { header: 'Father Name', key: 'FatherName' },
            { header: 'Contact Number', key: 'ContactNumber' },
            { header: 'Address', key: 'AddressLine1' },
            { header: 'Board', key: 'BoardName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Section', key: 'SectionNames' },
            { header: 'Payable Amount', key: 'TotalPayableAmount' },
            { header: 'Discount Amount', key: 'TotalDiscountAmount' },
            { header: 'Late Fees Charge', key: 'TotalLateFeesCharge' },
            { header: 'Amount Paid', key: 'TotalAmountPaid' },
            { header: 'Total Due', key: 'TotalAmountPending' },
        ];

        // adding institute name
        worksheet.addRow([dbInstitute.Name]);

        // merge by start row, start column, end row, end column
        worksheet.mergeCells(1, 1, 1, columns.length);

        worksheet.getRow(1).font = { bold: true };
        worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

        // adding class, section and session title
        worksheet.addRow(['Board', dbBoard.map((i) => i.Name)?.join(',')]);
        worksheet.addRow(['Class', dbClass.map((i) => i.Name)?.join(',')]);
        worksheet.addRow(['Section', 'All']);
        worksheet.addRow(['Session', dbAcademicYear ? dbAcademicYear.Title : '-']);

        worksheet.getCell('A2').font = { bold: true };
        worksheet.getCell('A3').font = { bold: true };
        worksheet.getCell('A4').font = { bold: true };

        worksheet.getRow(6).values = columns.map((i) => i.header);

        worksheet.columns = columns.map((i) => {
            return { key: i.key };
        });
        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        // worksheet.columns.forEach((column) => {
        //     column.width = column.header.length < 12 ? 12 : column.header.length;
        // });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(6).font = { bold: true };

        // Dump all the data into Excel
        await dbFeesPayments.forEach(async (data, index) => {
            let StudentName = data.FirstName + ' ' + (data.MiddleName ?? '') + ' ' + data.LastName;
            worksheet.addRow({
                SNo: index + 1,
                SchoolSrNo: data?.SchoolSrNo,
                StudentName: StudentName,
                // FatherName: data?.FatherName,
                ContactNumber: data?.ContactNumber,
                AddressLine1: data?.AddressLine1,
                BoardName: data?.BoardName,
                ClassName: data?.ClassName,
                SectionNames: data?.SectionNames,
                TotalPayableAmount: common.currencyFormat(data?.TotalPayableAmount),
                TotalDiscountAmount: common.currencyFormat(data?.TotalDiscountAmount),
                TotalLateFeesCharge: common.currencyFormat(data?.TotalLateFeesCharge),
                TotalAmountPaid: common.currencyFormat(data?.TotalAmountPaid),
                TotalAmountPending: common.currencyFormat(data?.TotalAmountPending),
            });
        });

        // adding table summary
        worksheet.addRow({
            SNo: null,
            SchoolSrNo: null,
            StudentName: null,
            // FatherName: null,
            ContactNumber: null,
            AddressLine1: null,
            SectionNames: 'Total(₹)',
            TotalPayableAmount: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalPayableAmount')),
            TotalDiscountAmount: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount')),
            TotalLateFeesCharge: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalLateFeesCharge')),
            TotalAmountPaid: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPaid')),
            TotalAmountPending: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalAmountPending')),
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');
        auditLog.addAuditLogs(
            AuditModules.FeesReport,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );

        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};


// download fees payment report pdf class wise
exports.DownloadFeesReportClassWisePDFV2 = async function (req, res) {
    let page, browser;
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesClassWiseModel);
        if (!isValidate)
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const dbFeesPayments = await GetFeesReportDataClassWise(req);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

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
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: req?.body?.AcademicYearId ? req.body.AcademicYearId : Number(req.token.AcademicYearId),
            },
        });

        var html = await common.readFileAsync(__dirname + '/class-wise-fee-report-v2.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        let dataToReplace = {};

        dataToReplace.InstituteName = dbInstitute.Name;
        dataToReplace.InstituteLogo = dbInstitute.Logo ?? config.productLogo;
        dataToReplace.InstituteEmail = dbInstitute.dataValues.InstituteEmail ?? 'N/A';
        dataToReplace.InstituteMobile = dbInstitute.dataValues.InstituteContactNumber ?? 'N/A';
        dataToReplace.InstituteWebsite = dbInstitute.dataValues.InstituteWebsite ?? 'N/A';
        dataToReplace.PspCode = dbInstitute.dataValues.PspCode ?? 'N/A';
        dataToReplace.UdiseCode = dbInstitute.dataValues.UdiseCode ?? 'N/A';
        dataToReplace.InstituteAddress = dbInstitute.dataValues.InstituteAddress ? dbInstitute.dataValues.InstituteAddress : 'N/A';
        dataToReplace.BoardNames = _.uniqBy(dbFeesPayments, 'BoardId')
            ?.map((i) => i.BoardName)
            ?.join(',');
        dataToReplace.AcademicYearTitle = dbAcademicYear ? dbAcademicYear.Title : '-';

        dataToReplace.FeesReportTable = '';
        dbFeesPayments.forEach((item, index) => {
            dataToReplace.FeesReportTable += `
            <tr>
                <td class="text-center">${index + 1}</td>
                <td>${item.BoardName}</td>
                <td>${item.ClassName}</td>
                <td class="text-center">${item.StudentCount}</td>
                <td class="text-right">${common.currencyFormat(item.TotalFees)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalDiscountAmount)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalFeesPaid)} </td>
                <td class="text-right">${common.currencyFormat(item.TotalFeesPending)} </td>
            </tr>
            `;
        });

        // table summary
        dataToReplace.FeesReportTable += `
        <tr>
            <td></td>
            <td></td>
            <td><b>Total</b></td>
            <td class="text-center"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'StudentCount'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFees'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFeesPaid'))}</b></td>
            <td class="text-right"><b>${common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFeesPending'))}</b></td>
        </tr>`;

        var htmlToSend = template(dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend, { waitUntil: 'load' });
        const pdfBuffer = await page.pdf({ printBackground: true, preferCSSPageSize: true });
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

// download fees payment report excel class wise
exports.DownloadFeesReportClassWiseExcelV2 = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesClassWiseModel);
        if (!isValidate)
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const dbFeesPayments = await GetFeesReportDataClassWise(req);

        if (dbFeesPayments.length == 0) {
            return res.status(422).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: con.ERR_NO_DATA_FOUND,
            });
        }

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
        });

        let dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: req?.body?.AcademicYearId ? req.body.AcademicYearId : Number(req.token.AcademicYearId),
            },
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Fees Report'); // New Worksheet

        // Column for data in excel. key must match data key
        let columns = [
            { header: 'Sr No', key: 'SrNo' },
            { header: 'Board', key: 'BoardName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'No. Of Student', key: 'StudentCount' },
            { header: 'Total Fees(₹)', key: 'TotalFees' },
            { header: 'Total Discount Amount(₹)', key: 'TotalDiscountAmount' },
            { header: 'Total Amount Paid(₹)', key: 'TotalFeesPaid' },
            { header: 'Total Amount Pending(₹)', key: 'TotalFeesPending' },
        ];

        // adding institute name
        worksheet.addRow([dbInstitute.Name]);

        // merge by start row, start column, end row, end column
        worksheet.mergeCells(1, 1, 1, columns.length);

        let titleRow = worksheet.getRow(1);
        titleRow.font = { bold: true };
        titleRow.alignment = { vertical: 'middle', horizontal: 'center' };

        // adding board and session title
        worksheet.addRow([
            'Board',
            _.uniqBy(dbFeesPayments, 'BoardId')
                ?.map((i) => i.BoardName)
                ?.join(','),
        ]);
        worksheet.addRow(['Session', dbAcademicYear ? dbAcademicYear.Title : '-']);

        worksheet.getCell('A2').font = { bold: true };
        worksheet.getCell('A3').font = { bold: true };

        // Table Head Row
        let tableHeadRow = worksheet.getRow(5);
        tableHeadRow.values = columns.map((i) => i.header);
        tableHeadRow.font = { bold: true };

        worksheet.columns = columns.map((i) => {
            return { key: i.key };
        });

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = 15;
        });

        // Dump all the data into Excel
        await dbFeesPayments.forEach(async (data, index) => {
            worksheet.addRow({
                SrNo: index + 1,
                BoardName: `${data?.BoardName}`,
                ClassName: `${data?.ClassName}`,
                StudentCount: data?.StudentCount,
                TotalFees: common.currencyFormat(data?.TotalFees),
                TotalFeesPaid: common.currencyFormat(data?.TotalFeesPaid),
                TotalDiscountAmount: common.currencyFormat(data?.TotalDiscountAmount),
                TotalFeesPending: common.currencyFormat(data?.TotalFeesPending),
            });
        });

        // adding table summary
        worksheet.addRow({
            SrNo: null,
            BoardName: null,
            ClassName: 'Total',
            StudentCount: _.sumBy(dbFeesPayments, 'StudentCount'),
            TotalFees: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFees')),
            TotalDiscountAmount: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalDiscountAmount')),
            TotalFeesPaid: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFeesPaid')),
            TotalFeesPending: common.currencyFormat(_.sumBy(dbFeesPayments, 'TotalFeesPending')),
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');

        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};