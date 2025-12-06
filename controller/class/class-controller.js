const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var _ = require('lodash');
const AuditModules = require('../../constants/AuditModules.js');

const classModel = {
    Name: 'required',
};

// create, update and delete - Class
exports.ManageClass = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, classModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Class);
        if (isDuplicate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name,
            Code: req.body.Code,
            IsMultiSection: req.body.IsMultiSection,
            IsDayWiseAttendance: req.body.IsDayWiseAttendance,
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
                if (errResponseData.length > 0) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
                }
            }

            await db.Class.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction: transaction,
            });
            await updateMappingEntries(req, transaction);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.CLASS_DELETED : constants.CLASS_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbClass = await db.Class.create(objToManage, {
                transaction: transaction,
            });
            req.body.ClassId = dbClass.Id;
            await updateMappingEntries(req, transaction);

            // update setup assistant data
            if (req.body.IsUpdateSetupAssistant)
                await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Classes', transaction);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.CLASS_CREATED;
        }
        auditLog.addAuditLogs(
            AuditModules.Class,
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
async function updateMappingEntries(req, transaction) {
    if (req.body.IsDeleted) {
        await db.ClassSectionMapping.destroy({
            where: {
                ClassId: req.body.Id,
            },
            transaction: transaction,
        });
        await db.ClassSubjectMapping.destroy({
            where: {
                ClassId: req.body.Id,
            },
            transaction: transaction,
        });
        return true;
    }

    let defaultSection = await db.Section.findOne({
        where: { BranchId: Number(req.token.BranchId), IsDefault: true },
        raw: true,
    });

    // at class creation
    if (req.body.IsMultiSection != true) {
        req.body.SectionIds = [defaultSection.Id];
    }

    // else if (req.body.IsMultiSection == true && req.body.SectionIds.length > 0) {
    //     req.body.SectionIds = req.body.SectionIds.filter((i) => i != defaultSection.Id);
    // }

    // destroy mapping which deleted
    if (req.body.Id) {
        await db.ClassSectionMapping.destroy({
            where: {
                ClassId: req.body.Id,
                SectionId: { $in: req.body.SectionData.filter((e) => !req.body.SectionIds.includes(e.SectionId)).map((f) => f.SectionId) },
            },
            transaction: transaction,
        });
        req.body.SectionIds = req.body.SectionIds.filter((e) => !req.body.SectionData.map((f) => f.SectionId).includes(e));
    }
    let dataToInsert = req.body.SectionIds.map(
        (m) =>
            new Object({
                ClassId: req.body.Id ?? req.body.ClassId,
                SectionId: m,
            })
    );
    await db.ClassSectionMapping.bulkCreate(dataToInsert, { transaction: transaction });

    // update mapping entries for Subject
    // deleting all old records
    if (req.body.Id) {
        await db.ClassSubjectMapping.destroy({
            where: {
                ClassId: req.body.Id,
                // SubjectId: { $in: req.body.SubjectData.filter(e => !req.body.SubjectIds.includes(e.SubjectId)).map(f => f.SubjectId) }
            },
            transaction: transaction,
        });
    }
    dataToInsert = [];
    req.body.CompulsorySubjectIds.forEach((m) => {
        dataToInsert.push({
            ClassId: req.body.Id ?? req.body.ClassId,
            SubjectId: m,
            SubjectType: enums.SubjectType.Compulsory.value,
        });
    });
    req.body.OptionalSubjectIds.forEach((m) => {
        dataToInsert.push({
            ClassId: req.body.Id ?? req.body.ClassId,
            SubjectId: m,
            SubjectType: enums.SubjectType.Optional.value,
        });
    });
    req.body.AdditionalSubjectIds.forEach((m) => {
        dataToInsert.push({
            ClassId: req.body.Id ?? req.body.ClassId,
            SubjectId: m,
            SubjectType: enums.SubjectType.Additional.value,
        });
    });
    req.body.PracticalSubjectIds.forEach((m) => {
        dataToInsert.push({
            ClassId: req.body.Id ?? req.body.ClassId,
            SubjectId: m,
            SubjectType: enums.SubjectType.Practical.value,
        });
    });

    // creating all new records.
    await db.ClassSubjectMapping.bulkCreate(dataToInsert, {
        transaction: transaction,
    });
    return true;
}

// bulk delete - Class
exports.BulkDeleteClass = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        }
        // delete mapping
        await db.ClassSectionMapping.destroy({
            where: {
                ClassId: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
            transaction,
        });
        await db.ClassSubjectMapping.destroy({
            where: {
                ClassId: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
            transaction,
        });

        // delete class
        await db.Class.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
                transaction,
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Class,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.CLASS_BULK_DELETED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbStudentConflict = await db.StudentAcademicYearMapping.findAll({
            where: {
                ClassId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('StudentIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.literal('StudentIdData.LastName'), 'StudentLastName'],
                ],
            },
            include: [
                {
                    model: db.Student,
                    as: 'StudentIdData',
                    attributes: ['Id'],
                },
            ],
        });
        if (dbStudentConflict.length > 0)
            dbStudentConflict.forEach((student) => {
                errResponseData.push(
                    constants.ERR_STUDENT_ASSOCIATE_CLASS.replace(
                        'NAME',
                        `${student.dataValues.StudentFirstName} ${student.dataValues.StudentLastName}`
                    )
                );
            });

        // validate faculty
        let dbFacultyConflict = await db.FacultyClassMapping.findAll({
            where: {
                ClassId: { $in: dataToDelete.map((e) => e.Id) },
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
                    constants.ERR_FACULTY_ASSOCIATE_CLASS.replace(
                        'NAME',
                        `${faculty.dataValues.FacultyFirstName} ${faculty.dataValues.FacultyLastName}`
                    )
                );
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all Class for listing
exports.GetAllClass = async function (req, res) {
    try {
        let responseData = await db.Class.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        // get students
        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                ClassId: { $in: responseData.rows.map((e) => e.Id) },
                IsDeleted: false,
            },
        });

        // get faculties
        let dbFacultyClassMapping = await db.FacultyClassMapping.findAll({
            where: {
                ClassId: { $in: responseData.rows.map((e) => e.Id) },
            },
        });

        // get section data
        let classSectionCond = {
            ClassId: { $in: responseData.rows.map((e) => e.Id) },
        };
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
            classSectionCond.SectionId = { $in: req.body.customFilters.SectionIds };
        }
        let classSections = await db.ClassSectionMapping.findAll({
            where: classSectionCond,
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
        });
        // get subject data
        let classSubjectCond = {
            ClassId: { $in: responseData.rows.map((e) => e.Id) },
        };
        if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
            classSubjectCond.SubjectId = { $in: req.body.customFilters.SubjectIds };
        }
        let classSubjects = await db.ClassSubjectMapping.findAll({
            where: classSubjectCond,
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
        });

        // set class and subject data in faculties
        responseData.rows.forEach((data) => {
            data.dataValues.StudentCount = dbStudentAcademicYearMapping.filter((ele) => ele.ClassId == data.Id).length;
            data.dataValues.FacultyCount = dbFacultyClassMapping.filter((ele) => ele.ClassId == data.Id).length;
            data.dataValues.SectionData = classSections.filter((e) => e.ClassId == data.Id);
            data.dataValues.SectionIds = data.dataValues.SectionData.map((e) => e.SectionId);
            data.dataValues.SubjectData = classSubjects.filter((e) => e.ClassId == data.Id);
            // data.dataValues.SubjectIds = data.dataValues.SubjectData.map(e => e.SubjectId)
            data.dataValues.CompulsorySubjectIds = data.dataValues.SubjectData.filter(
                (s) => s.SubjectType == enums.SubjectType.Compulsory.value
            ).map((e) => e.SubjectId);
            data.dataValues.OptionalSubjectIds = data.dataValues.SubjectData.filter(
                (s) => s.SubjectType == enums.SubjectType.Optional.value
            ).map((e) => e.SubjectId);
            data.dataValues.AdditionalSubjectIds = data.dataValues.SubjectData.filter(
                (s) => s.SubjectType == enums.SubjectType.Additional.value
            ).map((e) => e.SubjectId);
            data.dataValues.PracticalSubjectIds = data.dataValues.SubjectData.filter(
                (s) => s.SubjectType == enums.SubjectType.Practical.value
            ).map((e) => e.SubjectId);
        });

        // if customFilter, then remove records
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
            responseData.rows = responseData.rows.filter((e) => e.dataValues.SectionIds.length > 0);
        }
        if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
            responseData.rows = responseData.rows.filter((e) => e.dataValues.SubjectData.length > 0);
        }

        auditLog.addAuditLogs(
            AuditModules.Class,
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

exports.GetAllClassNameCode = async function (req) {
    let matchCond = {
        IsDeleted: false,
        BranchId: Number(req.token.BranchId),
    };

    let subMatchCond = [];

    // if faculty login
    // let tokenData = await common.getTokenData(req);
    if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
        let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
        let facultySubjectIds = await common.getFacultySubjectIds(req.token.FacultyId);
        matchCond.Id = { $in: facultyClassIds };
        subMatchCond.push({
            $or: [
                {
                    // class and subject assigned
                    $and: [
                        {
                            ClassId: {
                                $in: facultyClassIds,
                            },
                        },
                        {
                            SubjectId: {
                                $in: facultySubjectIds,
                            },
                        },
                    ],
                },
                // class of class-teacher
                {
                    ClassId: req.token.ClassTeacherOfClassId,
                },
            ],
        });
    }

    let responseData = await db.Class.findAll({
        where: matchCond,
        order: [['Name', 'ASC']],
    });

    // get section data
    let classSections = await db.ClassSectionMapping.findAll({
        where: { ClassId: { $in: responseData.map((e) => e.Id) } },
        attributes: {
            include: [[Sequelize.literal('Section.Name'), 'Name']],
        },
        include: [
            {
                model: db.Section,
                attributes: [],
            },
        ],
        order: [[{ model: db.Section }, 'Name', 'ASC']],
    });
    // get subject data
    let classSubjects = await db.ClassSubjectMapping.findAll({
        where: subMatchCond,
        attributes: {
            include: [[Sequelize.literal('Subject.Name'), 'Name']],
        },
        include: [
            {
                model: db.Subject,
                attributes: [],
            },
        ],
        order: [[{ model: db.Subject }, 'Name', 'ASC']],
    });

    // set class and subject data in faculties
    responseData.forEach((data) => {
        data.dataValues.SectionData = classSections.filter((e) => e.ClassId == data.Id);
        data.dataValues.SectionIds = data.dataValues.SectionData.map((e) => e.SectionId);
        // data.dataValues.SubjectData = classSubjects.filter(e => e.ClassId == data.Id)
        let subjectData = classSubjects.filter((e) => e.ClassId == data.Id);
        data.dataValues.SubjectData = _.uniqBy(subjectData, 'SubjectId');
        data.dataValues.CompulsorySubjectIds = data.dataValues.SubjectData.filter(
            (s) => s.SubjectType == enums.SubjectType.Compulsory.value
        ).map((e) => e.SubjectId);
        data.dataValues.OptionalSubjectIds = data.dataValues.SubjectData.filter(
            (s) => s.SubjectType == enums.SubjectType.Optional.value
        ).map((e) => e.SubjectId);
        data.dataValues.AdditionalSubjectIds = data.dataValues.SubjectData.filter(
            (s) => s.SubjectType == enums.SubjectType.Additional.value
        ).map((e) => e.SubjectId);
        data.dataValues.PracticalSubjectIds = data.dataValues.SubjectData.filter(
            (s) => s.SubjectType == enums.SubjectType.Practical.value
        ).map((e) => e.SubjectId);
    });
    return responseData;
};

// get all Class for dropdown
exports.GetAllClassName = async function (req, res) {
    try {
        let responseData = await exports.GetAllClassNameCode(req);
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Class for dropdown
exports.getAllClassNameList = async function (req, res) {
    try {
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        };

        let subMatchCond = [];

        let responseData = await db.Class.findAll({
            where: matchCond,
            order: [['Name', 'ASC']],
        });

        // get section data
        let classSections = await db.ClassSectionMapping.findAll({
            where: { ClassId: { $in: responseData.map((e) => e.Id) } },
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            order: [[{ model: db.Section }, 'Name', 'ASC']],
        });
        // get subject data
        let classSubjects = await db.ClassSubjectMapping.findAll({
            where: subMatchCond,
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            order: [[{ model: db.Subject }, 'Name', 'ASC']],
        });

        // set class and subject data in faculties
        responseData.forEach((data) => {
            data.dataValues.SectionData = classSections.filter((e) => e.ClassId == data.Id);
            data.dataValues.SectionIds = data.dataValues.SectionData.map((e) => e.SectionId);
            data.dataValues.SubjectData = classSubjects.filter((e) => e.ClassId == data.Id);
            // data.dataValues.SubjectIds = data.dataValues.SubjectData.map(e => e.SubjectId)
            data.dataValues.CompulsorySubjectIds = data.dataValues.SubjectData.filter(
                (s) => s.SubjectType == enums.SubjectType.Compulsory.value
            ).map((e) => e.SubjectId);
            data.dataValues.OptionalSubjectIds = data.dataValues.SubjectData.filter(
                (s) => s.SubjectType == enums.SubjectType.Optional.value
            ).map((e) => e.SubjectId);
            data.dataValues.AdditionalSubjectIds = data.dataValues.SubjectData.filter(
                (s) => s.SubjectType == enums.SubjectType.Additional.value
            ).map((e) => e.SubjectId);
            data.dataValues.PracticalSubjectIds = data.dataValues.SubjectData.filter(
                (s) => s.SubjectType == enums.SubjectType.Practical.value
            ).map((e) => e.SubjectId);
        });

        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Class by Id for edit
exports.GetClassById = async function (req, res) {
    try {
        let responseData = await db.Class.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        // get class data
        responseData.dataValues.SectionData = await db.ClassSectionMapping.findAll({
            where: {
                ClassId: Number(req.params.id),
            },
            attributes: {
                include: [[Sequelize.literal('SectionIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Section,
                    as: 'SectionIdData',
                    attributes: [],
                },
            ],
        });
        responseData.dataValues.SectionIds = responseData.dataValues.SectionData.map((e) => e.Id);
        // get subject data
        responseData.dataValues.SubjectData = await db.ClassSubjectMapping.findAll({
            where: {
                ClassId: Number(req.params.id),
            },
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
        });
        // responseData.dataValues.SubjectIds = responseData.dataValues.SubjectData.map(e => e.Id)
        responseData.dataValues.CompulsorySubjectIds = responseData.dataValues.SubjectData.filter(
            (s) => s.SubjectType == enums.SubjectType.Compulsory.value
        ).map((e) => e.SubjectId);
        responseData.dataValues.OptionalSubjectIds = responseData.dataValues.SubjectData.filter(
            (s) => s.SubjectType == enums.SubjectType.Optional.value
        ).map((e) => e.SubjectId);
        responseData.dataValues.AdditionalSubjectIds = responseData.dataValues.SubjectData.filter(
            (s) => s.SubjectType == enums.SubjectType.Additional.value
        ).map((e) => e.SubjectId);
        responseData.dataValues.PracticalSubjectIds = responseData.dataValues.SubjectData.filter(
            (s) => s.SubjectType == enums.SubjectType.Practical.value
        ).map((e) => e.SubjectId);

        auditLog.addAuditLogs(
            AuditModules.Class,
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

// class bulk import
exports.BulkImportClass = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        }
        // set import data
        let dataToImport = [];
        let currentDate = await common.getDate();
        req.body.DataToImport.forEach((data) => {
            dataToImport.push({
                Name: data.Name,
                Code: data.Code,
                IsMultiSection: data.IsMultiSection ?? false,
                IsDayWiseAttendance: data.IsDayWiseAttendance ?? false,
                BranchId: Number(req.token.BranchId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        // create bulk admin entries
        let classCreated = await db.Class.bulkCreate(dataToImport, {
            returning: true,
            transaction: transaction,
        });

        // update mapping entries
        await createMappingEntries(req, classCreated, transaction);

        // update setup assistant data
        if (req.body.IsUpdateSetupAssistant)
            await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Classes', transaction);

        auditLog.addAuditLogs(
            AuditModules.Class,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        await transaction.commit();
        res.json({
            status: HttpStatusCode.OK,
            data: constants.CLASS_BULK_IMPORTED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let sections = req.body.DataToImport.map((ele) => ele.Sections.split(','));
        sections = [].concat.apply([], sections);
        sections = [...new Set(sections.map((ele) => ele.trim()))];

        // let subjects = req.body.DataToImport.map(ele => ele.Subjects.split(','))
        // subjects = [].concat.apply([], subjects);
        // subjects = [...new Set(subjects.map(ele => ele.trim()))]
        let subjects = [];
        req.body.DataToImport.forEach((element) => {
            if (element.CompulsorySubjectNames?.length > 0) subjects = [...subjects, ...element.CompulsorySubjectNames];
            if (element.OptionalSubjectNames?.length > 0) subjects = [...subjects, ...element.OptionalSubjectNames];
            if (element.AdditionalSubjectNames?.length > 0) subjects = [...subjects, ...element.AdditionalSubjectNames];
            if (element.PracticalSubjectNames?.length > 0) subjects = [...subjects, ...element.PracticalSubjectNames];
        });

        let classesNames = req.body.DataToImport.map((ele) => ele.Name.toString());
        let classes = [...new Set(classesNames)];

        if (classesNames.length != classes.length)
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.CLASS_NAME_DUPLICATE,
            });

        let dbSections = await db.Section.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: sections,
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbSections = dbSections.map((ele) => new Object({ Name: ele.Name.trim().toLowerCase(), Id: ele.Id }));
        let dbSubjects = await db.Subject.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: subjects,
                },
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
        });

        let dbClasses = await db.Class.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: classes,
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbClasses = dbClasses.map((ele) => ele.Name.toLowerCase());

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            data.Name = data.Name.toString();
            let errObj = {};
            data.SectionIds = [];
            data.SubjectIds = [];
            errObj.srNo = data.SrNo;
            errObj.error = [];
            if (dbClasses.includes(data.Name.toLowerCase())) errObj.error.push(constants.ERR_CLASS_EXIST.replace('NAME', data.Name));
            // validate sections
            if (data.Sections != '')
                data.Sections.split(',')
                    .map((ele) => ele.trim().toLowerCase())
                    .forEach((sec) => {
                        if (!dbSections.map((ele) => ele.Name).includes(sec)) {
                            errObj.error.push(constants.ERR_INVALID_SECTION.replace('NAME', sec));
                        } else {
                            data.SectionIds.push(dbSections.find((ele) => ele.Name.toLowerCase() == sec).Id);
                        }
                    });
            // // validate subjects
            // if (data.Subjects != '')
            //     data.Subjects.split(',').map(ele => ele.trim().toLowerCase()).forEach((sub) => {
            //         if (!dbSubjects.map(ele => ele.Name).includes(sub)) {
            //             errObj.error.push(constants.ERR_INVALID_SUBJECT.replace("NAME", sub))
            //         } else {
            //             data.SubjectIds.push(dbSubjects.find(ele => ele.Name.toLowerCase() == sub).Id)
            //         }
            //     })

            let EducationalSubjectIds = dbSubjects
                .filter((i) => i.SubjectPreference === enums.NewSubjectPreference.Educational.value)
                .map((i) => i.Id);

            data.CompulsorySubjectIds = [];
            data.OptionalSubjectIds = [];
            data.AdditionalSubjectIds = [];
            data.PracticalSubjectIds = [];

            if (data.CompulsorySubjectNames && data?.CompulsorySubjectNames?.length > 0) {
                data?.CompulsorySubjectNames?.forEach((sub) => {
                    let dbSubObj = dbSubjects.find((dbs) => {
                        return dbs.Name.toLowerCase() == sub.toLowerCase();
                    });
                    if (dbSubObj == undefined) errObj.error.push(constants.ERR_INVALID_SUBJECT.replace('NAME', sub));
                    else if (!EducationalSubjectIds.includes(dbSubObj.Id))
                            errObj.error.push(constants.ERR_SUBJECT_NOT_EDUCATION.replace('SUBJECT', sub));
                    else data.CompulsorySubjectIds.push(dbSubObj.Id);
                });
            }
            if (data.OptionalSubjectNames && data.OptionalSubjectNames.length > 0) {
                data.OptionalSubjectNames.forEach((sub) => {
                    let dbSubObj = dbSubjects.find((dbs) => {
                        return dbs.Name.toLowerCase() == sub.toLowerCase();
                    });
                    if (dbSubObj == undefined) errObj.error.push(constants.ERR_INVALID_SUBJECT.replace('NAME', sub));
                    // else if (!EducationalSubjectIds.includes(dbSubObj.Id))
                    //     errObj.error.push(constants.ERR_SUBJECT_NOT_EDUCATION.replace('SUBJECT', sub));
                    else data.OptionalSubjectIds.push(dbSubObj.Id);
                });
            }
            if (data.AdditionalSubjectNames && data.AdditionalSubjectNames.length > 0) {
                data.AdditionalSubjectNames.forEach((sub) => {
                    let dbSubObj = dbSubjects.find((dbs) => {
                        return dbs.Name.toLowerCase() == sub.toLowerCase();
                    });
                    if (dbSubObj == undefined) errObj.error.push(constants.ERR_INVALID_SUBJECT.replace('NAME', sub));
                    // else if (!EducationalSubjectIds.includes(dbSubObj.Id))
                    //     errObj.error.push(constants.ERR_SUBJECT_NOT_EDUCATION.replace('SUBJECT', sub));
                    else data.AdditionalSubjectIds.push(dbSubObj.Id);
                });
            }

            if (data.PracticalSubjectNames && data.PracticalSubjectNames.length > 0) {
                data.PracticalSubjectNames.forEach((sub) => {
                    let dbSubObj = dbSubjects.find((dbs) => {
                        return dbs.Name.toLowerCase() == sub.toLowerCase();
                    });
                    if (dbSubObj == undefined) errObj.error.push(constants.ERR_INVALID_SUBJECT.replace('NAME', sub));
                    else if (
                        !data.CompulsorySubjectIds.includes(dbSubObj.Id) &&
                        !data.OptionalSubjectIds.includes(dbSubObj.Id) &&
                        !data.AdditionalSubjectIds.includes(dbSubObj.Id)
                    )
                        errObj.error.push(constants.ERR_SUBJECT_NOT_IN_CAO.replace('SUBJECT', sub));
                    else data.PracticalSubjectIds.push(dbSubObj.Id);
                });
            }

            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
async function createMappingEntries(req, classCreated, transaction) {
    try {
        let defaultSection = await db.Section.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDefault: true,
                IsDeleted: false,
            },
            raw: true,
        });
        let classSectionMappingDataToImport = [];
        req.body.DataToImport.forEach((data, index) => {
            if (data.SectionIds.length == 0) {
                data.SectionIds = [defaultSection.Id];
            }
            data.SectionIds.forEach((ele) => {
                classSectionMappingDataToImport.push({
                    SectionId: ele,
                    ClassId: classCreated[index].dataValues.Id,
                });
            });
        });
        await db.ClassSectionMapping.bulkCreate(classSectionMappingDataToImport, { transaction });

        let classSubjectMappingDataToImport = [];
        req.body.DataToImport.forEach((data, index) => {
            if (data.CompulsorySubjectIds.length > 0) {
                data.CompulsorySubjectIds.forEach((cs) => {
                    classSubjectMappingDataToImport.push({
                        SubjectId: cs,
                        SubjectType: enums.SubjectType.Compulsory.value,
                        ClassId: classCreated[index].dataValues.Id,
                    });
                });
            }
            if (data.OptionalSubjectIds.length > 0) {
                data.OptionalSubjectIds.forEach((cs) => {
                    classSubjectMappingDataToImport.push({
                        SubjectId: cs,
                        SubjectType: enums.SubjectType.Optional.value,
                        ClassId: classCreated[index].dataValues.Id,
                    });
                });
            }
            if (data.AdditionalSubjectIds.length > 0) {
                data.AdditionalSubjectIds.forEach((cs) => {
                    classSubjectMappingDataToImport.push({
                        SubjectId: cs,
                        SubjectType: enums.SubjectType.Additional.value,
                        ClassId: classCreated[index].dataValues.Id,
                    });
                });
            }
            if (data.PracticalSubjectIds.length > 0) {
                data.PracticalSubjectIds.forEach((cs) => {
                    classSubjectMappingDataToImport.push({
                        SubjectId: cs,
                        SubjectType: enums.SubjectType.Practical.value,
                        ClassId: classCreated[index].dataValues.Id,
                    });
                });
            }
            // data.SubjectIds.forEach(ele => {
            //     classSubjectMappingDataToImport.push({
            //         SubjectId: ele,
            //         ClassId: classCreated[index].dataValues.Id,
            //     })
            // })
        });
        await db.ClassSubjectMapping.bulkCreate(classSubjectMappingDataToImport, { transaction });

        return true;
    } catch (error) {
        common.throwException(error);
    }
}
