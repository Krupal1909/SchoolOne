var HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const Sequelize = require('sequelize');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const validator = require('../../utilities/validate-data');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const feesModel = {
    ClassIds: 'required',
    LocationId: 'required',
    BoardId: 'required',
    Title: 'required',
    Amount: 'required',
};

const feesReceiptModel = {
    ReceiptNumber: 'required',
};

// create, update and delete - Fees
exports.ManageFees = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        if (req.body.FeesType == 3) {
            const dbInstitute = await db.Institute.findOne({
                where: {
                    Id: Number(req.token.InstituteId),
                },
            });

            if (!dbInstitute) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: 'Institute not found.',
                });
            }

            if (dbInstitute.EnableOnlineFees == false) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                    data: 'Please contact admin and Enable Online Fees Payment.',
                });
            }
        }
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // create object from request data
        let objToManage = new Object({
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            Title: req.body.Title,
            Amount: req.body.Amount,
            IsPartPayment: req.body.FeesType == 2 ? true : false,
            FeesType: req.body.FeesType,
            TotalParts: req.body.TotalParts,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            // ForNewStudent: req.body.ForNewStudent,
            ForRTEStudent: req.body.ForRTEStudent,
            ForStudent: req.body.ForStudent,
            FeesCategoryId: req.body.FeesCategoryId,
            HasMultiple: req.body.HasMultiple,
            RTEType : req.body.ForRTEStudent == true ? req.body.RTEType : null,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Fees.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction: transaction,
            });

            if (objToManage.IsDeleted) {
                let errResponseData = await isAllowToDelete([req.body], res);
                if (errResponseData.length > 0) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: HttpStatusCode.MULTI_STATUS,
                        data: errResponseData,
                    });
                }

                // delete student fees
                await db.FeesStudentMapping.destroy({
                    where: {
                        FeesId: req.body.Id,
                    },
                    transaction: transaction,
                });
            }

            await updateMappingEntries(req, transaction);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.FEES_DELETED : constants.FEES_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbFees = await db.Fees.create(objToManage, {
                transaction: transaction,
            });
            req.body.FeesId = dbFees.Id;
            if (req.body.HasMultiple === true && Array.isArray(req.body.FeesParticular)) {
                const feesParticularList = req.body.FeesParticular.map((item) => ({
                    FeesId: dbFees.Id,
                    Title: item.Title,
                    Amount: item.Amount,
                }));

                await db.FeesParticular.bulkCreate(feesParticularList, { transaction });
            }
            let dbFeesStructureCreated = await updateMappingEntries(req, transaction);
            await bulkCreateStudentFees(req, dbFeesStructureCreated, dbFees, transaction);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.FEES_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Fees,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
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
        // validate student
        let dbStudentFeesConflict = await db.FeesStudentMapping.findAll({
            where: {
                FeesId: { $in: dataToDelete.map((e) => e.Id) },
                Status: enums.FeesPaymentStatus.Paid.value
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    as: 'StudentAcademicYearMapping',
                    attributes: ['Id', 'StudentId'],
                    include: [
                        {
                            model: db.Student,
                            attributes: ['FirstName', 'LastName'],
                        },
                    ],
                },
            ],
        });
        dbStudentFeesConflict.forEach((feesMapping) => {
            const studentMapping = feesMapping.StudentAcademicYearMapping;

            if (studentMapping && studentMapping.Student) {
                const { FirstName, LastName } = studentMapping.Student;
                errResponseData.push(constants.ERR_STUDENT_ASSOCIATE_FEES.replace('NAME', `${FirstName} ${LastName}`));
            }
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

async function updateMappingEntries(req, transaction) {
    // if edit Fees
    if (req.body.Id) {
        // update existing
        let feesStructureToUpdate = req.body.FeesStructure.filter((e) => e.Id);
        let FeesStructurePromises = [];
        feesStructureToUpdate.forEach(async (data) => {
            const dbFeesStructure = db.FeesStructure.update(
                {
                    IsPartPayment: data.IsPartPayment,
                    PartNo: data.PartNo,
                    Amount: data.Amount,
                    ReceiptOfMonths: data.ReceiptOfMonths && data.ReceiptOfMonths.length > 0 ? JSON.stringify(data.ReceiptOfMonths) : null,
                },
                {
                    where: {
                        Id: data.Id,
                    },
                    transaction: transaction,
                }
            );
            FeesStructurePromises.push(dbFeesStructure);
        });
        await Promise.all(FeesStructurePromises);

        // delete which deleted
        await db.FeesStructure.destroy({
            where: {
                Id: { $notIn: req.body.FeesStructure.map((e) => e.Id) },
                FeesId: req.body.Id,
            },
            transaction: transaction,
        });
        await db.FeesClassMapping.destroy({
            where: {
                Id: { $in: req.body.OldClassIds.filter((e) => !req.body.ClassIds.includes(e)) },
                FeesId: req.body.Id,
            },
            transaction: transaction,
        });
    }

    // create fees structure entries
    let feesStructureToCreate = req.body.FeesStructure.filter((e) => !e.Id).map(
        (e) =>
            new Object({
                FeesId: req.body.Id ?? req.body.FeesId,
                ReceiptOfMonths: e.ReceiptOfMonths && e.ReceiptOfMonths.length > 0 ? JSON.stringify(e.ReceiptOfMonths) : null,
                IsPartPayment: e.IsPartPayment,
                PartNo: e.PartNo,
                Amount: e.Amount,
                DueDate: e.DueDate,
            })
    );

    let feesStructureCreated = [];
    if (feesStructureToCreate.length > 0) {
        feesStructureCreated = await db.FeesStructure.bulkCreate(feesStructureToCreate, {
            transaction: transaction,
            returning: true,
        });
    }

    let oldFeesStructure = req.body.FeesStructure.filter((e) => e.Id);
    if (oldFeesStructure.length > 0) {
        feesStructureCreated = [...feesStructureCreated, req.body.FeesStructure.filter((e) => e.Id)];
    }

    // create class mapping entries
    if (!req.body.OldClassIds) req.body.OldClassIds = [];
    let classesToCreate = req.body.ClassIds.filter((e) => !req.body.OldClassIds.includes(e)).map(
        (e) =>
            new Object({
                FeesId: req.body.Id ?? req.body.FeesId,
                ClassId: e,
            })
    );
    if (classesToCreate.length > 0)
        await db.FeesClassMapping.bulkCreate(classesToCreate, {
            transaction: transaction,
        });
 
    // return feesStructureCreated;
    return feesStructureCreated;
}

async function bulkCreateStudentFees(req, dbFeesStructureCreated, dbFees, transaction) {
    const whereCondition = {};
    // if (req?.body?.ForNewStudent == true) {
    //     whereCondition.IsNewStudent = true;
    // } else {
    //     whereCondition.IsNewStudent = false;
    // }
    if (req?.body?.ForStudent == enums.ForStudent.New.value) {
        whereCondition.IsNewStudent = true;
    } else if (req?.body?.ForStudent == enums.ForStudent.Old.value) {
        whereCondition.IsNewStudent = false;
    }
    // if (req?.body?.ForRTEStudent == true) {
    //     whereCondition.IsRte = true;
    // } else {
    //     whereCondition.IsRte = false;
    // }

    //Filter For RTE and IsActivity
    if (req?.body?.ForRTEStudent == true) {
        whereCondition.IsRte = true;

        if (req.body.RTEType == enums.RTEType.WithActivity.value) {
            whereCondition.IsActivity = true;
        } else if (req.body.RTEType == enums.RTEType.WithoutActivity.value) {
            whereCondition.IsActivity = false;
        }
    } else if (req?.body?.ForRTEStudent == false) {
        whereCondition.IsRte = false;
    }

    let dbStudentsYearMapping = await db.StudentAcademicYearMapping.findAll({
        where: {
            AcademicYearId: Number(req.token.AcademicYearId),
            ClassId: { $in: req.body.ClassIds },
            LocationId: req.body.LocationId,
            IsDeleted: false,
        },
        include: [
            {
                model: db.Student,
                required: true,
                where: {
                    // IsRte: false,
                    IsDeleted: false,
                    BoardId: req.body.BoardId,
                    BranchId: Number(req.token.BranchId),
                    ...whereCondition,
                },
                attributes: [],
            },
        ],
        transaction: transaction,
    });

    let StudentAcademicYearIds = dbStudentsYearMapping.map((i) => i.Id);

    let currentDate = await common.getDate();

    // create student fees entries
    let studentFeesToCreate = [];
    dbFeesStructureCreated.forEach((data) => {
        let studentStructureFeesToCreate = dbStudentsYearMapping.map(
            (e) =>
                new Object({
                    StudentAcademicYearMappingId: e.Id,
                    FeesId: req.body.Id ?? req.body.FeesId,
                    FeesStructureId: data.dataValues.Id,
                    IsPartPayment: req.body.FeesType == 2 ? true : false,
                    FeesType: req.body.FeesType,
                    TotalParts: req.body.TotalParts,
                    PartNo: data.dataValues.PartNo,
                    TotalAmount: data.dataValues.Amount,
                    PayableAmount: data.dataValues.Amount,
                    Status: enums.FeesPaymentStatus.Pending.value,
                    DueDate: data.dataValues.DueDate,
                    BranchId: Number(req.token.BranchId),
                    CreatedOn: currentDate,
                })
        );
        studentFeesToCreate = [...studentFeesToCreate, ...studentStructureFeesToCreate];
    });

    if (studentFeesToCreate.length > 0) {
        await db.FeesStudentMapping.bulkCreate(studentFeesToCreate, {
            transaction: transaction,
        });

        let notificationData = {
            Title: notifications.FeesCreated.Title,
            Description: common.replaceString(notifications.FeesCreated.Body, { '{{Title}}': dbFees.Title, '{{Amount}}': dbFees.Amount }),
            Module: notifications.FeesCreated.Module,
            EntityId: req.body.FeesId,
        };
        common.createNotification(
            req,
            notificationData,
            notifications.FeesCreated.Permissions,
            notifications.FeesCreated.Value,
            notifications.FeesCreated.UserRoles,
            [],
            [],
            [],
            [],
            [],
            [],
            StudentAcademicYearIds
        );
    }

    return true;
}

// bulk add previous fees
exports.BulkAddPreviousFees = async function (req, res) {
    try {
        // create stduent fees entries
        const currentDate = await common.getDate();
        let studentFeesToCreate = [];
        req.body.forEach((data) => {
            studentFeesToCreate.push({
                Title: data.Title,
                StudentAcademicYearMappingId: data.StudentAcademicYearMappingId,
                IsPartPayment: false,
                FeesType: enums.FeesType.OnlineMode.value,
                TotalAmount: data.Amount,
                PayableAmount: data.Amount,
                Status: enums.FeesPaymentStatus.Pending.value,
                DueDate: data.DueDate,
                BranchId: Number(req.token.BranchId),
                CreatedOn: currentDate,
                CreatedBy: req.token.UserId,
            });
        });

        if (studentFeesToCreate.length > 0) await db.FeesStudentMapping.bulkCreate(studentFeesToCreate);
        auditLog.addAuditLogs(
            AuditModules.Fees,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            message: 'Previous Fees added Successfully!',
            status: 200,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all fees for listing
exports.GetAllFees = async function (req, res) {
    try {
        let customFilters = [];

        // class filter
        if (req.body.ClassId) req.body.ClassIds = [req.body.ClassId];
        if (req.body.ClassIds && req.body.ClassIds.length > 0) {
            // fetch class mapping
            let dbFeesClassMapping = await db.FeesClassMapping.findAll({
                where: {
                    ClassId: { $in: req.body.ClassIds },
                },
            });
            customFilters.push({ Id: { $in: dbFeesClassMapping.map((e) => e.FeesId) } });
        }

        // board filter
        if (req.body.BoardId) req.body.BoardIds = [req.body.BoardId];
        if (req.body.BoardIds && req.body.BoardIds.length > 0) {
            customFilters.push({ BoardId: { $in: req.body.BoardIds } });
        }

        // location filter
        if (req.body.LocationId) req.body.LocationIds = [req.body.LocationId];
        if (req.body.LocationIds && req.body.LocationIds.length > 0) {
            customFilters.push({ LocationId: { $in: req.body.LocationIds } });
        }

        let responseData = await db.Fees.findAndCountAll({
            where: {
                $and: [
                    { BranchId: parseInt(req.token.BranchId) },
                    { AcademicYearId: parseInt(req.token.AcademicYearId) },
                    { IsDeleted: false },
                    customFilters,
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('Class.Name'), 'ClassName'],
                    [Sequelize.literal('Board.Name'), 'BoardName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                    [Sequelize.literal('FeesCategory.Name'), 'FeesCategoryName'],
                ],
            },
            include: [
                {
                    model: db.Class,
                    attributes: [],
                },
                {
                    model: db.Board,
                    attributes: [],
                },
                {
                    model: db.Location,
                    attributes: [],
                },
                 {
                    model: db.FeesCategory,
                    attributes: [],
                },
            ],
        });

        // get fees structure
        let dbFeesStructure = await db.FeesStructure.findAll({
            where: {
                FeesId: { $in: responseData.rows.map((e) => e.Id) },
            },
        });

        // get class
        let dbFeesClassMapping = await db.FeesClassMapping.findAll({
            where: {
                FeesId: { $in: responseData.rows.map((e) => e.Id) },
            },
            attributes: {
                include: [[Sequelize.literal('Class.Name'), 'ClassName']],
            },
            include: [
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
        });

        // set data
        responseData.rows.forEach((data) => {
            data.dataValues.FeesStructure = dbFeesStructure.filter((e) => e.FeesId == data.Id);
            data.dataValues.FeesStructure.forEach((str) => {
                if (str.ReceiptOfMonths) str.ReceiptOfMonths = JSON.parse(str.ReceiptOfMonths);
            });
            let dbFeesClasses = dbFeesClassMapping.filter((e) => e.FeesId == data.Id);
            data.dataValues.ClassIds = dbFeesClasses.map((e) => e.ClassId);
            data.dataValues.OldClassIds = dbFeesClasses.map((e) => e.ClassId);
            data.dataValues.ClassNames = dbFeesClasses.map((e) => e.dataValues.ClassName).join(', ');
        });

        auditLog.addAuditLogs(
            AuditModules.Fees,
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

// get Fees  by Id for edit
exports.GetFeesById = async function (req, res) {
    try {
        let responseData = await db.Fees.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        // get fees structure entries
        responseData.dataValues.FeesStructure = await db.FeesStructure.findAll({
            where: {
                FeesId: responseData.Id,
            },
        });
        responseData.dataValues.FeesStructure.forEach((str) => {
            if (str.ReceiptOfMonths) str.ReceiptOfMonths = JSON.parse(str.ReceiptOfMonths);
        });

        // get class
        let dbFeesClassMapping = await db.FeesClassMapping.findAll({
            where: {
                FeesId: responseData.Id,
            },
        });
        responseData.dataValues.ClassIds = dbFeesClassMapping.map((e) => e.ClassId);
        responseData.dataValues.OldClassIds = dbFeesClassMapping.map((e) => e.ClassId);

        auditLog.addAuditLogs(
            AuditModules.Fees,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.Title,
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

// get all fees for dropdown
exports.GetAllFeesName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let customFilters = [];

        // class filter
        if (req.body.ClassId) req.body.ClassIds = [req.body.ClassId];
        if (req.body.ClassIds && req.body.ClassIds.length > 0) {
            // fetch class mapping
            let dbFeesClassMapping = await db.FeesClassMapping.findAll({
                where: {
                    ClassId: { $in: req.body.ClassIds },
                },
            });
            customFilters.push({ Id: { $in: dbFeesClassMapping.map((e) => e.FeesId) } });
        }

        // board filter
        if (req.body.BoardId) req.body.BoardIds = [req.body.BoardId];
        if (req.body.BoardIds && req.body.BoardIds.length > 0) {
            customFilters.push({ BoardId: { $in: req.body.BoardIds } });
        }

        // location filter
        if (req.body.LocationId) req.body.LocationIds = [req.body.LocationId];
        if (req.body.LocationIds && req.body.LocationIds.length > 0) {
            customFilters.push({ LocationId: { $in: req.body.LocationIds } });
        }

        let responseData = await db.Fees.findAll({
            where: {
                $and: [
                    { BranchId: parseInt(req.token.BranchId) },
                    { AcademicYearId: parseInt(req.token.AcademicYearId) },
                    { IsDeleted: false },
                    customFilters,
                ],
            },
            attributes: ['Id', 'Title', 'Amount'],
        });

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create, update - Fees
exports.ManageFeesConfig = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, feesReceiptModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            ReceiptNumber: req.body.ReceiptNumber,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;

        const dbFeesConfig = await db.FeesConfig.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
        });
        if (dbFeesConfig) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();

            dbFeesConfig.set({
                ReceiptNumber: req.body.ReceiptNumber,
                BranchId: Number(req.token.BranchId),
            });
            await dbFeesConfig.save();

            auditAction = enums.AuditAction.Updated.key;
            resMes = constants.FEES_CONFIG_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.FeesConfig.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.FEES_CONFIG_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.FeesConfig,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.ReceiptNumber
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllFeesConfig = async function (req, res) {
    try {
        let responseData = await db.FeesConfig.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.FeesConfig,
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
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetFeesConfigById = async function (req, res) {
    try {
        let responseData = await db.FeesConfig.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.FeesConfig,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.ReceiptNumber,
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

// create, update - Late Fees Config
exports.ManageLateFeesConfig = async function (req, res) {
    try {
        // create object from request data
        let objToManage = new Object({
            ChargeType: req.body.ChargeType,
            Charge: req.body.Charge,
            IsPerDay: req.body.IsPerDay == true ? true : false,
            InstituteId: Number(req.token.InstituteId),
        });

        let resMes, auditAction;

        const dbLateFeesConfig = await db.LateFeesConfig.findOne({
            where: {
                IsDeleted: false,
                InstituteId: Number(req.token.InstituteId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        if (dbLateFeesConfig) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            dbLateFeesConfig.set({
                ChargeType: objToManage.ChargeType,
                Charge: objToManage.Charge,
                IsPerDay: objToManage.IsPerDay,
                InstituteId: Number(req.token.InstituteId),
                UpdatedBy: objToManage.UpdatedBy,
                UpdatedOn: objToManage.UpdatedOn,
            });
            await dbLateFeesConfig.save();

            auditAction = enums.AuditAction.Updated.key;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();
            await db.LateFeesConfig.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }
        resMes = constants.LATE_FEES_CONFIG_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.LateFeesConfig,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllLateFeesConfig = async function (req, res) {
    try {
        const dbLateFeesConfig = await db.LateFeesConfig.findOne({
            where: {
                IsDeleted: false,
                InstituteId: Number(req.token.InstituteId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.LateFeesConfig,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbLateFeesConfig,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetLateFeesConfig = async function (req, res) {
    try {
        const dbLateFeesConfig = await db.LateFeesConfig.findOne({
            where: {
                IsDeleted: false,
                InstituteId: Number(req.token.InstituteId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.LateFeesConfig,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbLateFeesConfig,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
