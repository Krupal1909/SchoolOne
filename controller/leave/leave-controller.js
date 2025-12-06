const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');

const leaveModel = {
    StartDate: 'required',
};

// create, update and delete - Leave
exports.ManageLeave = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, leaveModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let leaveStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_LEAVE);
        let leavePendingStatusId = leaveStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_PENDING).StatusId;

        // check if selected dat is holiday
        let dateFilter = await common.getRangeFilter('StartDate', 'EndDate', req.body.StartDate, req.body.EndDate);
        let dbHoliday = await db.Holiday.findOne({
            where: {
                BranchId : req.token.BranchId,
                $and: [{ IsDeleted: false }, dateFilter],
            },
        });
        if (dbHoliday && !req.body.IsConfirmed) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: con.ERR_SELECTED_DATE_HOLIDAY,
            });
        }
        

        //Checks that allowed leave per year limit not exceeds
        if (!req.body.IsDeleted && (req.body.WorkFlowStatusId !== 9 && req.body.WorkFlowStatusId !== 20)) {
            let leaveCond = {
                SeekerUserId: req.body.SeekerUserId,
                LeaveTypeId: req.body.LeaveTypeId,
                IsDeleted: false,
                WorkFlowStatusId: { [Op.notIn]: [9, 20] } // Exclude cancelled & rejected leaves
            };
        
            if (req.body.Id) {
                leaveCond.Id = { [Op.ne]: req.body.Id };
            }
        
            let userLeavesCount = await db.Leave.count({ where: leaveCond });
        
            let leaveType = await db.LeaveType.findOne({
                where: { Id: req.body.LeaveTypeId },
                attributes: ['Id', 'AllowedLeavePerYear']
            });
        
            let approvedLeavesCount = await db.Leave.count({
                where: {
                    SeekerUserId: req.body.SeekerUserId,
                    LeaveTypeId: req.body.LeaveTypeId,
                    WorkFlowStatusId: 19, // Only count approved leaves
                    IsDeleted: false
                }
            });
        
            let isPreviouslyRejected = null;
            if (req.body.Id) {
                isPreviouslyRejected = await db.Leave.findOne({
                    where: {
                        Id: req.body.Id,
                        WorkFlowStatusId: 20 // Previously rejected leave
                    }
                });
            }
        
            // Approving a leave - check against approved leaves
            if (req.body.WorkFlowStatusId === 19) { 
                if (!isPreviouslyRejected && leaveType && approvedLeavesCount >= leaveType.AllowedLeavePerYear) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: "Cannot approve leave. Annual leave limit exceeded."
                    });
                }
            }
        
            // For new leave requests or edits (excluding approvals)
            if (req.body.WorkFlowStatusId !== 19) {
                if (leaveType && userLeavesCount >= leaveType.AllowedLeavePerYear) {
                    return res.json({
                        status: HttpStatusCode.BAD_REQUEST,
                        data: "Leave limit exceeded for this leave type"
                    });
                }
            }
        }        
        
        

        // create object from request data
        let objToManage = new Object({
            LeaveTypeId: req.body.LeaveTypeId,
            SeekerUserId: req?.token?.StudentUserId ? req.token.StudentUserId : req.body.SeekerUserId,
            ReporterUserId: req.body.ReporterUserId,
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            IsHalfDay: req.body.IsHalfDay,
            IsFirstHalf: req.body.IsFirstHalf,
            Reason: req.body.Reason,
            Remarks: req.body.Remarks,
            WorkFlowStatusId: req.body.WorkFlowStatusId ?? leavePendingStatusId,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Leave.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.LEAVE_DELETED : con.LEAVE_UPDATED;
        }

        // it will create new record
        else {
            objToManage.BranchId = Number(req.token.BranchId);
            objToManage.AcademicYearId = Number(req.token.AcademicYearId);
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.Leave.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = con.LEAVE_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Leave,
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

// get all Leave created by own
exports.GetAllLeaveByUser = async function (req, res) {
    try {
        let whereCondition = {
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            IsDeleted: false,
        };
        if (req.token.UserRoleId != enums.UserRole.SuperAdmin.value) {
            whereCondition.SeekerUserId = req.token?.StudentUserId ? req.token?.StudentUserId : req.token.UserId;
        }
        let responseData = await db.Leave.findAndCountAll({
            where: { ...whereCondition },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('SeekerUserIdData.FirstName'), 'SeekerFirstName'],
                    [Sequelize.literal('SeekerUserIdData.LastName'), 'SeekerLastName'],
                    [Sequelize.literal('SeekerUserIdData.UserRoleId'), 'SeekerUserRoleId'],
                    [Sequelize.literal('ReporterUserIdData.FirstName'), 'ReporterFirstName'],
                    [Sequelize.literal('ReporterUserIdData.LastName'), 'ReporterLastName'],
                    [Sequelize.literal('ReporterUserIdData.UserRoleId'), 'ReporterUserRoleId'],
                    [Sequelize.literal('LeaveType.Name'), 'LeaveTypeName'],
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
                    as: 'SeekerUserIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ReporterUserIdData',
                    attributes: [],
                },
                {
                    model: db.LeaveType,
                    attributes: [],
                },
            ],
        });

        responseData.rows.forEach((data) => {
            if (data.dataValues.AttachmentJson) {
                data.dataValues.AttachmentJson = JSON.parse(data.dataValues.AttachmentJson);
            }
        });

        auditLog.addAuditLogs(
            AuditModules.Leave,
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

// get all Leave created by own
exports.GetAllLeave = async function (req, res) {
    try {
        let workFlowStatusFilter;
        let assigneeFilter;
        let leaveTypeFilter;
        let createdByFilter;
        let customFilters = [];

        // if faculty login
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            customFilters.push({ ReporterUserId: req.token.UserId });
        }

        // kendo filters
        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'WorkFlowStatus') {
                    // eslint-disable-next-line no-unused-vars
                    workFlowStatusFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'SeekerFirstName') {
                    assigneeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'SeekerLastName') {
                    assigneeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ReporterFirstName') {
                    createdByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ReporterLastName') {
                    // eslint-disable-next-line no-unused-vars
                    createdByFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LeaveType') {
                    // eslint-disable-next-line no-unused-vars
                    leaveTypeFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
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
            } else if (req.body.state.sort[0].field == 'SeekerFirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'SeekerLastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ReporterFirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ReporterLastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'LeaveType') {
                sort = [{ model: db.LeaveType }, 'Name', req.body.state.sort[0].dir];
            }
        }

        let responseData = await db.Leave.findAndCountAll({
            where: {
                $and: [
                    { SeekerUserId: { $ne: req.token.UserId } },
                    { BranchId: Number(req.token.BranchId) },
                    { AcademicYearId: Number(req.token.AcademicYearId) },
                    { IsDeleted: false },
                    filters,
                    customFilters,
                ],
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('SeekerUserIdData.FirstName'), 'SeekerFirstName'],
                    [Sequelize.literal('SeekerUserIdData.LastName'), 'SeekerLastName'],
                    [Sequelize.literal('SeekerUserIdData.UserRoleId'), 'SeekerUserRoleId'],
                    [Sequelize.literal('ReporterUserIdData.FirstName'), 'ReporterFirstName'],
                    [Sequelize.literal('ReporterUserIdData.LastName'), 'ReporterLastName'],
                    [Sequelize.literal('ReporterUserIdData.UserRoleId'), 'ReporterUserRoleId'],
                    [Sequelize.literal('LeaveType.Name'), 'LeaveTypeName'],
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
                    as: 'SeekerUserIdData',
                    required: assigneeFilter ? true : false,
                    where: assigneeFilter ?? {},
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ReporterUserIdData',
                    attributes: [],
                },
                {
                    model: db.LeaveType,
                    attributes: [],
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
            AuditModules.Leave,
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

// get Leave by Id
exports.GetLeaveById = async function (req, res) {
    try {
        let responseData = await db.Leave.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('WorkFlowStatusIdData.Name'), 'WorkFlowStatus'],
                    [Sequelize.literal('SeekerUserIdData.FirstName'), 'SeekerFirstName'],
                    [Sequelize.literal('SeekerUserIdData.LastName'), 'SeekerLastName'],
                    [Sequelize.literal('SeekerUserIdData.UserRoleId'), 'SeekerUserRoleId'],
                    [Sequelize.literal('ReporterUserIdData.FirstName'), 'ReporterFirstName'],
                    [Sequelize.literal('ReporterUserIdData.LastName'), 'ReporterLastName'],
                    [Sequelize.literal('ReporterUserIdData.UserRoleId'), 'ReporterUserRoleId'],
                    [Sequelize.literal('LeaveType.Name'), 'LeaveTypeName'],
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
                    as: 'SeekerUserIdData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'ReporterUserIdData',
                    attributes: [],
                },
                {
                    model: db.LeaveType,
                    attributes: [],
                },
            ],
        });

        if (responseData.dataValues.AttachmentJson) {
            responseData.dataValues.AttachmentJson = JSON.parse(responseData.dataValues.AttachmentJson);
        }

        auditLog.addAuditLogs(
            AuditModules.Leave,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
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
