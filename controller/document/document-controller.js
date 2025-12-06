var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');

const db = require('../../models');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const con = require('../../constant.js');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const userDocumentTypeModel = {
    Name: 'required',
};

const documentCategoryModel = {
    Name: 'required',
};

const userDocumentModel = {
    // UserId: 'required',
    // UserDocumentTypeId: 'required',
};

const myDocumentModel = {
    DocumentJson: 'required',
};

// manage User Document Type
exports.ManageUserDocumentType = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, userDocumentTypeModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Class);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // check if it is used
        let dbUserDocument;
        if (req.body.IsDeleted) {
            dbUserDocument = await common.getAssociatedData(
                constants.TABLE_UserDocuments,
                { UserDocumentTypeId: req.body.Id },
                Number(req.token.BranchId)
            );
            if (dbUserDocument.length > 0) {
                return res.json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: constants.USER_DOCUMENT_ASSOCIATED_WITH_TYPE,
                });
            }
        }

        // create object from request data
        let objToManage = new Object({
            Name: req.body.Name.trim(),
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.UserDocumentType.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        }
        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = 0;

            await db.UserDocumentType.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.DocumentType,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: req.body.Id ? constants.USER_DOC_TYPE_DELETED : constants.USER_DOC_TYPE_CREATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get all Doc types
exports.GetAllUserDocumentType = async function (req, res) {
    try {
        let responseData = await db.UserDocumentType.findAll({
            where: {
                $or: [
                    {
                        BranchId: Number(req.token.BranchId),
                    },
                    {
                        BranchId: null,
                        IsSystemDefault: true,
                    },
                ],
                IsDeleted: false,
            },
        });
        auditLog.addAuditLogs(
            AuditModules.DocumentType,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData,
            message: constants.USER_DOC_TYPE_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get all Doc types for dropdown
exports.GetAllUserDocumentTypeName = async function (req, res) {
    try {
        let responseData = await db.UserDocumentType.findAll({
            where: {
                $or: [
                    {
                        BranchId: Number(req.token.BranchId),
                    },
                    {
                        BranchId: null,
                        IsSystemDefault: true,
                    },
                ],
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        return res.json({
            data: responseData,
            message: constants.USER_DOC_TYPE_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//get Doc type by id
exports.GetUserDocumentTypeById = async function (req, res) {
    try {
        let responseData = await db.UserDocumentType.findOne({
            where: {
                Id: parseInt(req.params.id),
            },
        });
        auditLog.addAuditLogs(
            AuditModules.DocumentType,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
            false
        );
        return res.json({
            data: responseData,
            message: constants.USER_DOC_TYPE_NAME,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//user document manage
exports.ManageUserDocument = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        var resMes = '';
        let notificationAction = '';
        let notificationData = {
            Module: notifications.Document.Module,
        };
        let { isValidate, validationError } = await validator(req.body, userDocumentModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const isDuplicate = await common.checkDuplicateName(req, constants.TABLE_UserDocuments, ['Name']);
        if (isDuplicate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }
        let objToManage = new Object({
            UserId: req.body.UserId,
            Name: String(req.body.Name).trim(),
            UserDocumentTypeId: req.body.UserDocumentTypeId,
            DocumentJson: req.body.DocumentJson ? JSON.stringify(req.body.DocumentJson) : null,
            Remarks: String(req.body.Remarks).trim(),
            IsDeleted: req.body.IsDeleted,
            IsVisibleToUser: req.body.IsVisibleToUser,
            BranchId: Number(req.token.BranchId),
            DocumentCategoryId: req.body.DocumentCategoryId,
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
        });
        let auditAction = '',
            uploadedDocument;
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.USER_DOC_DELETED;
            else resMes = constants.USER_DOC_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            uploadedDocument = await db.UserDocument.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            // notification
            notificationData.EntityId = req.body.Id;
            notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
            notificationData.Title = notifications.Document.Title;
            notificationData.Description = common.replaceString(notifications.Document.Body, {
                '{{Title}}': objToManage.Name,
                '{{Action}}': notificationAction,
            });
        } else {
            resMes = constants.USER_DOC_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            uploadedDocument = await db.UserDocument.create(objToManage, { transaction });
            req.body.UserDocumentId = uploadedDocument.Id;
            auditAction = enums.AuditAction.Created.key;
            // notification
            notificationData.EntityId = uploadedDocument.Id;
            notificationAction = 'added';
            notificationData.Title = notifications.Document.Title;
            notificationData.Description = common.replaceString(notifications.Document.Body, {
                '{{Title}}': objToManage.Name,
                '{{Action}}': notificationAction,
            });
        }
        await updateMappingEntries(req, transaction);

        common.createNotification(
            req,
            notificationData,
            [],
            notifications.Document.Value, // Entity Name
            notifications.Document.UserRoles,
            [],
            [req.body.BoardId],
            [req.body.LocationId],
            [req.body.ClassId],
            [],
            []
        );
        auditLog.addAuditLogs(
            AuditModules.Document,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
            data: uploadedDocument,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function updateMappingEntries(req, transaction) {
    if (req.body.Id) {
        await db.UserDocumentClassMapping.destroy({
            where: {
                UserDocumentId: req.body.Id,
            },
            transaction: transaction,
        });

        if (req.body.IsDeleted) {
            return true;
        }
    }

    let dataToInsert = [];
    req.body.ClassIds.forEach((i) => {
        dataToInsert.push({
            UserDocumentId: req.body.Id ?? req.body.UserDocumentId,
            ClassId: i,
        });
    });

    // creating all new records.
    await db.UserDocumentClassMapping.bulkCreate(dataToInsert, {
        transaction: transaction,
    });
    return true;
}

//Get all user documents
exports.GetAllUserDocument = async function (req, res) {
    try {
        let customFilters = {};
        let classCustomFilters = [];
        if (req?.body?.customFilters?.LocationId) {
            customFilters.LocationId = req.body.customFilters.LocationId;
        }
        if (req?.body?.customFilters?.BoardId) {
            customFilters.BoardId = req.body.customFilters.BoardId;
        }
        if (req?.body?.customFilters?.Name) {
            customFilters.Name = req.body.customFilters.Name;
        }

        if (req?.body?.customFilters?.ClassIds?.length) {
            classCustomFilters.ClassId = { $in: req.body.customFilters.ClassIds };
        }

        var responseData = await db.UserDocument.findAndCountAll({
            where: {
                [Sequelize.Op.and]: [{ BranchId: parseInt(req.token.BranchId) }, { IsDeleted: false }],
                ...customFilters,
            },
            include: [
                {
                    model: db.UserDocumentType,
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                },
                {
                    model: db.DocumentCategory,
                    as: 'DocumentCategory',
                    attributes: [],
                    where: {
                        Name: { $ne: 'My Document' },
                    },
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.UserDocumentClassMapping,
                    where: {
                        ...classCustomFilters,
                    },
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('UserDocumentType.Name'), 'UserDocumentTypeName'],
                    [Sequelize.literal('UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'LastName'],
                    [Sequelize.literal('DocumentCategory.Name'), 'DocumentCategoryName'],
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('CreatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('CreatedByData.LastName')
                        ),
                        'CreatedByName',
                    ],
                ],
            },
            order: [['CreatedOn', 'DESC']],
        });

        var dbUserDocumentClassMapping = await db.UserDocumentClassMapping.findAll({
            where: {
                UserDocumentId: { $in: responseData.rows.map((i) => i.Id) },
            },
            attributes: { include: [[Sequelize.col('Class.Id'), 'ClassId']] },
            include: [
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
            raw: true,
        });

        responseData = JSON.parse(JSON.stringify(responseData));

        responseData.rows.forEach((data) => {
            data.ClassIds = [];
            data.DocumentJson = data.DocumentJson ? JSON.parse(data.DocumentJson) : null;
            data.UserDocumentClass = dbUserDocumentClassMapping.filter((i) => i.UserDocumentId == data.Id);
            data.UserDocumentClass.forEach((i) => {
                data.ClassIds.push(i.ClassId);
            });
        });

        auditLog.addAuditLogs(
            AuditModules.Document,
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

//Get all user documents
exports.GetUserDocumentById = async function (req, res) {
    try {
        var responseData = await db.UserDocument.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });
        responseData.DocumentJson = responseData.DocumentJson ? JSON.parse(responseData.DocumentJson) : null;
        auditLog.addAuditLogs(
            AuditModules.Document,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get User Document by Document Category Id
exports.GetUserDocumentByCategoryId = async function (req, res) {
    try {
        let responseData = await db.UserDocument.findAndCountAll({
            where: {
                DocumentCategoryId: Number(req.params.DocumentCategoryId),
                IsDeleted: false,
            },
        });

        responseData.rows.forEach((data) => {
            data.DocumentJson = data.DocumentJson ? JSON.parse(data.DocumentJson) : null;
        });
        // responseData.DocumentJson = responseData.DocumentJson ? JSON.parse(responseData.DocumentJson) : null;
        auditLog.addAuditLogs(
            AuditModules.Document,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData?.dataValues,
            responseData?.dataValues?.Name,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all  documents bu user Id
exports.GetAllDocumentByUser = async function (req, res) {
    try {
        var responseData = await db.UserDocument.findAndCountAll({
            where: {
                UserId: Number(req.params.userId),
                IsDeleted: false,
            },
        });
        responseData.rows.forEach((data) => {
            data.dataValues.DocumentJson = data.dataValues.DocumentJson ? JSON.parse(data.dataValues.DocumentJson) : null;
        });
        auditLog.addAuditLogs(
            AuditModules.Document,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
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

// Manage Document Category
exports.ManageDocumentCategory = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, documentCategoryModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Description: req.body.Description,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.DocumentCategory.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                },
            });

            resMes = objToManage.IsDeleted ? con.DOCUMENT_CATEGORY_DELETED : con.DOCUMENT_CATEGORY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.DOCUMENT_CATEGORY_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.DocumentCategory.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.DocumentCategory,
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

//Get all Idea Category
exports.GetAllDocumentCategory = async function (req, res) {
    try {
        let responseData = await db.DocumentCategory.findAndCountAll({
            where: {
                // AcademicYearId: Number(req.token.AcademicYearId),
                // BranchId: Number(req.token.BranchId),
                $or: [
                    {
                        BranchId: Number(req.token.BranchId),
                    },
                    {
                        BranchId: null,
                        IsSystemDefault: true,
                    },
                ],
                IsDeleted: false,
            },
            attributes: ['Id', 'Name', 'Description', 'IsSystemDefault'],
            order: [['Id', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.DocumentCategory,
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

//Get all Document Category with document count for mobile app
exports.GetAllDocumentCategoryWithCount = async function (req, res) {
    try {
        let myDocs = await db.DocumentCategory.findOne({
            where: {
                $or: [
                    {
                        BranchId: Number(req.token.BranchId),
                    },
                    {
                        BranchId: null,
                        IsSystemDefault: true,
                    },
                ],
                IsDeleted: false,
                IsHidden: true,
            },
            attributes: ['Id', 'Name', 'Description', [db.sequelize.fn('COUNT', db.sequelize.col('UserDocuments.Id')), 'documentCount']],
            include: [
                {
                    model: db.UserDocument,
                    as: 'UserDocuments',
                    attributes: [],
                    where: {
                        IsDeleted: false,
                        UserId: req.token.UserId,
                    },
                    duplicating: false,
                    required: false,
                },
            ],
            group: ['DocumentCategory.Id', 'DocumentCategory.Name', 'DocumentCategory.Description'],
            logging: true,
            raw: true,
        });

        if (!myDocs) myDocs = { Id: 0, Name: 'My Document', Description: 'My Document', documentCount: 0 };

        var whereCondition = {};
        var classCond = {};

        if (req.token.UserRoleId === enums.UserRole.Student.value) {
            req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
            const dbStudent = await db.Student.findOne({
                attributes: ['Id', 'BoardId'],
                where: {
                    Id: req.token.StudentId,
                },
                raw: true,
            });
            whereCondition.LocationId = req.token.LocationId;
            whereCondition.BoardId = dbStudent.BoardId;
            classCond.ClassId = req.token.ClassId;
        }

        let responseData = await db.DocumentCategory.findAndCountAll({
            where: {
                // AcademicYearId: Number(req.token.AcademicYearId),
                // BranchId: Number(req.token.BranchId),
                $or: [
                    {
                        BranchId: Number(req.token.BranchId),
                    },
                    {
                        BranchId: null,
                        IsSystemDefault: true,
                    },
                ],
                IsDeleted: false,
                IsHidden: false,
            },
            attributes: ['Id', 'Name', 'Description', [db.sequelize.fn('COUNT', db.sequelize.col('UserDocuments.id')), 'documentCount']],
            include: [
                {
                    model: db.UserDocument,
                    as: 'UserDocuments',
                    attributes: [],
                    where: {
                        IsDeleted: false,
                        ...whereCondition,
                    },
                    include: [
                        {
                            model: db.UserDocumentClassMapping,
                            as: 'UserDocumentClassMappings',
                            where: {
                                ...classCond,
                            },
                            attributes: [],
                        },
                    ],
                    duplicating: false,
                },
            ],
            group: ['DocumentCategory.Id', 'DocumentCategory.Name', 'DocumentCategory.Description'],
            having: db.sequelize.where(db.sequelize.fn('COUNT', db.sequelize.col('UserDocuments.id')), '>', 0),
            order: [['Id', 'DESC']],
            raw: true,
        });

        // Combine myDocs into the response data if it exists
        let result = responseData.rows.length ? responseData.rows : [];
        if (myDocs && myDocs.Id !== null) {
            result.unshift(myDocs);
        }

        // Set the total count including myDocs if it exists
        let total = result.length;

        auditLog.addAuditLogs(
            AuditModules.DocumentCategory,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: result,
            total: total,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all DocumentCategory
exports.GetAllDocumentCategoryName = async function (req, res) {
    try {
        let responseData = await db.DocumentCategory.findAll({
            where: {
                // AcademicYearId: Number(req.token.AcademicYearId),
                // BranchId: Number(req.token.BranchId),
                $or: [
                    {
                        BranchId: Number(req.token.BranchId),
                    },
                    {
                        BranchId: null,
                        IsSystemDefault: true,
                    },
                ],
                IsDeleted: false,
                IsHidden: false,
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

//Get DocumentCategory By Id
exports.GetDocumentCategoryById = async function (req, res) {
    try {
        const responseData = await db.DocumentCategory.findOne({
            where: {
                Id: Number(req.params.id),
                // BranchId: Number(req.token.BranchId),
                // AcademicYearId: Number(req.token.AcademicYearId),
                $or: [
                    {
                        BranchId: Number(req.token.BranchId),
                    },
                    {
                        BranchId: null,
                        IsSystemDefault: true,
                    },
                ],
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.DocumentCategory,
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

//Get DocumentCategory List By Id
exports.GetDocumentByCategoryList = async function (req, res) {
    try {
        const dbDocumentCategoryId = await getDocument(req.query, 1);
        if (!dbDocumentCategoryId) {
            return res.status(HttpStatusCode.OK).json({
                data: {
                    rows: [],
                    total: 0,
                },
                status: HttpStatusCode.OK,
            });
        }

        var whereCondition = {};
        var MyDocument = false;
        if (req.query.DocumentCategory == 'My Document') {
            MyDocument = true;
        }

        var classCond = {};
        if (req.token.UserRoleId === enums.UserRole.Student.value) {
            req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
            const dbStudent = await db.Student.findOne({
                attributes: ['Id', 'BoardId'],
                where: {
                    Id: req.token.StudentId,
                },
                raw: true,
            });
            if (!MyDocument) {
                whereCondition.LocationId = req.token.LocationId;
                whereCondition.BoardId = dbStudent.BoardId;
                classCond.ClassId = req.token.ClassId;
            }
        }

        var responseData;

        if (MyDocument) {
            responseData = await db.UserDocument.findAll({
                attributes: ['Id', 'UserId', 'UserDocumentTypeId', 'DocumentCategoryId', 'DocumentJson', 'Remarks', 'CreatedOn', 'Name'],
                where: {
                    IsDeleted: false,
                    UserId: req.token.UserId,
                    ...whereCondition,
                },
                include: [
                    {
                        model: db.DocumentCategory,
                        as: 'DocumentCategory',
                        attributes: ['Id', 'Name'],
                        where: {
                            Id: dbDocumentCategoryId,
                            BranchId: null,
                            IsSystemDefault: true,
                            IsDeleted: false,
                        },
                    },
                    {
                        model: db.UserDocumentType,
                        as: 'UserDocumentType',
                        attributes: ['Id', 'Name'],
                    },
                ],
                raw: true,
                nest: true,
            });
        } else {
            responseData = await db.UserDocument.findAll({
                attributes: ['Id', 'UserId', 'UserDocumentTypeId', 'DocumentCategoryId', 'DocumentJson', 'Remarks', 'CreatedOn', 'Name'],
                where: {
                    IsDeleted: false,
                    UserId: null,
                    ...whereCondition,
                },
                include: [
                    {
                        model: db.UserDocumentClassMapping,
                        as: 'UserDocumentClassMappings',
                        attributes: [],
                        where: {
                            ...classCond,
                        },
                    },
                    {
                        model: db.DocumentCategory,
                        as: 'DocumentCategory',
                        attributes: ['Id', 'Name'],
                        where: {
                            Id: dbDocumentCategoryId,
                            IsDeleted: false,
                            $or: [
                                {
                                    BranchId: Number(req.token.BranchId),
                                },
                                {
                                    BranchId: null,
                                    IsSystemDefault: true,
                                },
                            ],
                        },
                    },
                ],
                raw: true,
                nest: true,
            });
            // responseData = await db.DocumentCategory.findAll({
            //     where: {
            //         Id: dbDocumentCategoryId,
            //         BranchId: Number(req.token.BranchId),
            //         IsDeleted: false,
            //     },
            //     attributes: ['Id', 'Name'],
            //     include: [
            //         {
            //             model: db.UserDocument,
            //             as: 'UserDocuments',
            //             where: {
            //                 ...whereCondition,
            //                 IsDeleted: false,
            //             },
            //             include: [
            //                 {
            //                     model: db.UserDocumentClassMapping,
            //                     as: 'UserDocumentClassMappings',
            //                     where: {
            //                         ...classCond,
            //                     },
            //                     attributes: [],
            //                 },
            //             ],
            //         },
            //     ],
            //     raw: true,
            //     nest: true,
            // });
        }

        responseData.forEach((i) => {
            if (i.DocumentJson) i.DocumentJson = JSON.parse(i.DocumentJson);
        });

        auditLog.addAuditLogs(
            AuditModules.DocumentCategory,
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

//my document manage for mobile
exports.ManageMyDocument = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, myDocumentModel);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        var DocumentCategoryId, UserDocumentTypeId;
        if (req?.body?.DocumentCategory) {
            DocumentCategoryId = await getDocument(req?.body, 1);
        }

        if (req?.body?.DocumentType) {
            UserDocumentTypeId = await getDocument(req?.body, 2);
        }

        let objToManage = new Object({
            UserId: req.token.UserId,
            DocumentCategoryId: DocumentCategoryId,
            UserDocumentTypeId: UserDocumentTypeId,
            DocumentJson: req.body.DocumentJson ? JSON.stringify(req.body.DocumentJson) : null,
            Remarks: req.body.Remarks,
            BranchId: Number(req.token.BranchId),
        });
        let auditAction = '',
            uploadedDocument;
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.USER_DOC_DELETED;
            else resMes = constants.USER_DOC_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            uploadedDocument = await db.UserDocument.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.USER_DOC_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            uploadedDocument = await db.UserDocument.create(objToManage);
            req.body.UserDocumentId = uploadedDocument.Id;
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.Document,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
            data: uploadedDocument,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function getDocument(Body, type) {
    if (type == '1') {
        const dbDocumentCategory = await db.DocumentCategory.findOne({
            where: {
                Name: Body.DocumentCategory,
                IsDeleted: false,
            },
            attributes: ['Id'],
            raw: true,
        });
        return dbDocumentCategory?.Id;
    }
    if (type == '2') {
        const dbDocumentType = await db.UserDocumentType.findOne({
            where: {
                Name: Body.DocumentType,
                IsDeleted: false,
            },
            attributes: ['Id'],
            raw: true,
        });
        return dbDocumentType?.Id;
    }
}
