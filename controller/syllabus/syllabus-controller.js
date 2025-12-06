const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const notifications = require('../../constants/notifications.js');

const syllabusModel = {
    ClassId: 'required',
    SubjectId: 'required',
    ChapterName: 'required',
};

// create, update and delete - Syllabus
exports.ManageSyllabus = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, syllabusModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            ClassId: req.body.ClassId,
            SubjectId: req.body.SubjectId,
            ChapterNumber: req.body.ChapterNumber,
            ChapterName: req.body.ChapterName,
            ChapterWeightage: req.body.ChapterWeightage,
            TotalHours: req.body.TotalHours,
            BranchId: Number(req.token.BranchId),
        });

        const dbSubject = await db.Subject.findOne({
            attributes: ['Id', 'Name'],
            where: {
                Id: req.body.SubjectId,
                IsDeleted: false,
                BranchId: req.token.BranchId,
            },
            raw: true,
        });

        if (!dbSubject) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });
        }

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Syllabus.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            await updateMappingEntries(req, res);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.SYLLABUS_DELETED : constants.SYLLABUS_UPDATED;
        }

        // it will create new record
        else {
            objToManage.Status = enums.SyllabusStatus.Pending.value;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbSyllabus = await db.Syllabus.create(objToManage);
            req.body.SyllabusId = dbSyllabus.Id;
            await updateMappingEntries(req, res);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.SYLLABUS_CREATED;

            // notification
            common.createNotification(
                req,
                {
                    Title: notifications.Syllabus.Title,
                    Module: notifications.Syllabus.Module,
                    Description: common.replaceString(notifications.Syllabus.Body, { '{{Subject}}': dbSubject.Name }),
                },
                notifications.Syllabus.Permissions,
                notifications.Syllabus.Value,
                notifications.Syllabus.UserRoles,
                [],
                [],
                [],
                [objToManage.ClassId],
                [],
                [objToManage.SubjectId]
            );
        }

        auditLog.addAuditLogs(
            AuditModules.Syllabus,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.ChapterName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function updateMappingEntries(req, res) {
    try {
        if (req.body.IsDeleted) {
            await db.SyllabusTopicMapping.destroy({
                where: {
                    SyllabusId: req.body.Id,
                },
            });
            return true;
        }

        // destroy mapping which deleted
        if (req.body.Id) {
            let oldTopics = req.body.Topics.filter((e) => e.Id);
            await db.SyllabusTopicMapping.destroy({
                where: {
                    SyllabusId: req.body.Id,
                    Id: { $notIn: oldTopics.map((e) => e.Id) },
                },
            });
        }

        let dataToInsert = [];
        await req.body.Topics.forEach(async (data) => {
            if (data.Id) await db.SyllabusTopicMapping.update({ Topic: data.Topic }, { where: { Id: data.Id } });
            else
                dataToInsert.push({
                    SyllabusId: req.body.Id ?? req.body.SyllabusId,
                    Status: data.Status ? data.Status : enums.SyllabusStatus.Pending.value,
                    Topic: data.Topic,
                });
        });
        await db.SyllabusTopicMapping.bulkCreate(dataToInsert);
        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// bulk delete - Syllabus
exports.BulkDeleteSyllabus = async function (req, res) {
    try {
        // delete mapping
        await db.SyllabusTopicMapping.destroy({
            where: {
                SyllabusId: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
        });

        // delete syllabus
        await db.Syllabus.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Syllabus,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.ChapterName).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.SYLLABUS_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Syllabus for listing and dropdown
exports.GetAllSyllabus = async function (req, res) {
    try {
        let whereCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        };
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            let dbFacultyClassMapping = await db.FacultyClassMapping.findAll({
                where: {
                    FacultyId: req.token.FacultyId,
                },
            });
            whereCond.ClassId = dbFacultyClassMapping.map((i) => i.ClassId);
        }

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
            whereCond.ClassId = req.token.ClassId;
        }

        let responseData = await db.Syllabus.findAndCountAll({
            where: whereCond,
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'Class'],
                    [Sequelize.literal('SubjectIdData.Name'), 'Subject'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: [],
                },
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
            ],
        });

        // get syllabus data
        let syllabusTopics = await db.SyllabusTopicMapping.findAll({
            where: {
                SyllabusId: { $in: responseData.rows.map((e) => e.Id) },
            },
        });

        // set syllabus and subject data in faculties
        await responseData.rows.forEach(async (data) => {
            data.dataValues.Topics = syllabusTopics.filter((e) => e.SyllabusId == data.Id);
            data.dataValues.Topics.forEach((tp) => {
                tp.dataValues.ChapterId = data.dataValues.Id;
            });
            data.dataValues.StatusWisePercentage = {};
            await enums.SyllabusStatus.enums.forEach(async (e) => {
                data.dataValues.StatusWisePercentage[e.key] =
                    (data.dataValues.Topics.filter((f) => f.Status == enums.SyllabusStatus[e.key].value).length /
                        data.dataValues.Topics.length) *
                    100;
            });
        });

        auditLog.addAuditLogs(
            AuditModules.Syllabus,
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

// get Syllabus by Id for edit
exports.GetSyllabusById = async function (req, res) {
    try {
        let responseData = await db.Syllabus.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('ClassIdData.Name'), 'Class'],
                    [Sequelize.literal('SubjectIdData.Name'), 'Subject'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: [],
                },
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
            ],
        });

        // get syllabus data
        responseData.dataValues.Topics = await db.SyllabusTopicMapping.findAll({
            where: {
                SyllabusId: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Syllabus,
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

// syllabus bulk import
exports.BulkImportSyllabus = async function (req, res) {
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
                ClassId: data.ClassId,
                SubjectId: data.SubjectId,
                ChapterNumber: data.ChapterNumber,
                ChapterName: data.ChapterName,
                ChapterWeightage: data.ChapterWeightage,
                TotalHours: data.TotalHours,
                Status: enums.SyllabusStatus.Pending.value,
                BranchId: Number(req.token.BranchId),
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        // create bulk admin entries
        let syllabusCreated = await db.Syllabus.bulkCreate(dataToImport, {
            returning: true,
        });

        // update mapping entries
        await createMappingEntries(req, syllabusCreated, res);

        auditLog.addAuditLogs(
            AuditModules.Syllabus,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        res.json({
            status: HttpStatusCode.OK,
            data: constants.SYLLABUS_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let dbClassData = await db.Class.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Class),
                },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'Name'],
        });
        let dbSubjectData = await db.Subject.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Subject),
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        let dbClassSubMappingData = await db.ClassSubjectMapping.findAll({
            where: {
                ClassId: {
                    $in: dbClassData.map((ele) => ele.Id),
                },
            },
            attributes: ['SubjectId', 'ClassId'],
        });

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            let dbClassObj = dbClassData.find((dbs) => {
                return dbs.Name.toLowerCase() == data.Class.toLowerCase();
            });
            if (!dbClassObj) errObj.error.push(constants.ERR_INVALID_CLASS.replace('NAME', data.Class));
            else data.ClassId = dbClassObj.Id;
            let dbSubObj = dbSubjectData.find((dbs) => {
                return dbs.Name.toLowerCase() == data.Subject.toLowerCase();
            });
            if (!dbSubObj) errObj.error.push(constants.ERR_INVALID_SUBJECT.replace('NAME', data.Subject));
            else if (!dbClassSubMappingData.map((ele) => ele.SubjectId).includes(dbSubObj.Id))
                errObj.error.push(constants.ERR_SUBJECT_NOT_ASSOCIATE_WITH_CLASS.replace('SUBJECT', data.Subject));
            else data.SubjectId = dbSubObj.Id;
            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
async function createMappingEntries(req, syllabusCreated, res) {
    try {
        let syllabusTopicMappingDataToImport = [];
        req.body.DataToImport.forEach((data, index) => {
            data.Topics.forEach((top) => {
                syllabusTopicMappingDataToImport.push({
                    Topic: top,
                    SyllabusId: syllabusCreated[index].dataValues.Id,
                });
            });
        });
        await db.SyllabusTopicMapping.bulkCreate(syllabusTopicMappingDataToImport);

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// update syllabus status
exports.UpdateSyllabusStatus = async function (req, res) {
    try {
        await db.Syllabus.update(
            { Status: req.body.Status },
            {
                where: {
                    Id: { $in: req.body.ChapterIds },
                },
            }
        );
        await db.SyllabusTopicMapping.update(
            { Status: req.body.Status },
            {
                where: {
                    Id: { $in: req.body.TopicIds },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Syllabus,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.SYLLABUS_STATUS_UPDATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
