const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');

const subjectModel = {
    Name: 'required',
    SubjectPreference: 'required',
};

// create, update and delete - Subject
exports.ManageSubject = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        // validate request data
        let { isValidate, validationError } = await validator(req.body, subjectModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Subject);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            Code: req.body.Code,
            SubjectPreference: req.body.SubjectPreference,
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
            }

            await db.Subject.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.SUBJECT_DELETED : constants.SUBJECT_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.Subject.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.SUBJECT_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Subject,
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
// bulk delete - Subject
exports.BulkDeleteSubject = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // delete section
        await db.Subject.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Subject,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.SUBJECT_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate faculty
        let dbFacultyConflict = await db.FacultySubjectMapping.findAll({
            where: {
                SubjectId: { $in: dataToDelete.map((e) => e.Id) },
            },
            attributes: {
                include: [
                    [Sequelize.literal('FacultyIdData.FirstName'), 'FacultyFirstName'],
                    [Sequelize.literal('FacultyIdData.LastName'), 'FacultyLastName'],
                ],
            },
            include: [
                {
                    model: db.Faculty,
                    as: 'FacultyIdData',
                    attributes: ['Id'],
                },
            ],
        });
        if (dbFacultyConflict.length > 0)
            dbFacultyConflict.forEach((faculty) => {
                errResponseData.push(
                    constants.ERR_FACULTY_ASSOCIATE_SUBJECT.replace(
                        'NAME',
                        `${faculty.dataValues.FacultyFirstName} ${faculty.dataValues.FacultyLastName}`
                    )
                );
            });

        // validate student
        let dbStudentConflict = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                SubjectId: { $in: dataToDelete.map((e) => e.Id) },
            },
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.StudentIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('StudentAcademicYearMapping.StudentIdData.LastName'), 'StudentLastName'],
                    [Sequelize.col('SubjectIdData.Name'), 'SubjectName'],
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
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
            ],
        });
        if (dbStudentConflict.length > 0)
            dbStudentConflict.forEach((student) => {
                errResponseData.push(
                    constants.ERR_STUDENT_ASSOCIATE_SUBJECT.replace(
                        'STUDENT_NAME',
                        `${student.dataValues.StudentFirstName} ${student.dataValues.StudentLastName}`
                    ).replace('SUBJECT_NAME', student.dataValues.SubjectName)
                );
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all subjects for listing and dropdown
exports.GetAllSubject = async function (req, res) {
    try {
        let responseData = await db.Subject.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            raw: true
        });

        // get faculties
        let dbFacultySubjectMapping = await db.FacultySubjectMapping.findAll({
            where: {
                SubjectId: { $in: responseData.rows.map((e) => e.Id) },
            },
        });

        // set subject data in faculties
        responseData.rows.forEach((data) => {
            data.FacultyCount = dbFacultySubjectMapping.filter((ele) => ele.SubjectId == data.Id).length;
        });

        auditLog.addAuditLogs(
            AuditModules.Subject,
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

exports.GetSubjectById = async function (req, res) {
    try {
        let responseData = await db.Subject.findOne({
            where: {
                Id: parseInt(req.params.id),
            },
        });

        // let tokenData = await common.getTokenData(req);
        auditLog.addAuditLogs(
            AuditModules.Subject,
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

// get all subjects by class
// exports.GetAllSubjectByClass = async function (req, res) {
//     try {
//         let responseData = await db.ClassSubjectMapping.findAndCountAll({
//             where: {
//                 BranchId: parseInt(req.token.BranchId),
//                 IsDeleted: false
//             },
//             attributes: ['Name', 'Id']
//         })

//         let tokenData = await common.getTokenData(req)
//         auditLog.addAuditLogs(AuditModules.Subject, enums.AuditAction.Visited.key, tokenData.UserId, tokenData.BranchId, tokenData.FirstName + ' ' + tokenData.LastName, null, null, false)
//         return res.status(HttpStatusCode.OK).json({
//             data: responseData.rows,
//             total: responseData.count
//         });
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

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

//         let tokenData = await common.getTokenData(req)
//         auditLog.addAuditLogs(AuditModules.Subject, enums.AuditAction.Visited.key, tokenData.UserId, tokenData.BranchId, tokenData.FirstName + ' ' + tokenData.LastName, null, null, false)
//         return res.status(HttpStatusCode.OK).json({
//             data: responseData.rows,
//             total: responseData.count
//         });
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

// subject bulk import
exports.BulkImportSubject = async function (req, res) {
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
                SubjectPreference: data.SubjectPreference,
                BranchId: Number(req.token.BranchId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        // create bulk admin entries
        await db.Subject.bulkCreate(dataToImport);

        // update setup assistant data
        if (req.body.IsUpdateSetupAssistant) await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Subject');

        auditLog.addAuditLogs(
            AuditModules.Subject,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        res.json({
            status: HttpStatusCode.OK,
            data: constants.SUBJECT_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let dbSubjects = await db.Subject.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Name),
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbSubjects = JSON.parse(JSON.stringify(dbSubjects));

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            if (dbSubjects.map((e) => e.Name.toLowerCase().trim()).includes(data.Name.toLowerCase().trim()))
                errObj.error.push(constants.ERR_SUBJECT_EXIST.replace('NAME', data.Name));
            if (dbSubjects.map((e) => e.Code.toLowerCase().trim()).includes(data.Code.toLowerCase().trim()))
                errObj.error.push(constants.ERR_SUBJECT_CODE_EXIST.replace('CODE', data.Code));
            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
