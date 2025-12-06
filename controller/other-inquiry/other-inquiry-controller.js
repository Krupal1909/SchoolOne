const db = require('../../models');
const enums = require('../../enum');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const HttpStatusCode = require('http-status-codes');
const constants = require('../../constant');
const excelJS = require('exceljs');
const AuditModules = require('../../constants/AuditModules.js');
const devExtremeFilters = require('../../utilities/dev-extreme-filters.js');


const OtherInquiryModel = {
    FirstName: 'required',
};

// create, update and delete - Admission
exports.ManageOtherInquiry = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, OtherInquiryModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            NamePrefix: req.body.NamePrefix,
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,

            Email: req.body.Email,
            ContactNumber: req.body.ContactNumber,
            Gender: req.body.Gender,

            DateOfInquiry: req.body.DateOfInquiry,
            OtherDetails: req.body.OtherDetails,
            BranchId: req.token.BranchId,

            IsDeleted: false,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            if (req.body.InquiryStatus) objToManage.InquiryStatus = req.body.InquiryStatus;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.OtherInquiry.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.OTHERINQUIRY_DELETED : constants.OTHERINQUIRY_UPDATED;
        }

        // it will create new record
        else {
            //create user tables
            objToManage.InquiryStatus = enums.InquiryStatus.Lead.value;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();
            await db.OtherInquiry.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
            resMes = constants.OTHERINQUIRY_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.OtherInquiry,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.FirstName + ' ' + objToManage.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Admission for listing and dropdown
exports.GetAllOtherInquiry = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = await common.getKendoObject(req);
        let responseData = await db.OtherInquiry.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                $and: [filters],
            },
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        // save grid filters
        common.saveGridFilters(constants.GRID_ADMISSION, req.body, req.token.UserId);

        auditLog.addAuditLogs(
            AuditModules.OtherInquiry,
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

// download excel
exports.DownloadExcelOtherInquiry = async function (req, res) {
    try {
        // get all locations
        let dbInquiry = await db.OtherInquiry.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
            nest: true,
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Inquiry'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            { header: 'Sr No', key: 'sr_no' },
            { header: 'DateOfInquiry', key: 'DateOfInquiry' },
            { header: 'InquiryStatus', key: 'InquiryStatus' },
            { header: 'NamePrefix', key: 'NamePrefix' },
            { header: 'FirstName', key: 'FirstName' },
            { header: 'LastName', key: 'LastName' },
            { header: 'Email', key: 'Email' },
            { header: 'ContactNumber', key: 'ContactNumber' },
            { header: 'Gender', key: 'Gender' },
            { header: 'OtherDetails', key: 'OtherDetails' },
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
        dbInquiry.forEach((data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                sr_no: counter,
                DateOfInquiry: data.DateOfInquiry,
                InquiryStatus: enums.InquiryStatus.get(data.InquiryStatus).toString(),
                NamePrefix: data.NamePrefix,
                FirstName: data.FirstName,
                LastName: data.LastName,
                Email: data.Email,
                ContactNumber: data.ContactNumber,
                Gender: enums.Gender.get(data?.Gender)?.toString(),
                FatherName: data.FatherName,
                MotherName: data.MotherName,
                BirthDate: data.BirthDate,
                OtherDetails: data.OtherDetails,
            });
            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');

        auditLog.addAuditLogs(
            AuditModules.OtherInquiry,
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
exports.BulkDeleteOtherInquiry = async function (req, res) {
    try {
        // delete inquiry
        await db.OtherInquiry.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.OtherInquiry,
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

// get all other inquiry dev extreme
exports.GetAllOtherInquiryDevExtreme = async function (req, res) {
    try {

        let whereCondition = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        }

        var responseObj;
        if (req.body) {
            responseObj = await devExtremeFilters.devExtremeFilters(
                req.body,
                db.OtherInquiry.name,
                // modelIncludes,
                // columnOptions,
                // attributes,
                // { CreatedBy: false, UpdatedBy: false },
                // [['OrderDate', 'DESC']]
            );
        }

        const otherInquiryCount = await db.OtherInquiry.count({
            where: {
                ...whereCondition,
                ...responseObj.dxCondition
            },
            include: responseObj.includeWithoutAttributes,
        });

        let dbOtherInquiry = await db.OtherInquiry.findAll({
            where: {
                ...whereCondition,
                ...responseObj.dxCondition
            },
            include: responseObj.include,
            attributes: responseObj.attributes,
            order: responseObj.order,
            group: responseObj.group,
            offset: responseObj.offset,
            limit: responseObj.limit,
            subQuery: false,
        });

        if (req.body.group) {
            dbOtherInquiry = await devExtremeFilters.formattingGroupedData(req.body.group, dbOtherInquiry);
        }


        dbOtherInquiry = JSON.parse(JSON.stringify(dbOtherInquiry));

        auditLog.addAuditLogs(
            AuditModules.OtherInquiry,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.json({
            data: dbOtherInquiry,
            total: otherInquiryCount,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};