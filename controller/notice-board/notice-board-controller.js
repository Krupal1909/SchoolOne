var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');
const _ = require('lodash');

const noticeBoardModel = {
    Title: 'required',
    ClassIds: 'required',
};

//Manage Notice Board
exports.ManageNoticeBoard = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        var resMes = '';
        let notificationAction = '';
        let notificationData = {
            Module: notifications.Circular.Module,
            Title: notifications.Circular.Title,
        };
        let { isValidate, validationError } = await validator(req.body, noticeBoardModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // Check duplicate name
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_NoticeBoard, ['Title']);
        if (isDuplicate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }

        let objToManage = new Object({
            Title: String(req.body.Title).trim(),
            Description: req.body.Description,
            SaveAsDraft: req.body.SaveAsDraft,
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            // Type: req.body.Type,
            // ClassId: req.body.ClassId,
            // SectionId: req.body.SectionId,
            DocumentJson: JSON.stringify(req.body.DocumentJson) || [],
            BranchId: Number(req.token.BranchId),
            AcademicYearId: req.body.AcademicYearId === 0 ? null : req.body.AcademicYearId ? Number(req.body.AcademicYearId) : null,
        });

        if (req.token.UserRoleId <= enums.UserRole.Principal.value) {
            objToManage.Status = enums.NoticeBoardStatus.Approved.value;
            objToManage.ApprovedOn = await common.getDate();
        } else {
            const dbNoticeSetting = await db.NoticeSetting.findOne({
                where: {
                    BranchId: Number(req.token.BranchId),
                },
                order: [['CreatedOn', 'DESC']],
            });
            objToManage.Status =
                dbNoticeSetting && dbNoticeSetting.DefaultApproved == true
                    ? enums.NoticeBoardStatus.Approved.value
                    : enums.NoticeBoardStatus.Pending.value;
            if (dbNoticeSetting && dbNoticeSetting.DefaultApproved == true) {
                objToManage.ApprovedOn = await common.getDate();
            }
        }

        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted) resMes = constants.NOTICE_BOARD_DELETE;
            else resMes = constants.NOTICE_BOARD_UPDATED_SUCCESS;

            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.NoticeBoard.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            // notification
            notificationData.EntityId = req.body.Id;
            notificationAction = objToManage.IsDeleted ? 'deleted' : 'updated';
            notificationData.Description = common.replaceString(notifications.Document.Body, {
                '{{Title}}': objToManage?.Title,
                '{{Action}}': notificationAction,
            });
        } else {
            resMes = constants.NOTICE_BOARD_CREATION_SUCCESS;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();
            objToManage.IsDeleted = false;

            const notice = await db.NoticeBoard.create(objToManage, {
                transaction,
            });

            req.body.NoticeBoardId = notice.Id;

            auditAction = enums.AuditAction.Created.key;
            // notification
            notificationData.EntityId = notice.Id;
            notificationAction = 'added';
            notificationData.Description = common.replaceString(notifications.Circular.Body, {
                '{{Title}}': objToManage?.Title,
                '{{Action}}': notificationAction,
            });
        }

        await updateMappingEntries(req, transaction);

        common.createNotification(
            req,
            notificationData,
            notifications.Circular.Permissions,
            notifications.Circular.Value, // Entity Name
            notifications.Circular.UserRoles,
            [],
            [],
            [],
            [],
            [],
            [],
            []
        );

        if (objToManage.Status == enums.NoticeBoardStatus.Approved.value) {
            var notificationApprovedData = {
                Module: notifications.CircularApproved.Module,
                Title: notifications.CircularApproved.Title,
                EntityId: req.body.NoticeBoardId,
                Description: common.replaceString(notifications.CircularApproved.Body, {
                    '{{Title}}': objToManage?.Title,
                    '{{Action}}': 'Approved',
                }),
            };

            common.createNotification(
                req,
                notificationApprovedData,
                notifications.CircularApproved.Permissions,
                notifications.CircularApproved.Value, // Entity Name
                notifications.CircularApproved.UserRoles,
                [],
                [],
                [],
                req.body.ClassIds || [],
                req.body.SectionIds || [],
                [],
                req.body.StudentAcademicYearMappingIds || [] // StudentAcademicYearMappingIds
            );
        }
        await transaction.commit();
        auditLog.addAuditLogs(
            AuditModules.NoticeBoard,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function updateMappingEntries(req, transaction) {
    if (req.body.Id) {
        await db.NoticeBoardClassMapping.destroy({
            where: {
                NoticeBoardId: req.body.Id,
            },
            transaction: transaction,
        });
        await db.NoticeBoardSectionMapping.destroy({
            where: {
                NoticeBoardId: req.body.Id,
            },
            transaction: transaction,
        });
        await db.NoticeBoardStudentAcademicYearMapping.destroy({
            where: {
                NoticeBoardId: req.body.Id,
            },
            transaction: transaction,
        });
    }

    if (req.body.IsDeleted) {
        return true;
    }

    if (req.body.ClassIds && req.body.ClassIds.length > 0) {
        let classData = req.body.ClassIds.map((i) => {
            return new Object({
                ClassId: i,
                NoticeBoardId: req.body.Id || req.body.NoticeBoardId,
            });
        });
        await db.NoticeBoardClassMapping.bulkCreate(classData, { transaction });
    }

    if (req.body.SectionIds && req.body.SectionIds.length > 0) {
        let sectionData = req.body.SectionIds.map((i) => {
            return new Object({
                SectionId: i,
                NoticeBoardId: req.body.Id || req.body.NoticeBoardId,
            });
        });
        await db.NoticeBoardSectionMapping.bulkCreate(sectionData, { transaction });
    }

    if (req.body.StudentAcademicYearMappingIds && req.body.StudentAcademicYearMappingIds.length > 0) {
        let studentData = req.body.StudentAcademicYearMappingIds.map((i) => {
            return new Object({
                StudentAcademicYearMappingId: i,
                NoticeBoardId: req.body.Id || req.body.NoticeBoardId,
            });
        });
        await db.NoticeBoardStudentAcademicYearMapping.bulkCreate(studentData, { transaction });
    }

    return true;
}

//Get All Notice Board
exports.GetAllNoticeBoard = async function (req, res) {
    try {
        let filters = [];
        // eslint-disable-next-line no-unused-vars
        let studentFilter = {};
        let classFilter = {};
        let classIds = [];

        // let sectionFilter = {};
        let sectionIds = [];
        var whereCondition = {};

        if (req?.query?.FromDate && req?.query?.ToDate && req.token.UserRoleId !== enums.UserRole.Student.value) {
            let sd = moment(new Date(req?.query?.FromDate)).format('YYYY-MM-DD');
            let ed = moment(new Date(req?.query?.ToDate)).format('YYYY-MM-DD');
            // whereCondition.Start = {
            //     [Op.between]: [sd, ed],
            // };
            whereCondition[Op.and] = [{ StartDate: { [Op.gte]: sd } }, { EndDate: { [Op.lte]: ed } }];
        }

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            let studentData = await db.StudentAcademicYearMapping.findOne({
                where: {
                    Id: Number(req.token.StudentAcademicYearMappingId),
                },
                raw: true,
            });

            let studentSection = await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: Number(req.token.StudentAcademicYearMappingId),
                },
                raw: true,
            });

            classFilter = {
                ClassId: studentData.ClassId,
            };
            if (studentData.ClassId) classIds = [studentData.ClassId];

            if (studentSection.length > 0) {
                // sectionFilter = {
                //     SectionId: { $in: studentSection.map((i) => i.SectionId) },
                // };
                sectionIds = studentSection.map((i) => i.SectionId);
            }

            // whereCondition = {
            //     [Op.or]: [{ AcademicYearId: Number(req.token.AcademicYearId) }, { AcademicYearId: null }],
            //     ...whereCondition,
            // };
            // const currentDate = moment().format('YYYY-MM-DD');

            // whereCondition = {
            //     [Op.and]: [
            //         { StartDate: { [Op.lte]: currentDate } },
            //         { EndDate: { [Op.gte]: currentDate } },
            //         {
            //             [Op.or]: [
            //                 { AcademicYearId: Number(req.token.AcademicYearId) },
            //                 { AcademicYearId: null },
            //             ],
            //         },
            //         // ...Object.keys(whereCondition).length > 0 ? [whereCondition] : [],
            //     ],
            // };

            const currentDate = moment().format('YYYY-MM-DD');

            if (req?.query?.FromDate && req?.query?.ToDate) {
                let sd = moment(new Date(req?.query?.FromDate)).format('YYYY-MM-DD');
                let ed = moment(new Date(req?.query?.ToDate)).format('YYYY-MM-DD');

                whereCondition[Op.and] = [{ StartDate: { [Op.lte]: ed } }, { EndDate: { [Op.gte]: sd } }];
            } else {
                whereCondition[Op.and] = [{ StartDate: { [Op.lte]: currentDate } }, { EndDate: { [Op.gte]: currentDate } }];
            }
        }
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            let facultyClassIds = await db.FacultyClassMapping.findAll({
                where: {
                    FacultyId: req.token.FacultyId,
                },
                attributes: ['ClassId'],
                raw: true,
            });
            classFilter = {
                ClassId: {
                    $in: facultyClassIds.map((i) => i.ClassId),
                },
            };
            classIds = facultyClassIds.map((i) => i.ClassId);
        }

        if (req.token.UserRoleId > enums.UserRole.Principal.value) {
            filters.push({
                Status: enums.NoticeBoardStatus.Approved.value,
            });
        }
        if (req.token.UserRoleId > enums.UserRole.Principal.value) {
            filters.push({
                SaveAsDraft: false,
            });
        }
        let responseData = await db.NoticeBoard.findAll({
            where: {
                $and: [
                    { IsDeleted: false },
                    filters,
                    {
                        [Op.or]: [{ AcademicYearId: Number(req.token.AcademicYearId) }, { AcademicYearId: { [Op.is]: null } }],
                    },
                ],
                // AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                ...whereCondition,
            },
            attributes: {
                include: [
                    [
                        Sequelize.fn(
                            'concat',
                            Sequelize.literal('CreatedByData.FirstName'),
                            ' ',
                            Sequelize.literal('CreatedByData.LastName')
                        ),
                        'CreatedByUser',
                    ],
                    // [Sequelize.literal('ClassIdData.Name'), 'ClassName'],
                    // [Sequelize.literal('SectionIdData.Name'), 'SectionName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                // {
                //     model: db.NoticeBoardStudentAcademicYearMapping,
                //     // attributes: [],
                //     // where: studentFilter,
                //     // required: Object.keys(studentFilter).length > 0 ? true : false
                // },
                {
                    model: db.NoticeBoardClassMapping,
                    as: 'NoticeBoardClassMappings',
                    required: Object.keys(classFilter).length > 0 ? true : false,
                    where: { ...classFilter },
                    include: [
                        {
                            model: db.Class,
                        },
                    ],
                },
                {
                    model: db.NoticeBoardSectionMapping,
                    as: 'NoticeBoardSectionMappings',
                    include: [
                        {
                            model: db.Section,
                        },
                    ],
                },
            ],
            order: [['Id', 'DESC']],
        });

        responseData = JSON.parse(JSON.stringify(responseData));

        const dbStudents = await db.NoticeBoardStudentAcademicYearMapping.findAll({
            attributes: ['Id', 'NoticeBoardId', 'StudentAcademicYearMappingId'],
            where: {
                NoticeBoardId: responseData.map((i) => i.Id),
            },
            raw: true,
        });

        const dbMappedStudent = _.groupBy(dbStudents, 'NoticeBoardId');

        let dbNoticeBoardUserDetails = await db.NoticeBoardUserDetails.findAll({
            where: {
                $and: [
                    {
                        NoticeBoardId: {
                            $in: responseData.map((e) => e.Id),
                        },
                    },
                    { UserId: Number(req.token.UserId) },
                ],
            },
            raw: true,
        });

        let dbNoticeBoardReadCount = await db.NoticeBoardUserDetails.findAll({
            attributes: [[Sequelize.fn('COUNT', 'UserId'), 'TotalReads'], 'NoticeBoardId'],
            where: {
                NoticeBoardId: {
                    $in: responseData.map((e) => e.Id),
                },
            },
            group: ['NoticeBoardId'],
            raw: true,
        });
        responseData.forEach((data) => {
            data.TotalReads = 0;
            data.IsRead = false;

            if (dbNoticeBoardUserDetails.some((i) => i.NoticeBoardId == data.Id)) {
                data.IsRead = true;
            }
            const noticeBoardReads = dbNoticeBoardReadCount.find((i) => i.NoticeBoardId == data.Id);
            if (noticeBoardReads) data.TotalReads = Number(noticeBoardReads.TotalReads);

            data.SectionIds = data.NoticeBoardSectionMappings.map((i) => i.SectionId);
            data.SectionNames = data.NoticeBoardSectionMappings.map((i) => i.Section.Name).join(', ');
            data.ClassIds = data.NoticeBoardClassMappings.map((i) => i.ClassId);
            data.ClassNames = data.NoticeBoardClassMappings.map((i) => i.Class.Name).join(', ');
            data.DocumentJson = common.parseJSONString(data.DocumentJson) || [];
            data.StatusName = data.Status ? enums.NoticeBoardStatus.get(data.Status) : '';
            // data.StudentAcademicYearMappingIds = [];
            // data.StudentAcademicYearMappingIds = data.NoticeBoardStudentAcademicYearMappings.map((i) => i.StudentAcademicYearMappingId);
            data.StudentAcademicYearMappingIds = dbMappedStudent[data.Id] || [];

            if (data.Description) {
                data.Description = data.Description.replace(/<[^>]*>/g, ''); // Strip HTML tags
            }

            delete data.NoticeBoardClassMappings;
            delete data.NoticeBoardSectionMappings;
            delete data.NoticeBoardStudentAcademicYearMappings;
        });

        responseData = responseData.filter((row) => {
            if (req.token.UserRoleId == enums.UserRole.Student.value) {
                if (row.StudentAcademicYearMappingIds.length > 0) {
                    let condition = row.StudentAcademicYearMappingIds.find(
                        (s) => Number(s) === Number(req.token.StudentAcademicYearMappingId)
                    );

                    if (!condition) return false;
                }
            }
            if (req.token.UserRoleId == enums.UserRole.Student.value || req.token.UserRoleId == enums.UserRole.Faculty.value) {
                if (row.ClassIds.length > 0) {
                    let condition = row.ClassIds.find((s) => {
                        let flag = classIds.find((c) => c == s);
                        if (flag) return s;
                        return null;
                    });

                    if (!condition) return false;
                }
            }
            if (req.token.UserRoleId == enums.UserRole.Student.value) {
                if (row.SectionIds.length > 0) {
                    if (sectionIds.length === 0) return false;

                    let hasSection = row.SectionIds.find((s) => {
                        let flag = sectionIds.find((j) => j == s);
                        if (flag) return s;
                        return null;
                    });

                    if (!hasSection) return false;
                }
            }
            return true;
        });

        auditLog.addAuditLogs(
            AuditModules.NoticeBoard,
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
            message: constants.SUCCESS_GET_NOTICE_BOARD,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Notice Board by Id
exports.GetNoticeBoardById = async function (req, res) {
    try {
        let responseData = await db.NoticeBoard.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },

            raw: true,
        });

        var dbNoticeClass = await db.NoticeBoardClassMapping.findAll({
            where: {
                NoticeBoardId: responseData.Id,
            },
            raw: true,
        });

        var dbNoticeSection = await db.NoticeBoardSectionMapping.findAll({
            where: {
                NoticeBoardId: responseData.Id,
            },
            raw: true,
        });

        var dbNoticeStudentMapping = await db.NoticeBoardStudentAcademicYearMapping.findAll({
            where: {
                NoticeBoardId: responseData.Id,
            },
            raw: true,
        });
        responseData.ClassIds = dbNoticeClass.map((i) => i.ClassId);
        responseData.SectionIds = dbNoticeSection.map((i) => i.SectionId);
        responseData.StudentAcademicYearMappingIds = dbNoticeStudentMapping.map((i) => i.StudentAcademicYearMappingId);

        responseData.DocumentJson = common.parseJSONString(responseData.DocumentJson) || [];
        auditLog.addAuditLogs(
            AuditModules.NoticeBoard,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Title,
            null
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_GET_NOTICE_BOARD_BY_ID,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// update Notice status
exports.manageNoticeBoardStatus = async (req, res) => {
    try {
        let noticeBoard = await db.NoticeBoard.findOne({
            where: {
                Id: Number(req.body.Id),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.NoticeBoardStudentAcademicYearMapping,
                    as: 'NoticeBoardStudentAcademicYearMappings',
                },
            ],
        });

        if (!noticeBoard) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                data: noticeBoard,
                message: constants.ERR_NO_DATA_FOUND,
            });
        }

        var noticeBoardConvert = JSON.parse(JSON.stringify(noticeBoard));

        const objData = {
            ApprovedOn: req.body.Status == enums.NoticeBoardStatus.Approved.value ? new Date() : null,
            Status:
                req.body.Status == enums.NoticeBoardStatus.Approved.value
                    ? enums.NoticeBoardStatus.Approved.value
                    : enums.NoticeBoardStatus.Rejected.value,
        };
        noticeBoard.set(objData);

        await noticeBoard.save();

        var StudentAcademicYearMappingIds = noticeBoardConvert?.NoticeBoardStudentAcademicYearMappings?.map(
            (i) => i?.StudentAcademicYearMappingId
        );

        if (StudentAcademicYearMappingIds?.length) {
            var action = req.body.Status == enums.NoticeBoardStatus.Approved.value ? 'Approved' : 'Rejected';
            let notificationData = {
                Module: notifications.CircularApproved.Module,
                Title: notifications.CircularApproved.Title,
                EntityId: noticeBoard.Id,
            };
            notificationData.Description = common.replaceString(notifications.CircularApproved.Body, {
                '{{Title}}': noticeBoard?.Title,
                '{{Action}}': action,
            });

            // notification
            common.createNotification(
                req, // Request Object
                notificationData, // Notification Data
                notifications.CircularApproved.Permissions,
                notifications.CircularApproved.Value, // Entity Name
                notifications.CircularApproved.UserRoles,
                [], // UserIds
                [], // BoardIds
                [], // LocationIds
                [], // ClassIds
                [], // SectionIds
                [], // SubjectIds
                StudentAcademicYearMappingIds || [] // StudentAcademicYearMappingIds
            );
        }
        auditLog.addAuditLogs(
            AuditModules.NoticeBoard,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objData,
            objData.Title
        );
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: constants.SUCCESS_NOTES_STATUS_GET_BY_USER,
        });
    } catch (err) {
        common.throwException(err, res);
    }
};

exports.NoticeBoardReading = async function (req, res) {
    try {
        let objToManage = {};

        let noticeBoard = await db.NoticeBoard.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
        });

        if (!noticeBoard) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                data: noticeBoard,
                message: constants.ERR_NO_DATA_FOUND,
            });
        }

        const dbNoticeBoardUserDetails = await db.NoticeBoardUserDetails.findOne({
            where: {
                UserId: req.token.UserId,
                NoticeBoardId: req.params.id,
            },
        });

        if (dbNoticeBoardUserDetails) {
            objToManage.ReadTime = await common.getDate();
            dbNoticeBoardUserDetails.set({
                Status: true,
            });
            await dbNoticeBoardUserDetails.save();
        } else {
            objToManage.ReadTime = moment().format();
            objToManage.Status = true;
            objToManage.UserId = req.token.UserId;
            objToManage.NoticeBoardId = req.params.id;
            await db.NoticeBoardUserDetails.create(objToManage);
        }
        return res.json({
            status: HttpStatusCode.OK,
            data: 'Notice Read',
        });
    } catch (err) {
        common.throwException(err, res);
    }
};

// create, update - Notice Setting
exports.ManageNoticeSetting = async function (req, res) {
    try {
        // create object from request data
        let objToManage = new Object({
            DefaultApproved: req.body.DefaultApproved == true ? true : false,
            BranchId: Number(req.token.BranchId),
        });

        let resMes, auditAction;

        const dbNoticeSetting = await db.NoticeSetting.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        if (dbNoticeSetting) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            dbNoticeSetting.set({
                DefaultApproved: objToManage.DefaultApproved,
            });
            await dbNoticeSetting.save();

            auditAction = enums.AuditAction.Updated.key;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();
            await db.NoticeSetting.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }
        resMes = constants.NOTICE_SETTING_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.NoticeBoardSetting,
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

exports.GetNoticeSetting = async function (req, res) {
    try {
        const dbNoticeSetting = await db.NoticeSetting.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.NoticeBoardSetting,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbNoticeSetting,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all NoticeBoard Reading for listing
exports.GetAllNoticeReadUserList = async function (req, res) {
    try {
        let responseData = await db.NoticeBoardUserDetails.findAndCountAll({
            where: {
                NoticeBoardId: req.params.id,
                Status: true,
            },
            attributes: {
                include: [
                    [Sequelize.fn('concat', Sequelize.col('User.FirstName'), ' ', Sequelize.col('User.LastName')), 'FullName'],
                    [Sequelize.col('User.UserRoleId'), 'UserRoleId'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'User',
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.NoticeBoardReadUserList,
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
