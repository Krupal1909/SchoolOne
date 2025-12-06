var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
const db = require('../../models');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const resultConfigModel = {
    Title: 'required',
    FinalExamTypeId: 'required',
    IsSecondaryConsidered: 'required',
    SecondaryExamTypeIds: [{ required_if: ['IsSecondaryConsidered', true] }],
    SecondaryExamPreference: [{ required_if: ['IsSecondaryConsidered', true] }],
};

//Manage Result Config
exports.ManageResultConfiguration = async function (req, res) {
    try {
        let resMes = '';
        // validate request data
        let { isValidate, validationError } = await validator(req.body, resultConfigModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_ResultConfiguration, ['Title']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Title: req.body.Title,
            FinalExamTypeId: req.body.FinalExamTypeId,
            IsSecondaryConsidered: req.body.IsSecondaryConsidered,
            SecondaryExamPreference: req.body.SecondaryExamPreference,
            ExamMonth: req.body.ExamMonth,
            ExamYear: req.body.ExamYear,
            SecondaryExamPercentage: req.body.SecondaryExamPercentage,
            GradeSetId: req.body.GradeSetId,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        // let notificationData = {
        //     Type: constants.NOTIFICATION_LOG,
        //     Module: constants.MODULE_RESULT_CONFIGURATION,
        // }

        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.RESULT_CONFIG_DELETED;
            else resMes = constants.RESULT_CONFIG_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.ResultConfiguration.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            await updateMappingEntries(req, res);
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            // notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
            // notificationData.EntityId = req.body.Id;
        } else {
            resMes = constants.RESULT_CONFIG_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = 0;

            let dbResultConfiguration = await db.ResultConfiguration.create(objToManage);
            req.body.ResultConfigurationId = dbResultConfiguration.Id;
            await updateMappingEntries(req, res);

            auditAction = enums.AuditAction.Created.key;
            // notificationAction = 'created';
            // notificationData.EntityId = dbResultConfiguration.Id;
        }
        auditLog.addAuditLogs(
            AuditModules.ResultConfig,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );

        // let userIds = await common.getPrincipalAndAdminUserIds(req)
        // Notification
        // notificationData.Title = req.body.Title + " result config has been " + notificationAction;
        // notificationData.Description = req.body.Title + " result config has been " + notificationAction;
        // common.createNotification(req, notificationData, null, null, null, userIds)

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
        // if edit ResultConfiguration
        if (req.body.Id) {
            // SECONDARY EXAM TYPES
            let secondaryExamTypeIdsToRemove = req.body.OldSecondaryExamTypeIds.filter((e) => !req.body.SecondaryExamTypeIds.includes(e));
            // destroy old mapping entries
            await db.ResultConfigurationSecondaryExamTypeMapping.destroy({
                where: {
                    ResultConfigurationId: req.body.Id,
                    SecondaryExamTypeId: { $in: secondaryExamTypeIdsToRemove },
                },
            });
            // set secondaryExamType ids to create entries
            req.body.SecondaryExamTypeIds = req.body.SecondaryExamTypeIds.filter((e) => !req.body.OldSecondaryExamTypeIds.includes(e));
        }

        // set mapping data
        req.body.SecondaryExamTypeIds = req.body.SecondaryExamTypeIds ?? [];
        let secondaryExamTypeMappingToCreate = req.body.SecondaryExamTypeIds.map(
            (e) =>
                new Object({
                    SecondaryExamTypeId: e,
                    ResultConfigurationId: req.body.Id ?? req.body.ResultConfigurationId,
                })
        );

        // create mapping entries
        if (secondaryExamTypeMappingToCreate.length > 0)
            await db.ResultConfigurationSecondaryExamTypeMapping.bulkCreate(secondaryExamTypeMappingToCreate);

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get All result configuration for drop-down
exports.GetAllResultConfigurationName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let responseData = await db.ResultConfiguration.findAll({
            where: {
                $and: [
                    { AcademicYearId: Number(req.token.AcademicYearId) },
                    { BranchId: Number(req.token.BranchId) },
                    { IsDeleted: false },
                ],
            },
            attributes: ['Id', 'Title'],
        });
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Result Configurations
exports.GetAllResultConfiguration = async function (req, res) {
    try {
        let responseData = await db.ResultConfiguration.findAndCountAll({
            where: {
                $and: [
                    { AcademicYearId: Number(req.token.AcademicYearId) },
                    { BranchId: Number(req.token.BranchId) },
                    { IsDeleted: false },
                ],
            },
        });

        // get all secondary exam types
        let dbSecondaryExamTypes = await db.ResultConfigurationSecondaryExamTypeMapping.findAll({
            where: {
                ResultConfigurationId: { $in: responseData.rows.map((e) => e.Id) },
            },
            include: [
                {
                    model: db.ExamType,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('ExamType.Name'), 'ExamTypeName']],
            },
        });

        // set mapping data
        responseData.rows.forEach((data) => {
            let secondaryExamTypes = dbSecondaryExamTypes.filter((e) => e.ResultConfigurationId == data.Id);

            data.dataValues.SecondaryExamTypeNames = secondaryExamTypes.map((e) => e.dataValues.ExamTypeName).join(',');
            data.dataValues.SecondaryExamTypeIds = secondaryExamTypes.map((e) => e.SecondaryExamTypeId);
            data.dataValues.OldSecondaryExamTypeIds = secondaryExamTypes.map((e) => e.SecondaryExamTypeId);
        });

        auditLog.addAuditLogs(
            AuditModules.ResultConfig,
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

// Get Result Configurations by Id
exports.GetResultConfigurationById = async function (req, res) {
    try {
        let responseData = await db.ResultConfiguration.findOne({
            where: { Id: req.params.id },
        });

        // get all secondary exam types
        let dbSecondaryExamTypes = await db.ResultConfigurationSecondaryExamTypeMapping.findAll({
            where: {
                ResultConfigurationId: responseData.Id,
            },
            include: [
                {
                    model: db.ExamType,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('ExamType.Name'), 'ExamTypeName']],
            },
        });
        responseData.dataValues.SecondaryExamTypeNames = dbSecondaryExamTypes.map((e) => e.dataValues.ExamName).join(',');
        responseData.dataValues.SecondaryExamTypeIds = dbSecondaryExamTypes.map((e) => e.SecondaryExamTypeId);
        responseData.dataValues.OldSecondaryExamTypeIds = dbSecondaryExamTypes.map((e) => e.SecondaryExamTypeId);

        auditLog.addAuditLogs(
            AuditModules.ResultConfig,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            null,
            false
        );
        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get Exams
// exports.GetExams = async function (req, res) {
//     try {
//         responseData = await db.Exam.findAll({
//             where: {
//                 BranchId: parseInt(req.params.branchId),
//                 IsDeleted: false,
//             },
//             attributes: {
//                 include: [
//                     [Sequelize.literal('ExamTypeIdData.Name'), 'ExamType'],
//                     [Sequelize.literal('ExamTypeIdData.Id'), 'ExamTypeId']
//                 ],
//             },
//             include: [{
//                 model: db.ExamType,
//                 as: 'ExamTypeIdData',
//                 attributes: ['Id']
//             }]
//         })
//         var responseData = groupBy(responseData, function (item) {
//             return [item.ExamType, item.ExamTypeId];
//         });
//         return res.json({
//             data: responseData,
//             status: HttpStatusCode.OK
//         });
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

// function groupBy(array, f) {
//     let groups = {};
//     let groupByKeyArray = []
//     array.forEach(function (o) {
//         var group = JSON.stringify(f(o));
//         groups[group] = groups[group] || [];
//         groups[group].push(o);
//     });
//     arrayGrouped = Object.keys(groups).map(function (group) {
//         return groups[group];
//     })
//     arrayGrouped.forEach(data => {
//         let obj = {}
//         obj.ExamTypeId = data[0].ExamTypeId
//         obj.ExamType = data[0]._previousDataValues.ExamType
//         obj.Exams = data
//         groupByKeyArray.push(obj)
//     })
//     return groupByKeyArray
// }
