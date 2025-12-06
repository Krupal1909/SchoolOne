const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const taskModel = {
    Title: 'required',
};

// create, update and delete - Task
exports.ManageTask = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, taskModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let taskStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_TASK);
        let taskToDoStatusId = taskStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_TO_DO).StatusId;

        // create object from request data
        let objToManage = new Object({
            TaskTypeId: req.body.TaskTypeId,
            AssigneeUserId: req.body.AssigneeUserId,
            Title: req.body.Title,
            Description: req.body.Description,
            AttachmentJson: req.body.AttachmentJson ? JSON.stringify(req.body.AttachmentJson) : req.body.AttachmentJson,
            Remarks: req.body.Remarks,
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            StartTime: req.body.StartTime,
            EndTime: req.body.EndTime,
            Priority: req.body.Priority,
            WorkFlowStatusId: req.body.WorkFlowStatusId ?? taskToDoStatusId,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Task.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.TASK_DELETED : con.TASK_UPDATED;
        }

        // it will create new record
        else {
            objToManage.TaskUniqueId = Math.floor(100000 + Math.random() * 900000).toString();
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.Task.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = con.TASK_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Task,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Task created by own
exports.GetAllTaskByUser = async function (req, res) {
    try {
        let workFlowStatusFilter;
        let assigneeFilter;
        let taskTypeFilter;
        // let createdByFilter;

        // kendo filters
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'WorkFlowStatus') {
                    workFlowStatusFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'AssigneeFirstName') {
                    assigneeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'AssigneeLastName') {
                    assigneeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
                // if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'CreatedByFirstName') {
                //     createdByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], "FirstName")
                //     removeValFromIndex.push(i)
                // }
                // if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'CreatedByLastName') {
                //     createdByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], "LastName")
                //     removeValFromIndex.push(i)
                // }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'TaskType') {
                    taskTypeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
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
            } else if (req.body.state.sort[0].field == 'AssigneeFirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'AssigneeLastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'CreatedByFirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'CreatedByLastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'TaskType') {
                sort = [{ model: db.TaskType }, 'Name', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.Task.findAndCountAll({
            where: {
                $and: [{ AssigneeUserId: req.token.UserId }, { BranchId: Number(req.token.BranchId) }, { IsDeleted: false }, filters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('AssigneeUserIdData.FirstName'), 'AssigneeFirstName'],
                    [Sequelize.literal('AssigneeUserIdData.LastName'), 'AssigneeLastName'],
                    [Sequelize.literal('AssigneeUserIdData.UserRoleId'), 'AssigneeUserRoleId'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'CreatedByFirstName'],
                    [Sequelize.literal('CreatedByData.LastName'), 'CreatedByLastName'],
                    [Sequelize.literal('CreatedByData.UserRoleId'), 'CreatedByUserRoleId'],
                    [Sequelize.literal('TaskType.Name'), 'TaskTypeName'],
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
                    as: 'AssigneeUserIdData',
                    attributes: [],
                    required: assigneeFilter ? true : false,
                    where: assigneeFilter,
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                    required: assigneeFilter ? true : false,
                    where: assigneeFilter,
                },
                {
                    model: db.TaskType,
                    attributes: [],
                    required: taskTypeFilter ? true : false,
                    where: taskTypeFilter,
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

        auditLog.addAuditLogs(
            AuditModules.TaskAssigned,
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

// get all Task created by own
exports.GetAllTask = async function (req, res) {
    try {
        let workFlowStatusFilter;
        let assigneeFilter;
        let taskTypeFilter;
        let createdByFilter;
        let customFilters = [];

        // if faculty login
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            customFilters.push({ CreatedBy: req.token.UserId });
        }

        // kendo filters
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'WorkFlowStatus') {
                    workFlowStatusFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Assignee') {
                    assigneeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Assignee') {
                    assigneeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'CreatedByFirstName') {
                    createdByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'CreatedByLastName') {
                    createdByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'TaskTypeName') {
                    taskTypeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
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
            } else if (req.body.state.sort[0].field == 'Assignee') {
                sort = [{ model: db.User, as: 'AssigneeUserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'CreatedByFirstName') {
                sort = [{ model: db.User, as: 'CreatedByData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'TaskTypeName') {
                sort = [{ model: db.TaskType }, 'Name', req.body.state.sort[0].dir];
            }
        }

        // custom filters
        if (req.body.customFilters) {
            if (req.body.customFilters.Priority) {
                customFilters.push({ Priority: req.body.customFilters.Priority });
            }
        }

        let responseData = await db.Task.findAndCountAll({
            where: {
                $or: [{ AssigneeUserId: { $ne: req.token.UserId } }, { AssigneeUserId: null }],
                $and: [
                    // { AssigneeUserId: { $ne: req.token.UserId } },
                    { BranchId: Number(req.token.BranchId) },
                    { IsDeleted: false },
                    filters,
                    customFilters,
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('AssigneeUserIdData.FirstName'), 'AssigneeFirstName'],
                    [Sequelize.literal('AssigneeUserIdData.LastName'), 'AssigneeLastName'],
                    [Sequelize.literal('AssigneeUserIdData.UserRoleId'), 'AssigneeUserRoleId'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'CreatedByFirstName'],
                    [Sequelize.literal('CreatedByData.LastName'), 'CreatedByLastName'],
                    [Sequelize.literal('CreatedByData.UserRoleId'), 'CreatedByUserRoleId'],
                    [Sequelize.literal('TaskType.Name'), 'TaskTypeName'],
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
                    as: 'AssigneeUserIdData',
                    attributes: [],
                    required: assigneeFilter ? true : false,
                    where: assigneeFilter,
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                    required: createdByFilter ? true : false,
                    where: createdByFilter,
                },
                {
                    model: db.TaskType,
                    attributes: [],
                    required: taskTypeFilter ? true : false,
                    where: taskTypeFilter,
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

        auditLog.addAuditLogs(
            AuditModules.Task,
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

// get Task by Id
exports.GetTaskById = async function (req, res) {
    try {
        let responseData = await db.Task.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('AssigneeUserIdData.FirstName'), 'AssigneeFirstName'],
                    [Sequelize.literal('AssigneeUserIdData.LastName'), 'AssigneeLastName'],
                    [Sequelize.literal('AssigneeUserIdData.UserRoleId'), 'AssigneeUserRoleId'],
                    [Sequelize.literal('CreatedByData.FirstName'), 'CreatedByFirstName'],
                    [Sequelize.literal('CreatedByData.LastName'), 'CreatedByLastName'],
                    [Sequelize.literal('CreatedByData.UserRoleId'), 'CreatedByUserRoleId'],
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
                    as: 'AssigneeUserIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
        });

        if (responseData.dataValues.AttachmentJson) {
            responseData.dataValues.AttachmentJson = JSON.parse(responseData.dataValues.AttachmentJson);
        }

        auditLog.addAuditLogs(
            AuditModules.Task,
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
