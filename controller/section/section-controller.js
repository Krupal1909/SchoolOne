const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');

const sectionModel = {
    Name: 'required',
};

// create, update and delete - Section
exports.ManageSection = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, sectionModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Section);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // if it's default section
        if (req.body.IsDeleted && req.body.IsDefault)
            return res.json({
                status: 201,
                data: constants.ERR_CAN_NOT_DELETE_DEFAULT_SECTION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            BranchId: Number(req.token.BranchId),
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
                if (errResponseData.length > 0)
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
                // delete Class Section Mapping
                await db.ClassSectionMapping.destroy({
                    where: {
                        SectionId: req.body.Id,
                    },
                });
            }

            await db.Section.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.SECTION_DELETED : constants.SECTION_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.Section.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.SECTION_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Section,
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
        common.throwException(error, res);
    }
};
// bulk delete - Section
exports.BulkDeleteSection = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // get default section and restrict from delete default section
        let dbDefaultSection = await db.Section.findOne({ where: { IsDefault: true, BranchId: Number(req.token.BranchId) } });
        req.body.DataToDelete = req.body.DataToDelete.filter((e) => e.Id != dbDefaultSection.Id);

        // delete section
        await db.Section.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        // delete Class Section Mapping
        await db.ClassSectionMapping.destroy({
            where: {
                SectionId: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Section,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.SECTION_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbStudentConflict = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                SectionId: { $in: dataToDelete.map((e) => e.Id) },
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.StudentIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.StudentIdData.LastName'), 'StudentLastName'],
                    [Sequelize.col('SectionIdData.Name'), 'SectionName'],
                ],
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: ['Id'],
                    include: [
                        {
                            model: db.Student,
                            as: 'StudentIdData',
                            attributes: ['Id'],
                        },
                    ],
                },
                {
                    model: db.Section,
                    as: 'SectionIdData',
                    attributes: [],
                },
            ],
        });
        if (dbStudentConflict.length > 0)
            dbStudentConflict.forEach((student) => {
                errResponseData.push(
                    constants.ERR_STUDENT_ASSOCIATE_SECTION.replace(
                        'STUDENT_NAME',
                        `${student.dataValues.StudentFirstName} ${student.dataValues.StudentLastName}`
                    ).replace('SECTION_NAME', student.dataValues.SectionName)
                );
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all sections for listing and dropdown
exports.GetAllSection = async function (req, res) {
    try {
        let responseData = await db.Section.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Section,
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

exports.GetSectionById = async function (req, res) {
    try {
        let responseData = await db.Section.findOne({
            where: {
                Id: parseInt(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Section,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Name,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all sections by class
// exports.GetAllSectionByClass = async function (req, res) {
//     try {
//         let responseData = await db.ClassSectionMapping.findAndCountAll({
//             where: {
//                 BranchId: parseInt(req.token.BranchId),
//                 IsDeleted: false
//             },
//             attributes: ['Name', 'Id']
//         })

//         let req.token = await common.getreq.token(req)
//         auditLog.addAuditLogs(AuditModules.Section, enums.AuditAction.Visited.key, req.token.UserId, req.token.BranchId, req.token.FirstName + ' ' + req.token.LastName, null, null, false)
//         return res.status(HttpStatusCode.OK).json({
//             data: responseData.rows,
//             total: responseData.count
//         });
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

// section bulk import
exports.BulkImportSection = async function (req, res) {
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
                BranchId: Number(req.token.BranchId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        // create bulk admin entries
        await db.Section.bulkCreate(dataToImport);

        // update setup assistant data
        if (req.body.IsUpdateSetupAssistant) await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Section');

        auditLog.addAuditLogs(
            AuditModules.Section,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        res.json({
            status: HttpStatusCode.OK,
            data: constants.SECTION_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let dbSections = await db.Section.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Name),
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbSections = JSON.parse(JSON.stringify(dbSections));

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            if (dbSections.map((e) => e.Name.toLowerCase().trim()).includes(data.Name.toLowerCase().trim()))
                errObj.error.push(constants.ERR_SECTION_EXIST.replace('NAME', data.Name));
            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
