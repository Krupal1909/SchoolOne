const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
var moment = require('moment');
const enums = require('../../enum.js');
var constants = require('../../constant');
const { Op } = require('sequelize');
const notifications = require('../../constants/notifications.js');

const GatePassModel = {
    LocationId: 'required',
    BoardId: 'required',
    ClassId: 'required',
    StudentAcademicYearMappingId: 'required',
    Remarks: 'required',
    GatePassDate: 'required',
};

// Manage Gate Pass
exports.ManageGatePass = async function (req, res) {
    try {
        var resMes = '';

        let { isValidate, validationError } = await validator(req.body, GatePassModel);

        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            ClassId: req.body.ClassId,
            SectionId: req.body.SectionId ? req.body.SectionId : null,
            StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId,
            Remarks: req.body.Remarks,
            GatePassDate: req.body.GatePassDate,
        });

        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
            where: {
                IsDeleted: false,
                Id: req.body.StudentAcademicYearMappingId,
                AcademicYearId: req.token.AcademicYearId,
            },
            attributes: ['Id', 'StudentId', 'AcademicYearId', 'ClassId', 'LocationId'],
            include: [
                {
                    model: db.Student,
                    as: 'Student',
                    attributes: [
                        'Id',
                        'UserId',
                        'UserProfileId',
                        [db.sequelize.literal("CONCAT([Student].FirstName, ' ', [Student].LastName)"), 'StudentName'],
                        'ParentId',
                    ],
                    where: {
                        BranchId: req.token.BranchId,
                    },
                    required: true,
                    include: [
                        {
                            model: db.Parent,
                            as: 'Parent',
                            attributes: [
                                'Id',
                                'UserId',
                                'UserProfileId',
                                'RelationId',
                                'Email',
                                'Mobile',
                                'Image',
                                [
                                    db.sequelize.literal("CONCAT([Student->Parent].FirstName, ' ', [Student->Parent].LastName)"),
                                    'ParentName',
                                ],
                            ],
                            required: true,
                        },
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: ['Id', 'UserProfileImage'],
                            required: true,
                        },
                    ],
                },
                {
                    model: db.Class,
                    as: 'Class',
                    attributes: ['Id', 'Name'],
                },
            ],
        });

        if (!dbStudentAcademicYearMapping) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.STUDENT_NOT_FOUND,
            });
        }

        const dbStudentAcademicYearMappingJson = dbStudentAcademicYearMapping.toJSON();

        let auditAction = '';
        var existingGatePass;
        if (req.body.Id) {
            existingGatePass = await db.GatePass.findOne({
                where: {
                    Id: req.body.Id,
                    IsDeleted: false,
                },
            });

            if (existingGatePass && existingGatePass.IsDeleted) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    message: `${constants.CANNOT_UPDATE_DELETED_GATEPASS}`,
                });
            }

            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.GatePass.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            if (objToManage.IsDeleted) {
                // notification FireBase
                let notificationData = {
                    EntityId: dbStudentAcademicYearMappingJson.Id,
                    Title: notifications.GatePassCancelled.Title,
                    Module: notifications.GatePassCancelled.Module,
                    Description: common.replaceString(notifications.GatePassCancelled.Body, {
                        '{{StudentName}}': dbStudentAcademicYearMappingJson?.Student.StudentName,
                    }),

                    Payload: {
                        // EntityId: dbStudentAcademicYearMappingJson.Id,
                        // GatePassDate: req.body.GatePassDate,
                        // Remarks: req.body.Remarks,
                        // StudentAcademicYearMappingId: dbStudentAcademicYearMappingJson.Id,
                        // StudentId: dbStudentAcademicYearMappingJson.StudentId,
                        // StudentName: dbStudentAcademicYearMappingJson.Student.StudentName,
                        // StudentImage: dbStudentAcademicYearMappingJson.Student.UserProfile.UserProfileImage,
                        // ParentImage: dbStudentAcademicYearMappingJson.Student.Parent.Image,
                        // ParentName: dbStudentAcademicYearMappingJson.Student.Parent.ParentName,
                        // ClassName: dbStudentAcademicYearMappingJson.Class.Name,
                    },
                };

                common.createNotification(
                    req,
                    notificationData,
                    notifications.GatePassCancelled.Permissions, // Permissions
                    notifications.GatePassCancelled.Value, // Entity Name
                    notifications.GatePassCancelled.UserRoles, // UserRoles
                    [dbStudentAcademicYearMapping.Student.Parent.UserId], // UserIds
                    [], // BoardIds
                    [], // LocationIds
                    [], // ClassIds
                    [], // SectionIds
                    [], // SubjectIds
                    [] // StudentAcademicYearMappingIds
                );
            }

            resMes = objToManage.IsDeleted ? con.GATEPASS_DELETED : con.GATEPASS_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.GATEPASS_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            existingGatePass = await db.GatePass.create(objToManage);
            auditAction = enums.AuditAction.Created.key;

            // notification FireBase
            let notificationData = {
                EntityId: dbStudentAcademicYearMappingJson.Id,
                Title: notifications.GatePass.Title,
                Module: notifications.GatePass.Module,
                Description: common.replaceString(notifications.GatePass.Body, {
                    '{{StudentName}}': dbStudentAcademicYearMappingJson?.Student.Name,
                    '{{GatePassDate}}': dbStudentAcademicYearMappingJson?.GatePassDate,
                }),
                Payload: {
                    EntityId: dbStudentAcademicYearMappingJson.Id,
                    GatePassDate: req.body.GatePassDate,
                    Remarks: req.body.Remarks,
                    StudentAcademicYearMappingId: dbStudentAcademicYearMappingJson.Id,
                    StudentId: dbStudentAcademicYearMappingJson.StudentId,
                    StudentName: dbStudentAcademicYearMappingJson.Student.StudentName,
                    StudentImage: dbStudentAcademicYearMappingJson.Student.UserProfile.UserProfileImage,
                    ParentImage: dbStudentAcademicYearMappingJson.Student.Parent.Image,
                    ParentName: dbStudentAcademicYearMappingJson.Student.Parent.ParentName,
                    ClassName: dbStudentAcademicYearMappingJson.Class.Name,
                },
            };

            common.createNotification(
                req,
                notificationData,
                notifications.GatePass.Permissions, // Permissions
                notifications.GatePass.Value, // Entity Name
                notifications.GatePass.UserRoles, // UserRoles
                [dbStudentAcademicYearMapping.Student.Parent.UserId], // UserIds
                [], // BoardIds
                [], // LocationIds
                [], // ClassIds
                [], // SectionIds
                [], // SubjectIds
                [] // StudentAcademicYearMappingIds
            );
        }

        auditLog.addAuditLogs(
            AuditModules.GatePass,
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

// Get all Gate Pass by Date
exports.GetAllGatePass = async function (req, res) {
    try {
        const { StartDate, EndDate } = req.body.customFilters;

        // Validate startDate and endDate
        if (!StartDate || !EndDate) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: con.ERR_START_END_DATE_REQUIRE,
            });
        }

        // Prepare the where condition
        const whereCondition = {
            IsDeleted: false,
            GatePassDate: {
                [Op.between]: [StartDate, EndDate],
            },
        };

        if (req.token.UserRoleId == enums.UserRole.Student.value || req.token.UserRoleId == enums.UserRole.Parent.value) {
            whereCondition.StudentAcademicYearMappingId = req.token.StudentAcademicYearMappingId;
        }

        let responseData = await db.GatePass.findAndCountAll({
            where: whereCondition,
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    attributes: ['Id', 'StudentId', 'AcademicYearId', 'ClassId', 'LocationId'],
                    include: [
                        {
                            model: db.Student,
                            as: 'Student',
                            attributes: [
                                'Id',
                                'UserId',
                                'UserProfileId',
                                [
                                    db.sequelize.literal(
                                        "CONCAT([StudentAcademicYearMapping->Student].FirstName, ' ', [StudentAcademicYearMapping->Student].LastName)"
                                    ),
                                    'StudentName',
                                ],
                                'ParentId',
                            ],
                            required: true,
                            include: [
                                {
                                    model: db.Parent,
                                    as: 'Parent',
                                    attributes: [
                                        'Id',
                                        'UserId',
                                        'UserProfileId',
                                        'RelationId',
                                        'Email',
                                        'Mobile',
                                        'Image',
                                        [
                                            db.sequelize.literal(
                                                "CONCAT([StudentAcademicYearMapping->Student->Parent].FirstName, ' ', [StudentAcademicYearMapping->Student->Parent].LastName)"
                                            ),
                                            'ParentName',
                                        ],
                                    ],
                                    required: true,
                                },
                                {
                                    model: db.UserProfile,
                                    as: 'UserProfile',
                                    attributes: ['Id', 'UserProfileImage'],
                                    required: true,
                                },
                            ],
                        },
                        {
                            model: db.Class,
                            as: 'Class',
                            attributes: ['Id', 'Name'],
                        },
                        {
                            model: db.Location,
                            as: 'Location',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
                {
                    model: db.Section,
                    as: 'Section',
                    attributes: ['Id', 'Name'],
                },
                {
                    model: db.Board,
                    as: 'Board',
                    attributes: ['Id', 'Name'],
                },
            ],
            order: [['CreatedOn', 'DESC']],
            //raw: true,
        });

        // Log audit
        auditLog.addAuditLogs(
            AuditModules.GatePass,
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

exports.GetGatePassById = async function (req, res) {
    try {
        var dbGatePass = await db.GatePass.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: dbGatePass,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// API to generate QR Code
exports.GenerateQR = async function (req, res) {
    try {
        // Validate input
        if (!req.body.GatePassId) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: con.GATEPASS_ID_REQUIRED,
            });
        }

        // Fetch GatePass by Id
        const dbGatePass = await db.GatePass.findOne({
            attributes: ['Id', 'InCode', 'OutCode', 'InTime', 'OutTime', 'Remarks', 'GatePassDate'],
            where: {
                Id: req.body.GatePassId,
                IsDeleted: false,
            },
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    include: [
                        {
                            model: db.Student,
                            as: 'Student',
                            attributes: [
                                'Id',
                                'UserId',
                                'UserProfileId',
                                [
                                    db.sequelize.literal(
                                        "CONCAT([StudentAcademicYearMapping->Student].FirstName, ' ', [StudentAcademicYearMapping->Student].LastName)"
                                    ),
                                    'StudentName',
                                ],
                                'ParentId',
                            ],
                            required: true,
                            include: [
                                {
                                    model: db.Parent,
                                    as: 'Parent',
                                    attributes: [
                                        'Id',
                                        'UserId',
                                        'UserProfileId',
                                        'Image',
                                        [
                                            db.sequelize.literal(
                                                "CONCAT([StudentAcademicYearMapping->Student->Parent].FirstName, ' ', [StudentAcademicYearMapping->Student->Parent].LastName)"
                                            ),
                                            'ParentName',
                                        ],
                                    ],
                                    required: true,
                                },
                                {
                                    model: db.UserProfile,
                                    as: 'UserProfile',
                                    attributes: ['Id', 'UserProfileImage'],
                                    required: true,
                                },
                            ],
                        },
                        {
                            model: db.Class,
                            as: 'Class',
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
            ],
        });

        if (!dbGatePass) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                message: con.GATEPASS_ID_NOT_FOUND,
            });
        }

        const currentDateTime = Date.now();
        // If InTime is already used. Then generate OutCode.
        if (!dbGatePass.InTime) {
            dbGatePass.set({ InCode: currentDateTime });
            await dbGatePass.save();
        } else {
            dbGatePass.set({ OutCode: currentDateTime });
            await dbGatePass.save();
        }
        const dbGatePassJson = dbGatePass.toJSON();

        // notification FireBase
        let notificationData = {
            EntityId: dbGatePassJson.Id,
            Title: notifications.GatePassCodeGenerate.Title,
            InCode: dbGatePassJson.InCode,
            OutCode: dbGatePassJson.OutCode,
            Module: notifications.GatePassCodeGenerate.Module,
            Description: common.replaceString(notifications.GatePass.Body, {
                '{{StudentName}}': dbGatePassJson?.StudentAcademicYearMapping.Student.StudentName,
                '{{GatePassDate}}': dbGatePassJson?.GatePassDate,
                '{{CreatedByName}}': `${req.token.FirstName} ${req.token.LastName}`,
            }),
            Payload: {
                EntityId: dbGatePassJson.Id,
                GatePassDate: dbGatePassJson.GatePassDate,
                Remarks: dbGatePassJson.Remarks,
                InTime: dbGatePassJson.InTime,
                InCode: dbGatePassJson.InCode,
                OutTime: dbGatePassJson.OutTime,
                OutCode: dbGatePassJson.OutCode,
                StudentAcademicYearMappingId: dbGatePassJson.StudentAcademicYearMapping.Id,
                StudentId: dbGatePassJson.StudentAcademicYearMapping.StudentId,
                StudentName: dbGatePassJson.StudentAcademicYearMapping.Student.StudentName,
                StudentImage: dbGatePassJson.StudentAcademicYearMapping.Student.UserProfile.UserProfileImage,
                ParentImage: dbGatePassJson.StudentAcademicYearMapping.Student.Parent.Image,
                ParentName: dbGatePassJson.StudentAcademicYearMapping.Student.Parent.ParentName,
                ClassName: dbGatePassJson.StudentAcademicYearMapping.Class.Name,
            },
        };

        const receiverSocketUser = global.users.filter((e) => e.UserId == dbGatePass.StudentAcademicYearMapping.Student.Parent.UserId);
        // const receiverSocketUser = global.users.filter((e) => e.UserId == req.token.UserId && e.SocketId);
        receiverSocketUser.forEach((soc) => {
            global.io.to(soc.SocketId).emit('gatepass-code-generate', notificationData);
        });

        common.createNotification(
            req,
            notificationData,
            notifications.GatePassCodeGenerate.Permissions, // Permissions
            notifications.GatePassCodeGenerate.Value, // Entity Name
            notifications.GatePassCodeGenerate.UserRoles, // UserRoles
            [dbGatePass.StudentAcademicYearMapping.Student.Parent.UserId], // UserIds
            [], // BoardIds
            [], // LocationIds
            [], // ClassIds
            [], // SectionIds
            [], // SubjectIds
            [] // StudentAcademicYearMappingIds
        );

        return res.status(HttpStatusCode.OK).json({
            data: con.GATEPASS_CODE_GENERATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// API to Scan QR Code
exports.ScanQR = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // Validate input
        const { GatePassId } = req.body;
        if (!GatePassId) {
            await common.rollbackTransaction(transaction)
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: con.GATEPASS_ID_REQUIRED,
            });
        }

        const dbGatePass = await db.GatePass.findOne({ where: { Id: GatePassId, IsDeleted: false } });

        if (!dbGatePass) {
            await common.rollbackTransaction(transaction)
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                message: con.GATEPASS_ID_NOT_FOUND,
            });
        }

        // Check if QR Code has been generated
        if (!dbGatePass.InCode && !dbGatePass.OutCode) {
            await common.rollbackTransaction(transaction)
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                message: "QR Code not generated. Please generate a QR code first.",
            });
        }

        // Validate timestamp for QR validity (3 minutes = 180 seconds)
        // var gatePassTimestamp = '';
        // if (!dbGatePass.InTime) {
        //     gatePassTimestamp = parseInt(dbGatePass.InCode, 10);
        // } else {
        //     gatePassTimestamp = parseInt(dbGatePass.OutCode, 10);
        // }

        var gatePassTimestamp = '';
        if (req.body.InCode) {
            gatePassTimestamp = parseInt(dbGatePass.InCode, 10);
        } 
        if(req.body.OutCode) {
            gatePassTimestamp = parseInt(dbGatePass.OutCode, 10);
        }

        // Assuming timestamp is stored as Date.now()
        const currentTimestamp = Date.now();
        const timeDifference = (currentTimestamp - gatePassTimestamp) / 1000; // Convert milliseconds to seconds

        if (timeDifference > 180) {
            await common.rollbackTransaction(transaction)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                message: con.GATEPASS_CODE_EXPIRED,
            });
        }

        const currentDateTime = moment().format('YYYY-MM-DD HH:mm:ss');
        if(req.body.InCode) {
        if (!dbGatePass.InTime) {
            // inTime Not Found
            const [updatedRows] = await db.GatePass.update(
                { InTime: currentDateTime },
                {
                    where: { Id: req.body.GatePassId },
                },
                transaction
            );

            if (updatedRows === 0) {
            await common.rollbackTransaction(transaction)
                return res.json({
                    status: HttpStatusCode.NOT_FOUND,
                    message: con.GATEPASS_ID_INVALID,
                });
            }
        }
    }

    if(req.body.OutCode) {
        if (!dbGatePass.OutTime) {
            const [updatedRows] = await db.GatePass.update(
                { OutTime: currentDateTime },
                {
                    where: { Id: req.body.GatePassId },
                }, 
                transaction
            );

            if (updatedRows === 0) {
            await common.rollbackTransaction(transaction)
                return res.json({
                    status: HttpStatusCode.NOT_FOUND,
                    message: con.GATEPASS_ID_INVALID,
                });
            }
        } 
    }
    await transaction.commit()
    return res.json({
        status: HttpStatusCode.OK,
        message: con.GATEPASS_CODE_VALID,
    });
    } catch (error) {
        await common.rollbackTransaction(transaction)
        common.throwException(error, res);
    }
};
