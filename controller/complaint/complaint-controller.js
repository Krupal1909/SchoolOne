const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');

const complaintModel = {
    Title: 'required',
    ComplaintCategoryId: 'required',
};

// create, update and delete - Complaint
exports.ManageComplaint = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, complaintModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let complaintStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_COMPLAINT);
        let complaintPendingStatusId = complaintStatus.find((e) => e.dataValues.Status == enums.ComplaintStatus.Pending.key).StatusId;

        if (req.token.UserRoleId <= enums.UserRole.Principal.value) {
            if (!req.body.ComplaintByRoleId) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: {
                        message: 'ComplaintByRoleId is Required.',
                    },
                });
            }
        }

        if (req.token.UserRoleId <= enums.UserRole.Principal.value) {
            if (!req.body.ComplaintByUserId) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: {
                        message: 'ComplaintByUserId is Required.',
                    },
                });
            }
        }

        // let newStatus
        // if (req.token.UserRoleId <= enums.UserRole.Principal.value) {
        // if (req.body.ComplaintByRoleId == enums.UserRole.Admin.value) {
        //     newStatus = enums.UserRole.Admin.value;
        // } else if (req.body.ComplaintByRoleId == enums.UserRole.Faculty.value) {
        //     newStatus = enums.UserRole.Faculty.value;
        // } else if (req.body.ComplaintByRoleId == enums.UserRole.Student.value) {
        //     newStatus = enums.UserRole.Student.value;
        // } else if (req.body.ComplaintByRoleId == enums.UserRole.Driver.value) {
        //     newStatus = enums.UserRole.Driver.value;
        // } else if (req.body.ComplaintByRoleId == enums.UserRole.CrmBranch.value) {
        //     newStatus = enums.UserRole.CrmBranch.value;
        // } else if (req.body.ComplaintByRoleId == enums.UserRole.CrmCounsellor.value) {
        //     newStatus = enums.UserRole.CrmCounsellor.value;
        // } else if (req.body.ComplaintByRoleId == enums.UserRole.CrmLead.value) {
        //     newStatus = enums.UserRole.CrmLead.value;
        // }
        // }

        let objToManage = {
            Title: String(req.body.Title).trim(),
            Status: enums.NewComplaintStatus.Open.value,
            ComplaintCategoryId: req.body.ComplaintCategoryId,
            Description: req.body.Description ? String(req.body.Description).trim() : null,
            AttachmentJson: req.body.AttachmentJson ? JSON.stringify(req.body.AttachmentJson) : null,
            ComplaintAudio: req.body.ComplaintAudio ? JSON.stringify(req.body.ComplaintAudio) : null,
            ComplaintByUserId: req.body.ComplaintByUserId,
            ComplaintByRoleId: req.body.ComplaintByRoleId,
            WorkFlowStatusId: req.body.WorkFlowStatusId ?? complaintPendingStatusId,
            BranchId: Number(req.token.BranchId),
        };

        if (req.token.UserRoleId > enums.UserRole.Principal.value) {
            objToManage.ComplaintByUserId = req.token.UserId;
            objToManage.ComplaintByRoleId = req.token.UserRoleId;
        }

        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted === true;

            if (req.token.UserRoleId !== enums.UserRole.SuperAdmin.value) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                });
            }

            await db.Complaint.update(objToManage, {
                where: { Id: req.body.Id },
                transaction,
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.COMPLAINT_DELETED : con.COMPLAINT_UPDATED;
        } else {
            if (!objToManage.ComplaintByUserId) objToManage.ComplaintByUserId = req.token.UserId;
            objToManage.ComplaintUniqueId = Math.floor(100000 + Math.random() * 900000).toString();
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();

            const newComplaint = await db.Complaint.create(objToManage, { transaction });
            objToManage.Id = newComplaint.Id;

            resMes = con.COMPLAINT_CREATED;
            auditAction = enums.AuditAction.Created.key;
        }

        let ReplyManage = {
            ComplaintId: objToManage.Id,
            Status: enums.NewComplaintStatus.Open.value,
            Message: String(req.body.Title).trim(),
            Attachment: objToManage.AttachmentJson ? objToManage.AttachmentJson : null,
            ComplaintAudio: objToManage.ComplaintAudio ? objToManage.ComplaintAudio : null,
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
        };

        await db.ComplaintReply.create(ReplyManage, { transaction });

        auditLog.addAuditLogs(
            AuditModules.Complaint,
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

exports.UpdateComplaintStatus = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        const complaintId = req.body.ComplaintId;

        const dbComplaint = await db.Complaint.findOne({
            where: {
                Id: complaintId,
                IsDeleted: false,
            },
        });

        // Validate input data
        if (!dbComplaint) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'ComplaintId is Required',
            });
        }

        if (!req.body.Status) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Status is Required',
            });
        }

        let newStatus;
        if (req.body.Status == enums.NewComplaintStatus.Open.value) {
            newStatus = enums.NewComplaintStatus.Open.value;
        } else if (req.body.Status == enums.NewComplaintStatus.InProgress.value) {
            newStatus = enums.NewComplaintStatus.InProgress.value;
        } else if (req.body.Status == enums.NewComplaintStatus.Closed.value) {
            newStatus = enums.NewComplaintStatus.Closed.value;
        } else if (req.body.Status == enums.NewComplaintStatus.ReOpen.value) {
            newStatus = enums.NewComplaintStatus.ReOpen.value;
        }

        let ReplyManage = {
            ComplaintId: complaintId,
            Status: newStatus,
            Attachment: req.body.Attachment ? JSON.stringify(req.body.Attachment) : null,
            ComplaintAudio: req.body.ComplaintAudio ? JSON.stringify(req.body.ComplaintAudio) : null,
            Message: req.body.Message ? String(req.body.Message).trim() : null,
            Technician: req.body.Technician ? String(req.body.Technician).trim() : null,
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
        };

        await db.ComplaintReply.create(ReplyManage, { transaction });

        dbComplaint.set({ Status: req.body.Status });
        await dbComplaint.save({ transaction });
        var newJSONData = JSON.parse(JSON.stringify(dbComplaint));

        var complaintStatus;
        if (req.body.Status == enums.NewComplaintStatus.Open.value) {
            complaintStatus = 'Open';
        } else if (req.body.Status == enums.NewComplaintStatus.InProgress.value) {
            complaintStatus = 'In-Progress';
        } else if (req.body.Status == enums.NewComplaintStatus.Closed.value) {
            complaintStatus = 'Closed';
        } else if (req.body.Status == enums.NewComplaintStatus.ReOpen.value) {
            complaintStatus = 'Re-Open';
        }
        let notificationData = {
            Title: notifications.Complaint.Title,
            Description: common.replaceString(notifications.Complaint.Body, { '{{complaintStatus}}': complaintStatus }),
            Module: notifications.Complaint.Module,
            EntityId: complaintId,
        };
        common.createNotification(
            req,
            notificationData,
            [],
            notifications.Complaint.Value,
            [],
            [newJSONData.CreatedBy],
            [],
            [],
            [],
            [],
            [],
            []
        );

        auditLog.addAuditLogs(
            AuditModules.Complaint,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null
        );

        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: 'Complaint status updated successfully',
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// get all Complaint created by own
exports.GetAllComplaintByUser = async function (req, res) {
    try {
        let responseData = await db.Complaint.findAndCountAll({
            where: {
                CreatedBy: req.token.UserId,
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('ComplaintByUserIdData.FirstName'), 'ComplaintByFirstName'],
                    [Sequelize.literal('ComplaintByUserIdData.LastName'), 'ComplaintByLastName'],
                    [Sequelize.literal('ComplaintByUserIdData.UserRoleId'), 'ComplaintByUserRoleId'],
                    [Sequelize.literal('ComplaintToUserIdData.FirstName'), 'ComplaintToFirstName'],
                    [Sequelize.literal('ComplaintToUserIdData.LastName'), 'ComplaintToLastName'],
                    [Sequelize.literal('ComplaintToUserIdData.UserRoleId'), 'ComplaintToUserRoleId'],
                    [Sequelize.literal('ComplaintAgainstUserIdData.FirstName'), 'ComplaintAgainstFirstName'],
                    [Sequelize.literal('ComplaintAgainstUserIdData.LastName'), 'ComplaintAgainstLastName'],
                ],
            },
            include: [
                {
                    model: db.WorkFlowStatus,
                    as: 'WorkFlowStatusIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ComplaintByUserIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ComplaintToUserIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ComplaintAgainstUserIdData',
                    attributes: [],
                },
                {
                    model: db.ComplaintCategory,
                    as: 'ComplaintCategory',
                    attributes: ['Id', 'Name'],
                },
            ],
        });

        responseData.rows.forEach((data) => {
            if (data.dataValues.AttachmentJson) {
                data.dataValues.AttachmentJson = JSON.parse(data.dataValues.AttachmentJson);
            }
        });

        responseData.rows.forEach((data) => {
            if (data.dataValues.ComplaintAudio) {
                data.dataValues.ComplaintAudio = JSON.parse(data.dataValues.ComplaintAudio);
            }
        });

        auditLog.addAuditLogs(
            AuditModules.Complaint,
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

// get all Complaint created by own
exports.GetAllComplaint = async function (req, res) {
    try {
        let workFlowStatusFilter;
        let complaintByFilter;
        let complaintToFilter;
        let complaintAgainstFilter;
        // let customFilters = []
        let customFilter = [];

        // if user below principal login
        if (req.token.UserRoleId > enums.UserRole.Principal.value) {
            customFilter.push({ ComplaintToUserId: req.token.UserId });
        }

        if (req.body.customFilters.ComplaintCategoryId) {
            customFilter.push({ ComplaintCategoryId: req.body.customFilters.ComplaintCategoryId });
        }

        if (req.body.customFilters.Status) {
            customFilter.push({ Status: req.body.customFilters.Status });
        }

        // kendo filters
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'WorkFlowStatus') {
                    workFlowStatusFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (
                    req.body.state.filter.filters.length > 0 &&
                    req.body.state.filter.filters[i].filters[0].field == 'ComplaintByFirstName'
                ) {
                    complaintByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (
                    req.body.state.filter.filters.length > 0 &&
                    req.body.state.filter.filters[i].filters[0].field == 'ComplaintByLastName'
                ) {
                    complaintByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
                if (
                    req.body.state.filter.filters.length > 0 &&
                    req.body.state.filter.filters[i].filters[0].field == 'ComplaintToFirstName'
                ) {
                    complaintToFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (
                    req.body.state.filter.filters.length > 0 &&
                    req.body.state.filter.filters[i].filters[0].field == 'ComplaintToLastName'
                ) {
                    complaintToFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
                if (
                    req.body.state.filter.filters.length > 0 &&
                    req.body.state.filter.filters[i].filters[0].field == 'ComplaintAgainstFirstName'
                ) {
                    complaintAgainstFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (
                    req.body.state.filter.filters.length > 0 &&
                    req.body.state.filter.filters[i].filters[0].field == 'ComplaintAgainstLastName'
                ) {
                    complaintAgainstFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        // kendo filters set
        let { filters, sort, page, pageSize } = await common.getKendoObject(req);

        // kendo sort
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'WorkFlowStatus') {
                sort = [{ model: db.WorkFlowStatus, as: 'WorkFlowStatusIdData' }, 'Name', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ComplaintByFirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ComplaintByLastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ComplaintToFirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ComplaintToLastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ComplaintAgainstFirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ComplaintAgainstLastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.Complaint.findAndCountAll({
            where: {
                $and: [
                    // { ComplaintByUserId: { $ne: req.token.UserId } },
                    // { ComplaintAgainstUserId: { $ne: req.token.UserId } },
                    { BranchId: Number(req.token.BranchId) },
                    { IsDeleted: false },
                    filters,
                    customFilter,
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('ComplaintByUserIdData.FirstName'), 'ComplaintByFirstName'],
                    [Sequelize.literal('ComplaintByUserIdData.LastName'), 'ComplaintByLastName'],
                    [Sequelize.literal('ComplaintByUserIdData.UserRoleId'), 'ComplaintByUserRoleId'],
                    [Sequelize.literal('ComplaintToUserIdData.FirstName'), 'ComplaintToFirstName'],
                    [Sequelize.literal('ComplaintToUserIdData.LastName'), 'ComplaintToLastName'],
                    [Sequelize.literal('ComplaintToUserIdData.UserRoleId'), 'ComplaintToUserRoleId'],
                    [Sequelize.literal('ComplaintAgainstUserIdData.FirstName'), 'ComplaintAgainstFirstName'],
                    [Sequelize.literal('ComplaintAgainstUserIdData.LastName'), 'ComplaintAgainstLastName'],
                ],
            },
            include: [
                {
                    model: db.WorkFlowStatus,
                    as: 'WorkFlowStatusIdData',
                    attributes: [],
                    required: workFlowStatusFilter ? true : false,
                    where: workFlowStatusFilter,
                },
                {
                    model: db.User,
                    as: 'ComplaintByUserIdData',
                    attributes: [],
                    required: complaintByFilter ? true : false,
                    where: complaintByFilter,
                },
                {
                    model: db.User,
                    as: 'ComplaintToUserIdData',
                    attributes: [],
                    required: complaintToFilter ? true : false,
                    where: complaintToFilter,
                },
                {
                    model: db.User,
                    as: 'ComplaintAgainstUserIdData',
                    attributes: [],
                    required: complaintAgainstFilter ? true : false,
                    where: complaintAgainstFilter,
                },
                {
                    model: db.ComplaintCategory,
                    as: 'ComplaintCategory',
                    attributes: ['Id', 'Name'],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        responseData.rows.forEach((data) => {
            if (data.dataValues.AttachmentJson) {
                data.dataValues.AttachmentJson = JSON.parse(data.dataValues.AttachmentJson);
            }
        });

        responseData.rows.forEach((data) => {
            if (data.dataValues.ComplaintAudio) {
                data.dataValues.ComplaintAudio = JSON.parse(data.dataValues.ComplaintAudio);
            }
        });

        auditLog.addAuditLogs(
            AuditModules.Complaint,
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

// get Complaint by Id
exports.GetComplaintById = async function (req, res) {
    try {
        let responseData = await db.Complaint.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('ComplaintByUserIdData.FirstName'), 'ComplaintByFirstName'],
                    [Sequelize.literal('ComplaintByUserIdData.LastName'), 'ComplaintByLastName'],
                    [Sequelize.literal('ComplaintByUserIdData.UserRoleId'), 'ComplaintByUserRoleId'],
                    [Sequelize.literal('ComplaintToUserIdData.FirstName'), 'ComplaintToFirstName'],
                    [Sequelize.literal('ComplaintToUserIdData.LastName'), 'ComplaintToLastName'],
                    [Sequelize.literal('ComplaintToUserIdData.UserRoleId'), 'ComplaintToUserRoleId'],
                    [Sequelize.literal('ComplaintAgainstUserIdData.FirstName'), 'ComplaintAgainstFirstName'],
                    [Sequelize.literal('ComplaintAgainstUserIdData.LastName'), 'ComplaintAgainstLastName'],
                ],
            },
            include: [
                {
                    model: db.WorkFlowStatus,
                    as: 'WorkFlowStatusIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ComplaintByUserIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ComplaintToUserIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ComplaintAgainstUserIdData',
                    attributes: [],
                },
                {
                    model: db.ComplaintCategory,
                    as: 'ComplaintCategory',
                    attributes: ['Id', 'Name'],
                },
                {
                    model: db.ComplaintReply,
                    as: 'ComplaintReplies',
                    attributes: ['Id', 'Message', 'Technician', 'Status', 'CreatedOn', 'CreatedBy', 'Attachment', 'ComplaintAudio'],
                    include: [
                        {
                            model: db.User,
                            as: 'CreatedByData',
                            attributes: ['FirstName', 'LastName', 'UserRoleId'],
                        },
                    ],
                },
            ],
        });

        if (responseData) {
            if (responseData && responseData.ComplaintReplies) {
                responseData.ComplaintReplies.forEach((reply) => {
                    if (reply?.CreatedByData?.LastName) {
                        reply.CreatedByName = `${reply.CreatedByData.FirstName} ${reply.CreatedByData.LastName}`;
                    } else {
                        reply.CreatedByName = `${reply.CreatedByData.FirstName}`;
                    }
                    reply.UserRole = reply?.CreatedByData?.UserRoleId;
                });
            }

            if (responseData.AttachmentJson) {
                responseData.AttachmentJson = JSON.parse(responseData.AttachmentJson);
            }

            if (responseData.ComplaintAudio) {
                responseData.ComplaintAudio = JSON.parse(responseData.ComplaintAudio);
            }

            responseData.ComplaintReplies.forEach((i) => {
                i.Attachment = JSON.parse(i.Attachment);
                i.ComplaintAudio = JSON.parse(i.ComplaintAudio);
            });
        }

        auditLog.addAuditLogs(
            AuditModules.Complaint,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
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

exports.DeleteComplaintComment = async function (req, res) {
    try {
        if (!req.params.id) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                message: 'CommentId is required',
            });
        }

        const existingComment = await db.ComplaintReply.findOne({
            where: { Id: req.params.id, BranchId: Number(req.token.BranchId), IsDeleted: false },
        });

        if (!existingComment) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                message: 'Comment not found',
            });
        }
        const replyComment = await db.ComplaintReply.findOne({
            where: { Id: existingComment.Id, BranchId: Number(req.token.BranchId), IsDeleted: false },
        });
        existingComment.IsDeleted = true;
        existingComment.UpdatedBy = req.token.UserId;
        existingComment.UpdatedOn = moment().format();
        if (replyComment) {
            replyComment.IsDeleted = true;
            replyComment.UpdatedBy = req.token.UserId;
            replyComment.UpdatedOn = moment().format();
        }
        await existingComment.save();

        await auditLog.addAuditLogs(
            AuditModules.Complaint,
            enums.AuditAction.Deleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            existingComment,
            null
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            message: con.COMMENTS_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
