var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
const Sequelize = require('sequelize');
var constants = require('../../constant');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const Op = Sequelize.Op;

const userOpinionModel = {
    Opinion: 'required',
};

//Get All Opinion for User
exports.GetAllOpinionPollForUser = async function (req, res) {
    try {
        const currentDate = new Date();
        var whereCondition = {};

        // const tokenData = await common.getTokenData(req);
        let responseData = {
            rows: [],
            count: 0,
        };
        if (req?.query?.IsCompleted == 'true') {
            whereCondition.EndDate = { [Sequelize.Op.lt]: currentDate };
        } else {
            whereCondition.StartDate = { [Sequelize.Op.lte]: currentDate };
            whereCondition.EndDate = { [Sequelize.Op.gte]: currentDate };
        }
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            whereCondition = {
                [Op.or]: [{ AcademicYearId: Number(req.token.AcademicYearId) }, { AcademicYearId: null }],
                ...whereCondition,
            };
        }

        var dbOpinion = await db.OpinionPoll.findAndCountAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // StartDate: { [Sequelize.Op.lte]: currentDate },
                // EndDate: { [Sequelize.Op.gte]: currentDate },
                ...whereCondition,
            },
            include: [
                {
                    model: db.UserOpinion,
                    as: 'UserOpinions',
                },
            ],
        });
        dbOpinion.rows.forEach((data) => {
            let userIdsJSON = [];
            if (data.dataValues.UserIdsJSON) {
                userIdsJSON = JSON.parse(data.dataValues.UserIdsJSON);
            }
            if (data.dataValues.IsForAllUser || userIdsJSON.includes(req.token.UserId)) {
                responseData.rows.push(data.dataValues);
            }
        });
        // dbOpinion.rows.forEach((data) => {
        //     data.dataValues.UserIdsJSON = JSON.parse(data.dataValues.UserIdsJSON);
        //     if (data.dataValues.IsForAllUser || data.dataValues.UserIdsJSON.includes(tokenData.UserId))
        //         responseData.rows.push(data.dataValues);
        // });
        auditLog.addAuditLogs(
            AuditModules.OpinionAnswer,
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

//Give Opinion By User
exports.GiveOpinionByUser = async function (req, res) {
    try {
        // const tokenData = await common.getTokenData(req);
        let { isValidate, validationError } = await validator(req.body, userOpinionModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let dbUserOpinion = await db.UserOpinion.findOne({
            where: {
                UserId: req.token.UserId,
                OpinionPollId: req.body.OpinionPollId,
            },
        });
        if (dbUserOpinion) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.OPINION_ALREADY_GIVEN,
            });
        }
        let objToManage = new Object({
            UserId: req.token.UserId,
            OpinionPollId: req.body.OpinionPollId,
            Opinion: req.body.Opinion,
            OpinionId: req.body.OpinionId,
            CreatedBy:  req.token.UserId,
            CreatedOn: moment().format(),
        });
        await db.UserOpinion.create(objToManage);

        auditLog.addAuditLogs(
            AuditModules.OpinionAnswer,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Opinion
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: constants.SUCCESS_OPINION_GIVEN,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get All User Opinion
exports.GetAllUserOpinionByPollId = async function (req, res) {
    try {
        let responseData = await db.UserOpinion.findAndCountAll({
            where: {
                OpinionPollId: Number(req.params.opinionPollId),
            },
        });
        auditLog.addAuditLogs(
            AuditModules.OpinionAnswer,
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
