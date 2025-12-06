const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const { Op } = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');

const assignmentModel = {
    Name: 'required',
};

// create, update and delete - AssignmentType
exports.ManageAssignmentType = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        // validate request data
        let { isValidate, validationError } = await validator(req.body, assignmentModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_AssignmentType);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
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
            }

            await db.AssignmentType.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.ASSIGNMENT_TYPE_DELETED : constants.ASSIGNMENT_TYPE_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.AssignmentType.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.ASSIGNMENT_TYPE_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.AssignmentType,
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
// bulk delete - AssignmentType
exports.BulkDeleteAssignmentType = async function (req, res) {
    try {
        // validate data before delete
        let errResponseData = await isAllowToDelete(req.body.DataToDelete, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // let tokenData = await common.getTokenData(req);
        // delete assignmentType
        await db.AssignmentType.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.AssignmentType,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            req.body.DataToDelete.map((e) => e.Name).join(',')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.ASSIGNMENT_TYPE_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbAssignmentConflict = await db.Assignment.findAll({
            where: {
                CategoryId: { $in: dataToDelete.map((e) => e.Id) },
                IsDeleted: false,
            },
            attributes: {
                include: [[Sequelize.literal('CategoryIdData.Name'), 'AssignmentType']],
            },
            include: [
                {
                    model: db.AssignmentType,
                    as: 'CategoryIdData',
                    attributes: ['Id'],
                },
            ],
        });
        if (dbAssignmentConflict.length > 0)
            dbAssignmentConflict.forEach((ass) => {
                errResponseData.push(constants.ERR_ASSIGNMENT_ASSOCIATE_ASSIGNMENT_TYPE.replace('NAME', ass.Title));
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all assignmentTypes for listing and dropdown
exports.GetAllAssignmentType = async function (req, res) {
    try {
        let responseData = await db.AssignmentType.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });

        // let tokenData = await common.getTokenData(req);
        auditLog.addAuditLogs(
            AuditModules.AssignmentType,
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

exports.GetAssignmentTypeById = async function (req, res) {
    try {
        let responseData = await db.AssignmentType.findOne({
            where: {
                Id: parseInt(req.params.id),
            },
        });

        // let tokenData = await common.getTokenData(req);
        auditLog.addAuditLogs(
            AuditModules.AssignmentType,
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

exports.GetAllAssignmentTypeWithCount = async function (req, res) {
    try {
        const assignmentFilter = {
            IsDeleted: false,
            BranchId: req.token.BranchId,
            AcademicYearId: req.token.AcademicYearId,
        };

        // Apply role-specific filters:
        if (req.token.UserRoleId === enums.UserRole.Student.value) {
            // fetch student mapping for class/location/subject filters
            const studentMap = await db.StudentAcademicYearMapping.findOne({
                where: {
                    StudentId: req.token.StudentId,
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            assignmentFilter.ClassId = studentMap.ClassId;
            assignmentFilter.LocationId = studentMap.LocationId;

            const subjectMappings = await db.StudentAcademicYearSubjectMapping.findAll({
                where: { StudentAcademicYearMappingId: studentMap.Id },
            });

            assignmentFilter.SubjectId = {
                [Op.in]: subjectMappings.map((e) => e.SubjectId),
            };

            const sectionMappings = await db.StudentAcademicYearSectionMapping.findAll({
                where: { StudentAcademicYearMappingId: studentMap.Id },
            });

            const sectionIds = sectionMappings.map((e) => e.SectionId);

            // Get assignments for student's section that match class
            const assignmentSectionMappingData = await db.AssignmentSectionMapping.findAll({
                where: {
                    SectionId: { [Op.in]: sectionIds },
                },
                include: [
                    {
                        model: db.Assignment,
                        attributes: [],
                        where: {
                            ClassId: studentMap.ClassId,
                        },
                    },
                ],
            });

            const assignmentIdsFromSection = assignmentSectionMappingData.map((e) => e.AssignmentId);

            // Get assignments assigned directly to this student
            const assignmentStudentMappingData = await db.AssignmentStudentMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: studentMap.Id,
                },
            });

            const assignmentIdsFromStudent = assignmentStudentMappingData.map((e) => e.AssignmentId);

            // Now apply the same logic as first block using `$or` and `$and`
            assignmentFilter[Op.and] = [
                {
                    [Op.or]: [{ Id: { [Op.in]: assignmentIdsFromStudent } }, { IsForSpecificStudent: false }],
                },
                {
                    Id: { [Op.in]: assignmentIdsFromSection },
                },
                {
                    Visibility: true
                }
            ];
        } else if (req.token.UserRoleId === enums.UserRole.Faculty.value) {
            const facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
            const facultySubjectIds = await common.getFacultySubjectIds(req.token.FacultyId);
            const facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);

            assignmentFilter[Op.and] = [
                {
                    [Op.or]: [
                        {
                            [Op.and]: [{ ClassId: { [Op.in]: facultyClassIds } }, { SubjectId: { [Op.in]: facultySubjectIds } }],
                        },
                        {
                            ClassId: req.token.ClassTeacherOfClassId,
                        },
                    ],
                },
                {
                    LocationId: { [Op.in]: facultyLocationIds },
                },
            ];
        } else if (req.token.UserRoleId === enums.UserRole.Admin.value) {
            const adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
            assignmentFilter.LocationId = { [Op.in]: adminLocationIds };
        }

        // Now fetch AssignmentTypes with count of assignments matching filters
        const responseData = await db.AssignmentType.findAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name', [Sequelize.fn('COUNT', Sequelize.col('Assignments.Id')), 'AssignmentCount']],
            include: [
                {
                    model: db.Assignment,
                    as: 'Assignments',
                    attributes: [],
                    where: assignmentFilter,
                    required: true,
                },
            ],
            group: ['AssignmentType.Id', 'AssignmentType.Name'],
        });

        auditLog.addAuditLogs(
            AuditModules.AssignmentType,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
