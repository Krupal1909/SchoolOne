const db = require('../../models');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const HttpStatusCode = require('http-status-codes');
const constants = require('../../constant');
const excelJS = require('exceljs');
const AuditModules = require('../../constants/AuditModules.js');

const BusStopModel = {
    Name: 'required',
    Amount: 'required',
};

async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate feesPayment
        let dbBusStopMapping = await db.BusStopMapping.findAll({
            where: {
                BusStopId: { $in: dataToDelete.map((e) => e.Id) },
            },
            include : [{
                model: db.Buses,
                as: 'Bus',
                where : {
                    IsDeleted: false,
                }
            }]
        });
        if (dbBusStopMapping.length > 0) {
            errResponseData.push(constants.ERR_BUS_STOP_ASSOCIATE_BUS);
        }

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// create, update and delete - Admission
exports.ManageBusStops = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, BusStopModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            BranchId: req.token.BranchId,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // validate data before delete
            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData[0],
                    });
                }
            }

            await db.BusStops.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            const dbStopFees = await db.BusStopFeesMapping.findOne({
                where: {
                    StopId: req.body.Id,
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
                order: [['CreatedOn', 'DESC']],
            });

            if (dbStopFees) {
                dbStopFees.set({
                    Amount: req.body.Amount,
                    UpdatedOn: await common.getDate(),
                });
                await dbStopFees.save({
                    transaction
                });
            } else {
                await db.BusStopFeesMapping.create(
                    {
                        StopId: req.body.Id,
                        Amount: req.body.Amount,
                        AcademicYearId: Number(req.token.AcademicYearId),
                        CreatedOn: await common.getDate(),
                    },
                    {
                        transaction,
                    }
                );
            }

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BUS_STOP_DELETED : constants.BUS_STOP_UPDATED;
        }

        // it will create new record
        else {
            //create user tables
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();
            const dbStop = await db.BusStops.create(objToManage, {
                transaction,
            });
            await db.BusStopFeesMapping.create(
                {
                    StopId: dbStop.Id,
                    Amount: req.body.Amount,
                    AcademicYearId: Number(req.token.AcademicYearId),
                    CreatedOn: await common.getDate(),
                },
                {
                    transaction
                }
            );

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BUS_STOP_CREATED;
        }

        await transaction.commit();
        auditLog.addAuditLogs(
            AuditModules.BusStops,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// get all Admission for listing and dropdown
exports.GetAllBusStops = async function (req, res) {
    try {
        let responseData = await db.BusStops.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        const dbBusStopFeesMapping = await db.BusStopFeesMapping.findAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.rows.forEach((row) => {
            row.Amount = dbBusStopFeesMapping.find((i) => i.StopId == row.Id)?.Amount || 0;
        });

        auditLog.addAuditLogs(
            AuditModules.BusStops,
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
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Admission for listing and dropdown
exports.GetAllBusStopsName = async function (req, res) {
    try {
        let responseData = await db.BusStops.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            include: [
                {
                    model: db.BusStopMapping,
                    attributes: ['Id', 'BusStopId', 'BusId'],
                    include: [
                        {
                            model: db.Buses,
                            attributes: ['Id', 'BusNumber', 'RCNumber'],
                            where: {
                                IsDeleted: false,
                            },
                            required: false,
                            include: [
                                {
                                    model: db.Driver,
                                    attributes: ['Id', 'FirstName', 'LastName'],
                                },
                            ],
                        },
                    ],
                },
            ],
        });

        if (responseData.count > 0) {
            await responseData?.rows.forEach((row) => {
                row.dataValues.BusIds = row?.BusStopMappings?.map((i) => i.BusId);
                delete row.dataValues?.BusStopMappings;
            });
            const dbBusStopFeesMapping = await db.BusStopFeesMapping.findAll({
                where: {
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
                order: [['CreatedOn', 'DESC']],
                raw: true,
            });

            responseData.rows.forEach((row) => {
                row.Amount = dbBusStopFeesMapping.find((i) => i.StopId == row.Id)?.Amount || 0;
            });
        }
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Admission for listing and dropdown
exports.GetBusStopById = async function (req, res) {
    try {
        let responseData = await db.BusStops.findOne({
            where: {
                Id: req.params.Id,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
        });

        const dbBusStopFeesMapping = await db.BusStopFeesMapping.findOne({
            where: {
                StopId: responseData.Id,
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.Amount = dbBusStopFeesMapping?.Amount || 0;

        auditLog.addAuditLogs(
            AuditModules.BusStops,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
            false
        );
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelBusStops = async function (req, res) {
    try {
        // get all locations
        let dbBusStops = await db.BusStops.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
            nest: true,
        });

        const dbBusStopFeesMapping = await db.BusStopFeesMapping.findAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        dbBusStops.forEach((row) => {
            row.Amount = dbBusStopFeesMapping.find((i) => i.StopId == row.Id)?.Amount || 0;
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('BusStops'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            { header: 'Sr No', key: 'sr_no' },
            { header: 'Name', key: 'Name' },
            { header: 'Amount', key: 'Amount' },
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
        dbBusStops.forEach((data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                sr_no: index + 1,
                Name: data.Name,
                Amount: data.Amount,
            });
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');

        auditLog.addAuditLogs(
            AuditModules.BusStops,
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

// bulk delete - inquiry
exports.BulkDeleteBusStops = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        await db.BusStops.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.BusStops,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.STUDENT_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
