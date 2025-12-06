const HttpStatusCode = require('http-status-codes');


const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller');
const excelJS = require('exceljs');
const AuditModules = require('../../constants/AuditModules.js');

const locationModel = {
    Name: 'required',
    Code: 'required',
};

// create, update and delete - Location
exports.ManageLocation = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // Validate request data
        let { isValidate, validationError } = await validator(req.body, locationModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Location, ['Name', 'Code']);
        if (isDuplicate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }

        let objToManage = {
            Name: req.body.Name,
            Code: req.body.Code,
            BranchId: Number(req.token.BranchId),
        };

        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted === true;

            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
                }
            }

            await db.Location.update(objToManage, {
                where: { Id: req.body.Id },
                transaction: transaction,
            });

            if (req.body.AcademicBranchIds && req.body.AcademicBranchIds.length > 0) {
                await db.LocationAcademicBranchMapping.destroy({
                    where: { LocationId: req.body.Id },
                    transaction: transaction,
                });

                let mappingData = [];
                req.body.AcademicBranchIds.forEach((branchId) => {
                    mappingData.push({
                        LocationId: req.body.Id,
                        AcademicBranchId: branchId,
                        BranchId: Number(req.token.BranchId),
                        AcademicYearId: Number(req.token.AcademicYearId),
                    });
                });

                await db.LocationAcademicBranchMapping.bulkCreate(mappingData, { transaction: transaction });
            }

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.LOCATION_DELETED : constants.LOCATION_UPDATED;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            const createdLocation = await db.Location.create(objToManage, { transaction: transaction });

            // Prepare data for bulk insert
            let mappingData = [];
            req?.body?.AcademicBranchIds?.forEach((branchId) => {
                mappingData.push({
                    LocationId: createdLocation.Id,
                    AcademicBranchId: branchId,
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                });
            });

            await db.LocationAcademicBranchMapping.bulkCreate(mappingData, { transaction: transaction });

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.LOCATION_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Location,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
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

async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];

        // validate class room
        let dbClassRoomsConflict = await db.ClassRoom.findAll({
            where: {
                LocationId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false,
            },
        });
        if (dbClassRoomsConflict.length > 0)
            errResponseData.push(
                constants.ERR_LOCATION_ASSSOCIATE_CLASS_ROOM.replace('CLASS_ROOM', dbClassRoomsConflict.map((e) => e.RoomNo).join(', '))
            );

        // validate student
        let dbStudentsConflict = await db.StudentAcademicYearMapping.findAll({
            where: {
                LocationId: { $in: dataToDelete.map((e) => e.Id) },
            },
            include : {
                model: db.Student,
                as: 'Student', 
                attributes : ['FirstName', 'LastName']
            }
        });
        if (dbStudentsConflict.length > 0)
            errResponseData.push(
                constants.ERR_LOCATION_ASSSOCIATE_STUDENT.replace(
                    'STUDENT',
                    dbStudentsConflict.map((e) => e.Student.FirstName + ' ' + e.Student.LastName).join(', ')
                )
            );

        // validate faculty
        let dbFacultyLocationMappingConflict = await db.FacultyLocationMapping.findAll({
            where: {
                LocationId: { $in: dataToDelete.map((e) => e.Id) },
            },
            include: [
                {
                    model: db.Faculty,
                    as: 'FacultyIdData',
                    attributes: ['Id', 'FirstName', 'LastName'],
                },
            ],
            // attributes: {
            //     include: [
            //         [Sequelize.literal('FacultyIdData.FirstName'), 'FacultyFirstName'],
            //         [Sequelize.literal('FacultyIdData.LastName'), 'FacultyLastName'],
            //     ],
            // },
        });
        if (dbFacultyLocationMappingConflict.length > 0)
            errResponseData.push(
                constants.ERR_LOCATION_ASSSOCIATE_FACULTY.replace(
                    'FACULTY',
                    dbFacultyLocationMappingConflict.map((e) => e.FacultyIdData.FirstName + ' ' + e.FacultyIdData.LastName).join(', ')
                )
            );

        // validate admin
        let dbAdminLocationMappingConflict = await db.AdminLocationMapping.findAll({
            where: {
                LocationId: { $in: dataToDelete.map((e) => e.Id) },
            },
            include: [
                {
                    model: db.Admin,
                    as: 'AdminIdData',
                    attributes: ['Id', 'FirstName', 'LastName'],
                },
            ],
            // attributes: {
            //     include: [
            //         [Sequelize.literal('AdminIdData.FirstName'), 'AdminFirstName'],
            //         [Sequelize.literal('AdminIdData.LastName'), 'AdminLastName'],
            //     ],
            // },
        });
        if (dbAdminLocationMappingConflict.length > 0)
            errResponseData.push(
                constants.ERR_LOCATION_ASSOCIATE_ADMIN.replace(
                    'ADMIN',
                    dbAdminLocationMappingConflict.map((e) => e.AdminIdData.FirstName + ' ' + e.AdminIdData.LastName).join(', ')
                )
            );
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all location for listing and dropdown
exports.GetAllLocation = async function (req, res) {
    try {
        var responseData = await db.Location.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.LocationAcademicBranchMapping,
                    as: 'LocationAcademicBranchMappings',
                    required: false,
                    where: {
                        AcademicYearId: req.token.AcademicYearId,
                    },
                    include: [
                        {
                            model: db.AcademicBranch,
                            attributes: ['Id', 'Name', 'Code'],
                        },
                    ],
                },
            ],
        });

        responseData = JSON.parse(JSON.stringify(responseData));

        responseData.rows.forEach((row) => {
            row.AcademicBranchIds = [];
            row.AcademicBranchNames = [];

            row.LocationAcademicBranchMappings.forEach((i) => {
                row.AcademicBranchIds.push(i.AcademicBranchId);
                row.AcademicBranchNames.push(i.AcademicBranch.Name);
            });
            row.AcademicBranchNames = row.AcademicBranchNames.join(', ');
            delete row.LocationAcademicBranchMappings;
        });

        auditLog.addAuditLogs(
            AuditModules.Location,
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

exports.GetAllLocationNameCode = async function (req) {
    // let tokenData = await common.getTokenData(req);
    let matchCond = {
        IsDeleted: false,
        BranchId: Number(req.token.BranchId),
    };

    // if faculty login
    if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
        let facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);
        matchCond.Id = { $in: facultyLocationIds };
    } else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
        let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
        matchCond.Id = { $in: adminLocationIds };
    }

    let responseData = await db.Location.findAll({
        where: matchCond,
        order: [['Name', 'ASC']],
    });
    return responseData;
};

// get all Location for dropdown
exports.GetAllLocationName = async function (req, res) {
    try {
        let responseData = await exports.GetAllLocationNameCode(req);

        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Location by Id for edit
exports.GetLocationById = async function (req, res) {
    try {
        let responseData = await db.Location.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Location,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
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

// bulk delete Location
exports.BulkDeleteLocation = async function (req, res) {
    try {

        // validate data before delete
                let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
                if (errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
                    
        await db.Location.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Location,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.LOCATION_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelLocation = async function (req, res) {
    try {
        // get all locations
        let dbLocations = await db.Location.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            include: [
                {
                    model: db.LocationAcademicBranchMapping,
                    as: 'LocationAcademicBranchMappings',
                    include: [
                        {
                            model: db.AcademicBranch,
                            as: 'AcademicBranch',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
            ],
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Locations'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            { header: 'Sr No', key: 'sr_no' },
            { header: 'Name', key: 'name' },
            { header: 'Code', key: 'code' },
            { header: 'Academic Branch', key: 'academicBranch' },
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
        dbLocations.forEach((data, index) => {
            var AcademicBranchNames = [];
            data.dataValues.LocationAcademicBranchMappings.forEach((i) => {
                AcademicBranchNames.push(i.AcademicBranch.Name);
            });
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                sr_no: counter,
                name: data.dataValues.Name,
                code: data.dataValues.Code,
                academicBranch: AcademicBranchNames.join(', '),
            });
            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');

        auditLog.addAuditLogs(
            AuditModules.Location,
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

// location bulk import
exports.BulkImportLocation = async function (req, res) {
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
                Code: data.Code,
                BranchId: Number(req.token.BranchId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        // create bulk admin entries
        await db.Location.bulkCreate(dataToImport);

        // update setup assistant data
        if (req.body.IsUpdateSetupAssistant) await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Society');

        auditLog.addAuditLogs(
            AuditModules.Location,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        res.json({
            status: HttpStatusCode.OK,
            data: constants.LOCATION_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function validateData(req, res) {
    try {
        let dbLocation = await db.Location.findAll({
            where: {
                IsDeleted: false,
                $or: [
                    {
                        Name: {
                            $in: req.body.DataToImport.map((e) => e.Name),
                        },
                    },
                    {
                        Code: {
                            $in: req.body.DataToImport.map((e) => e.Code),
                        },
                    },
                ],
                BranchId: Number(req.token.BranchId),
            },
        });
        dbLocation = JSON.parse(JSON.stringify(dbLocation));

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            if (dbLocation.map((e) => e.Name.toLowerCase().trim()).includes(data.Name.toLowerCase().trim()))
                errObj.error.push(constants.ERR_LOCATION_EXIST.replace('NAME', data.Name));
            if (dbLocation.map((e) => e.Code.toLowerCase().trim()).includes(data.Code.toLowerCase().trim()))
                errObj.error.push(constants.ERR_LOCATION_CODE_EXIST.replace('CODE', data.Code));
            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
