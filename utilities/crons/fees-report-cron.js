const Sequelize = require('sequelize');
const db = require('../../models');
const common = require('../common-function.js');
const enums = require('../../enum');
var moment = require('moment');
const feeReportController = require('../../controller/fees/fees-report-controller');
const { differenceInCalendarDays, addDays } = require('date-fns');
const HttpStatusCode = require('http-status-codes');

exports.FeesReprotCronFunction = async function () {
    try {
        // Find All Branch and Institute Data
        let dbBranch = await db.Branch.findAll({
            where: {
                IsDeleted: false,
            },
            attributes: [
                ['Id', 'BranchId'],
                ['Name', 'BranchName'],
                [Sequelize.col('Institute.UserProfile.Email'), 'InstituteEmail'],
                [Sequelize.col('Institute.Name'), 'InstituteName'],
                [Sequelize.col('Institute.Id'), 'InstituteId'],
                [Sequelize.col('Institute.User.Username'), 'Username'],
            ],
            include: [
                {
                    model: db.Institute,
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.User,
                            attributes: [],
                        },
                        {
                            model: db.UserProfile,
                            attributes: [],
                            required: true,
                            where: {
                                Email: { $ne: null },
                            },
                        },
                    ],
                },
            ],
            raw: true,
        });

        // Find All AcademicYear for Branch
        let dbAcademicYear = await db.AcademicYear.findAll({
            where: {
                IsDeleted: false,
                IsDefault: true,
                BranchId: { $in: dbBranch.map((i) => i.BranchId) },
            },
            order: [['Id', 'DESC']],
            raw: true,
        });

        // Find all CronConfig for All Branch
        var dbBranchCronConfig = await db.BranchCronConfig.findAll({
            where: {
                IsDeleted: false,
                BranchId: { $in: dbBranch.map((i) => i.BranchId) },
                Module: enums.CronModule.FeeReport.value,
            },
            include: [
                {
                    model: db.CronLocationMapping,
                    attributes: ['LocationId'],
                },
                {
                    model: db.CronBoardMapping,
                    attributes: ['BoardId'],
                },
                {
                    model: db.CronClassMapping,
                    attributes: ['ClassId'],
                },
            ],
        });

        dbBranchCronConfig = JSON.parse(JSON.stringify(dbBranchCronConfig));

        dbBranchCronConfig.forEach((row) => {
            row.LocationIds = row.CronLocationMappings.map((i) => i.LocationId);
            row.BoardIds = row.CronBoardMappings.map((i) => i.BoardId);
            row.ClassIds = row.CronClassMappings.map((i) => i.ClassId);
            delete row.CronLocationMappings;
            delete row.CronBoardMappings;
            delete row.CronClassMappings;
        });

        // Find All Cron Logs for Branch and CronConfig
        let dbCronLogs = await db.BranchCronLogs.findAll({
            where: {
                BranchCronConfigId: { $in: dbBranchCronConfig.map((i) => i.Id) },
                IsFailed: false,
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        // Today's Date
        let currentDate = await common.getDate();

        // Today's Date in format YYYY-MM-DD
        let formatedDate = moment(currentDate).format('YYYY-MM-DD');

        // Filtering Today's log from all CronLogs
        let dbCronLogsToday = dbCronLogs.filter((i) => i.Date == formatedDate);

        // All CronLogs except Today's
        dbCronLogs = dbCronLogs.filter((i) => i.Date != formatedDate);

        let ReportDataToGenerate = [];

        // Branch Loop
        await dbBranch.forEach(async (branch) => {
            // Finding Default AcademicYear for Branch
            // If not available than skip this Branch
            let academicYear = dbAcademicYear.find((i) => i?.BranchId == branch?.BranchId);
            if (!academicYear?.Id) {
                return false;
            }
            branch.AcademicYearId = academicYear?.Id;

            // Finding CronConfig for current Branch
            let branchConfig = dbBranchCronConfig.filter((i) => i?.BranchId == branch?.BranchId);

            // If CronConfig not available than skip Branch
            if (branchConfig?.length == 0) {
                return false;
            }
            // BranchConfig Loop
            branchConfig.forEach(async (config) => {
                // If Config is for Every Day
                if (config.Duration == enums.CronDuration.EveryDay.value) {
                    // Get Dates for Fees Report
                    let dateConfigs = await GetConfig(dbCronLogsToday, dbCronLogs, formatedDate, config, 1);

                    // If data is not available than skip
                    if (!dateConfigs) {
                        return false;
                    }

                    let ReportConfig = {
                        LocationIds: config.LocationIds,
                        BoardIds: config.BoardIds,
                        ClassIds: config.ClassIds,
                        Status: config.ReportStatus,
                        AcademicYearId: branch.AcademicYearId,
                        BranchId: branch.BranchId,
                        InstituteId: branch.InstituteId,
                        ...dateConfigs,
                    };
                    branch.BranchCronConfigId = config.Id;
                    branch.DocumentType = config.DocumentType;
                    branch.ReportConfig = ReportConfig;

                    // Pushing Data in ReportDataToGenerate
                    ReportDataToGenerate.push(branch);
                }
                // If Config is for Every Week
                else if (config.Duration == enums.CronDuration.EveryWeek.value) {
                    // Get Dates for Fees Report
                    let dateConfigs = await GetConfig(dbCronLogsToday, dbCronLogs, formatedDate, config, 7);

                    // If data is not available than skip
                    if (!dateConfigs) {
                        return false;
                    }

                    let ReportConfig = {
                        LocationIds: config.LocationIds,
                        BoardIds: config.BoardIds,
                        ClassIds: config.ClassIds,
                        Status: config.ReportStatus,
                        AcademicYearId: branch.AcademicYearId,
                        BranchId: branch.BranchId,
                        InstituteId: branch.InstituteId,
                        ...dateConfigs,
                    };
                    branch.BranchCronConfigId = config.Id;
                    branch.DocumentType = config.DocumentType;
                    branch.ReportConfig = ReportConfig;

                    // Pushing Data in ReportDataToGenerate
                    ReportDataToGenerate.push(branch);
                }
                // If Config is for Every 15 Days
                else if (config.Duration == enums.CronDuration.Every15Day.value) {
                    // Get Dates for Fees Report
                    let dateConfigs = await GetConfig(dbCronLogsToday, dbCronLogs, formatedDate, config, 15);

                    // If data is not available than skip
                    if (!dateConfigs) {
                        return false;
                    }

                    let ReportConfig = {
                        LocationIds: config.LocationIds,
                        BoardIds: config.BoardIds,
                        ClassIds: config.ClassIds,
                        Status: config.ReportStatus,
                        AcademicYearId: branch.AcademicYearId,
                        BranchId: branch.BranchId,
                        InstituteId: branch.InstituteId,
                        ...dateConfigs,
                    };
                    branch.BranchCronConfigId = config.Id;
                    branch.DocumentType = config.DocumentType;
                    branch.ReportConfig = ReportConfig;

                    // Pushing Data in ReportDataToGenerate
                    ReportDataToGenerate.push(branch);
                }
                // If Config is for Every Month
                else if (config.Duration == enums.CronDuration.EveryMonth.value) {
                    // Get Dates for Fees Report
                    let dateConfigs = await GetConfig(dbCronLogsToday, dbCronLogs, formatedDate, config, 30);

                    // If data is not available than skip
                    if (!dateConfigs) {
                        return false;
                    }

                    let ReportConfig = {
                        LocationIds: config.LocationIds,
                        BoardIds: config.BoardIds,
                        ClassIds: config.ClassIds,
                        Status: config.ReportStatus,
                        AcademicYearId: branch.AcademicYearId,
                        BranchId: branch.BranchId,
                        InstituteId: branch.InstituteId,
                        ...dateConfigs,
                    };
                    branch.BranchCronConfigId = config.Id;
                    branch.DocumentType = config.DocumentType;
                    branch.ReportConfig = ReportConfig;

                    // Pushing Data in ReportDataToGenerate
                    ReportDataToGenerate.push(branch);
                }
            });
        });
        // Generate Report for ReportDataToGenerate and send mail to Institute
        GenerateReportAndMail(ReportDataToGenerate);
    } catch (err) {
        // eslint-disable-next-line no-console
        console.error('CRON Error!!', err?.message);
    }
};

const GetConfig = async (TodaysLog, PreviosLogs, CurrentDate, Config, Days) => {
    try {
        // Finding Today's Log for Config
        let todaysLog = TodaysLog.find((i) => i.BranchCronConfigId == Config.Id);

        // If Cron Log is available for today than skip
        if (todaysLog) {
            return false;
        }

        // // // If CronConfig Duration in Monthly than Compare Date of Config Date and Today's Date.
        // // if (Config.Duration == enums.CronDuration.EveryMonth.value) {
        // //     if (new Date(CurrentDate).getDate() != new Date(Config.Date).getDate()) {
        // //         return false;
        // //     }
        // // }

        // find last log for current config from dbCronLogs
        let lastLog = PreviosLogs.find((i) => i.BranchCronConfigId == Config.Id);

        let DateCompare = Config.Date;
        if (lastLog?.Date) {
            DateCompare = lastLog.Date;
        }
        // Check if N days has passed since Config Date else skip
        // We're need to consider Start Point as well so adding 1 Day for it.
        let differenceInDays = differenceInCalendarDays(new Date(CurrentDate), new Date(DateCompare)) + 1;
        if (differenceInDays < Days) {
            return false;
        }

        // Default StartDate is Config.Date
        let StartDate = Config.Date;

        // Default EndDate is Today's Date.
        let EndDate = CurrentDate;

        // If Last Log is available than StartDate will be LastLog Date + N Days
        if (lastLog?.Date) {
            // Adding 1 Day in LastLog Date
            let newStartDate = addDays(new Date(lastLog?.Date), 1);
            // Since we need to consider Start Point as well so subtracting 1 day for it.
            let newEndDate = addDays(newStartDate, Days - 1);

            StartDate = moment(newStartDate).format('YYYY-MM-DD');
            EndDate = moment(newEndDate).format('YYYY-MM-DD');
        }
        let data = {
            DueStartDate: StartDate,
            DueEndDate: EndDate,
        };
        return data;
    } catch (err) {
        return false;
    }
};

async function GenerateReportAndMail(data) {
    return new Promise((resolve, reject) => {
        try {
            data.forEach(async (row) => {
                // Finding data for Fees Report
                const { dbFeesPayments, dbAcademicYear, dbInstitute } = await feeReportController.GetDataForFeeReport(row.ReportConfig);

                // If Data not available than skip
                if (dbFeesPayments.length == 0) {
                    return false;
                }
                // Generate PDF for Fees Data
                let IsPdf = row.DocumentType == 1 ? true : false;

                var pdfBuffer;
                var workbook;
                let MailAttachments = [];
                if (IsPdf) {
                    pdfBuffer = await feeReportController.GenerateFeesPaymentReportPDF(
                        dbFeesPayments,
                        dbAcademicYear,
                        dbInstitute,
                        row.ReportConfig
                    );
                    MailAttachments.push({
                        filename: 'FeeReport.pdf',
                        contentType: 'application/pdf',
                        content: pdfBuffer,
                    });
                } else {
                    workbook = await feeReportController.GenerateFeesPaymentReportExcel(
                        dbFeesPayments,
                        dbAcademicYear,
                        dbInstitute,
                        row.ReportConfig
                    );
                    const buffer = await workbook.xlsx.writeBuffer();

                    MailAttachments.push({
                        filename: 'FeeReport.xlsx',
                        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                        content: buffer,
                    });
                }

                // Send Generated Document to Institute
                let emailObj = {
                    // To: 'eduwity@yopmail.com', // ToDo: comment this line.
                    To: row.InstituteEmail, // TODO: uncomment this line
                    EmailTemplate: '<p>Please find the Fee Report attached in this mail.</p>',
                    Subject: 'Fee Report',
                    Attachment: MailAttachments,
                };
                let mailResult = await common.sendEmail(emailObj, row?.BranchId);

                let ObjToCreate = {
                    BranchCronConfigId: row.BranchCronConfigId,
                    BranchId: row.BranchId,
                    IsFailed: false,
                    Date: row.ReportConfig.DueEndDate,
                    CreatedOn: await common.getDate(),
                };

                if (mailResult.status == HttpStatusCode.OK) {
                    ObjToCreate.IsFailed = false;
                } else {
                    ObjToCreate.IsFailed = true;
                }
                await db.BranchCronLogs.create(ObjToCreate);
            });
            return resolve();
        } catch (err) {
            return reject(err);
        }
    });
}
