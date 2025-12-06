const db = require('../../models');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const HttpStatusCode = require('http-status-codes');
const constants = require('../../constant');
const excelJS = require('exceljs');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');

const BusModel = {
    RCNumber: 'required',
    BusNumber: 'required',
    BusDriverId: 'required',
};

// eslint-disable-next-line no-unused-vars
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate feesPayment
        let dbExpenses = await db.BusStopMapping.findAll({
            where: {
                BusId: { $in: dataToDelete.map((e) => e.Id) },
            },
        });
        if (dbExpenses.length > 0) {
            errResponseData.push(constants.ERR_BUS_STOP_ASSOCIATE_BUS);
        }

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// create, update and delete - Admission
exports.ManageBuses = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, BusModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // create object from request data
        let objToManage = new Object({
            RCNumber: req.body.RCNumber,
            BusNumber: req.body.BusNumber,
            Amount: req.body.Amount,
            BusDriverId: req.body.BusDriverId,
            BranchId: req.token.BranchId,
        });
        if ((!req.body?.StopIds || req.body?.StopIds.length < 0) && !req.body.IsDeleted) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'StopIds field is required.',
            });
        }
        // it will update existing record
        let resMes, auditAction;
        var DataToCreate = [];
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Buses.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            await db.BusStopMapping.destroy({
                where: {
                    BusId: req.body.Id,
                },
                transaction,
            });

            req.body.StopIds.map((i) => {
                DataToCreate.push({
                    BusId: req.body.Id,
                    BusStopId: i,
                });
            });

            await db.BusStopMapping.bulkCreate(DataToCreate, {
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.BUS_DELETED : constants.BUS_UPDATED;
        }

        // it will create new record
        else {
            //create user tables
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            const bus = await db.Buses.create(objToManage, {
                transaction,
            });

            req.body.StopIds.map((i) => {
                DataToCreate.push({
                    BusId: bus.Id,
                    BusStopId: i,
                });
            });

            await db.BusStopMapping.bulkCreate(DataToCreate, {
                transaction,
            });

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.BUS_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Buses,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.BusNumber
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

exports.GetAllBuses = async function (req, res) {
    try {
        let responseData = await db.Buses.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: {
                include: [[Sequelize.fn('CONCAT', Sequelize.col('Driver.FirstName'), ' ', Sequelize.col('Driver.LastName')), 'DriverName']],
            },
            include: [
                {
                    model: db.BusStopMapping,
                    attributes: ['Id', 'BusStopId', 'BusId'],
                    include: [
                        {
                            model: db.BusStops,
                            attributes: ['Id', 'Name', 'Amount'],
                            where: {
                                IsDeleted: false,
                            },
                            required: false,
                        },
                    ],
                },
                {
                    model: db.Driver,
                    attributes: [],
                },
            ],
        });

        await responseData?.rows.map((row) => {
            row.dataValues.StopIds = row?.BusStopMappings?.map((i) => i.BusStopId);
            row.dataValues.StopNames = row?.BusStopMappings?.map((i) => i?.BusStop?.Name)?.join(', ');
            delete row.dataValues?.BusStopMappings;
        });

        auditLog.addAuditLogs(
            AuditModules.Buses,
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

exports.GetBusById = async function (req, res) {
    try {
        let responseData = await db.Buses.findOne({
            where: {
                Id: req.params.Id,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: {
                include: [[Sequelize.fn('CONCAT', Sequelize.col('Driver.FirstName'), ' ', Sequelize.col('Driver.LastName')), 'DriverName']],
            },
            include: [
                {
                    model: db.BusStopMapping,
                    attributes: ['Id', 'BusStopId', 'BusId'],
                    include: [
                        {
                            model: db.BusStops,
                            attributes: ['Id', 'Name', 'Amount'],
                            where: {
                                IsDeleted: false,
                            },
                            required: false,
                        },
                    ],
                },
                {
                    model: db.Driver,
                    attributes: [],
                },
            ],
        });

        if (responseData) {
            responseData.dataValues.StopIds = responseData?.BusStopMappings?.map((i) => i.BusStopId);
            responseData.dataValues.StopNames = responseData?.BusStopMappings?.map((i) => i?.BusStop?.Name);
            delete responseData.dataValues?.BusStopMappings;
        }

        auditLog.addAuditLogs(
            AuditModules.Buses,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.BusNumber,
            false
        );
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
// get all Admission for listing and dropdown
exports.GetAllBusesName = async function (req, res) {
    try {
        let responseData = await db.Buses.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: {
                include: [[Sequelize.fn('CONCAT', Sequelize.col('Driver.FirstName'), ' ', Sequelize.col('Driver.LastName')), 'DriverName']],
            },
            include: [
                {
                    model: db.BusStopMapping,
                    attributes: ['Id', 'BusStopId', 'BusId'],
                    include: [
                        {
                            model: db.BusStops,
                            attributes: ['Id', 'Name', 'Amount'],
                            where: {
                                IsDeleted: false,
                            },
                            required: false,
                        },
                    ],
                },
                {
                    model: db.Driver,
                    attributes: [],
                },
            ],
        });

        await responseData?.rows.map((row) => {
            row.dataValues.StopIds = row?.BusStopMappings?.map((i) => i.BusStopId);
            row.dataValues.StopNames = row?.BusStopMappings?.map((i) => i?.BusStop?.Name);
            delete row.dataValues?.BusStopMappings;
        });
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelBuses = async function (req, res) {
    try {
        // get all locations
        let dbBuses = await db.Buses.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: {
                include: [[Sequelize.fn('CONCAT', Sequelize.col('Driver.FirstName'), ' ', Sequelize.col('Driver.LastName')), 'DriverName']],
            },
            include: [
                {
                    model: db.BusStopMapping,
                    attributes: ['Id', 'BusStopId', 'BusId'],
                    include: [
                        {
                            model: db.BusStops,
                            attributes: ['Id', 'Name', 'Amount'],
                            where: {
                                IsDeleted: false,
                            },
                            required: false,
                        },
                    ],
                },
                {
                    model: db.Driver,
                    attributes: [],
                },
            ],
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Buses'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            { header: 'Sr No', key: 'sr_no' },
            { header: 'BusNumber', key: 'BusNumber' },
            { header: 'RCNumber', key: 'RCNumber' },
            { header: 'DriverName', key: 'DriverName' },
            { header: 'StopNames', key: 'StopNames' },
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
        let counter = 1;
        dbBuses.forEach((data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                sr_no: counter,
                BusNumber: data.BusNumber,
                RCNumber: data.RCNumber,
                DriverName: data?.dataValues?.DriverName,
                StopNames: data?.BusStopMappings?.map((i) => i?.BusStop?.Name).join(', '),
            });
            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');

        auditLog.addAuditLogs(
            AuditModules.Buses,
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
exports.BulkDeleteBuses = async function (req, res) {
    try {
        // delete inquiry
        await db.Buses.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Buses,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.STUDENT_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
