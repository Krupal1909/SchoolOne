const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const constant = require('../../constant.js');
const Sequelize = require('sequelize');
const { Op } = require('sequelize');

const HouseModel = {
    Name: 'required',
    //Logo: 'required',
    //Description: 'required',
};

// Manage House
exports.ManageHouse = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, HouseModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constant.TABLE_House, ['Name']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constant.ERR_ENTITY_DUPLICATION,
            });
        var objToManage = new Object({
            Name: req.body.Name,
            Logo: JSON.stringify(req.body.Logo),
            Description: req.body.Description,
            BranchId: Number(req.token.BranchId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0) {
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
                }
                // return res.status(HttpStatusCode.BAD_REQUEST).json({
                //     status: HttpStatusCode.BAD_REQUEST,
                //     message: `${constant.CANNOT_UPDATE_DELETED_HOUSE}`,
                // });
            }

            // Proceed with update if the house is not deleted
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.House.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            resMes = objToManage.IsDeleted ? con.HOUSE_DELETED : con.HOUSE_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.HOUSE_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.House.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.House,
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

async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbStudentConflict = await db.Student.findAll({
            where: {
                HouseId: { $in: dataToDelete.map((e) => e.Id) },
            },
            include : {
                model: db.StudentAcademicYearMapping,
                as: "StudentAcademicYearMappings",
                where: {
                    IsDeleted: false,
                }
            }
        });
        if (dbStudentConflict.length > 0)
            dbStudentConflict.forEach((student) => {
                errResponseData.push(
                    constant.ERR_STUDENT_ASSOCIATE_HOUSE.replace(
                        'NAME', 
                        `${student.dataValues.FirstName} ${student.dataValues.LastName}`
                    )
                );
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// Get House By Id
exports.GetHouseById = async function (req, res) {
    try {
        const responseData = await db.House.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
        });

        // Check if the house is deleted
        if (!responseData || responseData.IsDeleted) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                message: `${constant.HOUSE_NOT_FOUND}`,
            });
        }

        responseData.Logo = JSON.parse(responseData.Logo);

        // Log the action
        auditLog.addAuditLogs(
            AuditModules.House,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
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

//Get all Houses
exports.GetAllHouse = async function (req, res) {
    try {
        let responseData = await db.House.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        let studentCounts = await db.Student.findAll({
            where: {
                HouseId: { [Op.in]: responseData.rows.map((e) => e.Id) },
                IsDeleted: false,
            },
            include : {
                model: db.StudentAcademicYearMapping,
                as: "StudentAcademicYearMappings",
                attributes: [],
                where :{
                    IsDeleted: false,
                    IsActive: true,
                }
            },
            attributes: ['HouseId', [Sequelize.fn('COUNT', '*'), 'StudentCount']],
            group: ['HouseId'],
            raw: true,
        });

        const studentCountMap = {};
        studentCounts.forEach((e) => {
            studentCountMap[e.HouseId] = e.StudentCount;
        });

        responseData.rows.forEach((data) => {
            data.StudentCount = studentCountMap[data.Id] || 0; 
        });

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.Logo = JSON.parse(data.Logo);
        });

        auditLog.addAuditLogs(
            AuditModules.House,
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

// Bulk import for House
exports.BulkImportHouse = async function (req, res) {
    try {
        // Validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0) {
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        }

        // Set import data
        let dataToImport = [];
        let currentDate = await common.getDate();
        req.body.DataToImport.forEach((data) => {
            // Prepare the data to be inserted into the House table
            dataToImport.push({
                Name: data.Name,
                Description: data.Description,
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
                BranchId: Number(req.token.BranchId),
            });
        });

        // Check for existing houses in the database to prevent duplicates
        let existingHouses = await db.House.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Name),
                },
                IsDeleted: false, // Exclude deleted houses
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        // Initialize an array to track duplicate entries
        let duplicateNames = existingHouses.map((house) => house.Name.toLowerCase());

        // Add validation for duplicates and handle errors
        req.body.DataToImport.forEach((data) => {
            let errObj = { srNo: data.SrNo, error: [] };

            // Check if the house name already exists
            if (duplicateNames.includes(data.Name.toLowerCase())) {
                errObj.error.push(`House with the name '${data.Name}' already exists.`);
            }

            // If errors exist, add the error object to the response data
            if (errObj.error.length > 0) {
                errResponseData.push(errObj);
            }
        });

        // If there are any validation errors, return the error response
        if (errResponseData.length > 0) {
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        }

        // Create bulk entries in the House table
        const result = await db.House.bulkCreate(dataToImport);

        // Add audit log for bulk insert
        auditLog.addAuditLogs(
            AuditModules.House,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            null,
            `${req.token.FirstName} ${req.token.LastName}`,
            dataToImport
        );

        // Send success response with the number of records inserted
        res.json({
            status: HttpStatusCode.OK,
            data: `${result.length} ${constant.HOUSES_SUCCESSFULLY_IMPORTED}`,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function validateData(req, res) {
    try {
        // Extract House Names from the import data
        let houseNames = req.body.DataToImport.map((ele) => ele.Name.toString());
        let uniqueHouseNames = [...new Set(houseNames)];

        // Check if there are any duplicates in the imported data
        if (houseNames.length !== uniqueHouseNames.length) {
            return [{ srNo: 0, error: [`${constant.DUPLICATE_HOUSE_FOUND}`] }];
        }

        // Check for existing houses in the database with the same Name (that are not deleted)
        let existingHouses = await db.House.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Name),
                },
                IsDeleted: false, // Exclude deleted houses
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        // Prepare the error response array
        let errResponseData = [];

        // Validate each house data
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];

            // Check if the House Name already exists in the database
            let existingHouse = existingHouses.find((house) => house.Name.toLowerCase() === data.Name.toLowerCase());

            if (data.Name != '') {
                if (existingHouse) {
                    // If the house already exists, add error to the response
                    errObj.error.push(con.ERR_INVALID_HOUSE_NAME.replace('NAME', data.Name));
                }
            }

            // If there are any errors, add them to the response
            if (errObj.error.length > 0) errResponseData.push(errObj);
        });

        // Return the validation errors
        return errResponseData;
    } catch (error) {
        // Handle any errors that occur during validation
        common.throwException(error, res);
    }
}

exports.GetHouseCountByClass = async (req, res) => {
    try {
        const { Gender, ClassId, SectionIds } = req.body;

        // Validate input
        if (!Gender) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Gender is required.',
            });
        }

        if (!ClassId) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'ClassId is required.',
            });
        }

        if (!SectionIds) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'SectionId is required.',
            });
        }

        // Fetch all houses for the branch
        const dbHouse = await db.House.findAll({
            attributes: ['Id', 'Name', 'Logo'],
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
        });

        // Fetch student counts for the specified ClassId and SectionId, grouped by HouseId
        const dbStudentHouses = await db.StudentAcademicYearMapping.findAll({
            attributes: [
                [Sequelize.col('Student.HouseId'), 'HouseId'],
                [Sequelize.fn('COUNT', Sequelize.col('Student.Id')), 'TotalCount'], // Total students
                [
                    Sequelize.fn(
                        'SUM',
                        Sequelize.literal("CASE WHEN [Student->UserProfile].[Gender] = 1 THEN 1 ELSE 0 END")
                    ),
                    'MaleCount',
                ],
                [
                    Sequelize.fn(
                        'SUM',
                        Sequelize.literal("CASE WHEN [Student->UserProfile].[Gender] = 2 THEN 1 ELSE 0 END")
                    ),
                    'FemaleCount',
                ],
            ],
            where: {
                IsDeleted: false,
                IsActive: true,
                AcademicYearId: req.token.AcademicYearId,
                ClassId, // Filter by specific ClassId
            },
            include: [
                {
                    model: db.Student,
                    as: 'Student',
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        BranchId: Number(req.token.BranchId),
                    },
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                            Where : {
                                Gender : Gender,
                            }
                        },
                    ],
                },
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    attributes: [],
                    required: true,
                    where: {
                        SectionId: SectionIds,
                    },
                },
            ],
            group: [Sequelize.col('Student.HouseId')],
            raw: true,
        });

        // Combine house data with student counts
        const houseData = dbHouse.map((house) => {
            const matchingHouse = dbStudentHouses.find((sh) => sh.HouseId == house.Id);
            return {
                HouseName: house.Name,
                HouseId: house.Id,
                Logo: house.Logo ? JSON.parse(house.Logo) : null,
                MaleCount: matchingHouse ? parseInt(matchingHouse.MaleCount) : 0,
                FemaleCount: matchingHouse ? parseInt(matchingHouse.FemaleCount) : 0,
                TotalCount: matchingHouse ? parseInt(matchingHouse.TotalCount) : 0,
            };
        });

        // Send response
        res.json({
            status: HttpStatusCode.OK,
            data: houseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get all Houses
exports.GetAllHouseName = async function (req, res) {
    try {
        let responseData = await db.House.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId)
            },
            attributes: ['Id', 'Name'],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.House,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk delete House
exports.BulkDeleteHouse = async function (req, res) {
    try {
        
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        await db.House.update(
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
            AuditModules.House,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.HOUSE_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
