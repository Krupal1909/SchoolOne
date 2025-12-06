const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const excelJS = require('exceljs');
const AuditModules = require('../../constants/AuditModules.js');
const labelModel = {
    Name: 'required',
};

// Manage Label
exports.ManageLabel = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, labelModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Type: req.body.Type,
            Description: req.body.Description,
        });

        // Label has to be unique for any type.
        const existingLabel = await db.Label.findOne({
            where: {
                Name: req.body.Name,
                // Type: req.body.Type,
                IsDeleted: false,
            },
        });

        if (existingLabel && existingLabel.Id !== req.body.Id) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Same Name and Type already exists.',
            });
        }

        let auditAction = '';
        var dbLabel;
        if (req.body.Id) {
            dbLabel = await db.Label.findOne({
                where: {
                    Id: req.body.Id,
                    IsDeleted: false,
                },
            });
            if (dbLabel?.IsDefault) {
                return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                    data: 'Cannot edit system default data.',
                });
            }

            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Label.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            if (objToManage.IsDeleted) {
                await db.Translation.update(
                    {
                        IsDeleted: true,
                    },
                    {
                        where: {
                            LabelId: dbLabel.Id,
                        },
                    }
                );
            }

            resMes = objToManage.IsDeleted ? con.LABEL_DELETED : con.LABEL_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.LABEL_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            dbLabel = await db.Label.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.Label,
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

//Get all label
exports.GetAllLabel = async function (req, res) {
    try {
        let responseData = await db.Label.findAndCountAll({
            where: { IsDeleted: false },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.Label,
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

//Get all label
exports.GetAllLabelName = async function (req, res) {
    try {
        var whereCondition = {};
        if (req?.query?.Type) {
            whereCondition.Type = req?.query?.Type;
        }
        let responseData = await db.Label.findAll({
            where: {
                IsDeleted: false,
                ...whereCondition,
            },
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

//Get Label By Id
exports.GetLabelById = async function (req, res) {
    try {
        const responseData = await db.Label.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.Label,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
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

// bulk delete Label
exports.BulkDeleteLabel = async function (req, res) {
    try {
        await db.Translation.destroy({
            where: {
                LabelId: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
        });
        await db.Label.destroy({
            where: {
                Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Label,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            null
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.LABEL_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelLabel = async function (req, res) {
    try {
        // get all label
        let dbLabels = await db.Label.findAll({
            where: {
                IsDeleted: false,
            },
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Labels'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            { header: 'Sr No', key: 'sr_no' },
            { header: 'Type', key: 'type' },
            { header: 'Name', key: 'name' },
            { header: 'Description', key: 'description' },
        ];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.header.length < 12 ? 12 : column.header.length;
        });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(1).font = { bold: true };

        const typeMapping = {
            1: 'Web',
            2: 'Mobile',
        };

        // Dump all the data into Excel
        let counter = 1;
        dbLabels.forEach((data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                sr_no: counter,
                type: typeMapping[data.dataValues.Type],
                name: data.dataValues.Name,
                description: data.dataValues.Description,
            });
            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');

        auditLog.addAuditLogs(
            AuditModules.Label,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            null,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// label bulk import
exports.BulkImportLabel = async function (req, res) {
    try {
        // validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // set import data
        let dataToImport = [];
        let currentDate = await common.getDate();
        req.body.DataToImport.forEach((data) => {
            dataToImport.push({
                Name: data.Name,
                Type: data.Type,
                Description: data.Description,
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        // create bulk admin entries
        await db.Label.bulkCreate(dataToImport);

        auditLog.addAuditLogs(
            AuditModules.Label,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            null,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        res.json({
            status: HttpStatusCode.OK,
            data: con.LABEL_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// async function validateData(req, res) {
//     try {
//         let dbLabel = await db.Label.findAll({
//             where: {
//                 IsDeleted: false,
//                 $or: [
//                     {
//                         Name: {
//                             $in: req.body.DataToImport.map((e) => e.Name),
//                         },
//                     },
//                     {
//                         Description: {
//                             $in: req.body.DataToImport.map((e) => e.Description),
//                         },
//                     },
//                 ],
//             },
//         });
//         dbLabel = JSON.parse(JSON.stringify(dbLabel));

//         let errResponseData = [];
//         req.body.DataToImport.forEach((data) => {
//             errObj = {};
//             errObj.srNo = data.SrNo;
//             errObj.error = [];
//             if (dbLabel.map((e) => e.Name.toLowerCase().trim()).includes(data.Name.toLowerCase().trim()))
//                 errObj.error.push(con.ERR_LABEL_EXIST.replace('NAME', data.Name));
//             if (dbLabel.map((e) => e.Description.toLowerCase().trim()).includes(data.Description.toLowerCase().trim()))
//                 errObj.error.push(con.ERR_LABEL_DESCRIPTION_EXIST.replace('DESCRIPTION', data.Description));
//             if (errObj.error.length > 0) errResponseData.push(errObj);
//         });
//         return errResponseData;
//     } catch (error) {
//         common.throwException(error, res);
//     }
// }
async function validateData(req, res) {
    try {
        const dataToImport = req.body.DataToImport;
        let dbLabel = await db.Label.findAll({
            where: {
                IsDeleted: false,
                $or: dataToImport.flatMap((data) => [
                    {
                        Name: data.Name,
                        // Type: data.Type,
                    },
                    {
                        Description: data.Description,
                        Type: data.Type,
                    },
                ]),
            },
        });
        dbLabel = JSON.parse(JSON.stringify(dbLabel));
        let errResponseData = [];
        dataToImport.forEach((data) => {
            let errObj = {
                srNo: data.SrNo,
                error: [],
            };
            if (dbLabel.some((e) => e.Name.toLowerCase().trim() === data.Name.toLowerCase().trim() && e.Type === data.Type)) {
                errObj.error.push(con.ERR_LABEL_EXIST.replace('NAME', data.Name));
            }
            if (dbLabel.some((e) => e.Description.toLowerCase().trim() === data.Description.toLowerCase().trim() && e.Type === data.Type)) {
                errObj.error.push(con.ERR_LABEL_DESCRIPTION_EXIST.replace('DESCRIPTION', data.Description));
            }
            if (errObj.error.length > 0) {
                errResponseData.push(errObj);
            }
        });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
