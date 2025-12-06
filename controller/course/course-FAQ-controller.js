var HttpStatusCode = require('http-status-codes');
const validator = require('../../utilities/validate-data');
var Sequelize = require('sequelize');
var moment = require('moment');
const enums = require('../../enum');
const db = require('../../models');
var con = require('../../constant');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const courseFAQModel = {
    CourseId: 'required',
    Question: 'required',
    Answer: 'required',
};

//Manage FAQ
exports.ManageCourseFAQ = async function (req, res) {
    try {
        var resMes = '';
        let auditAction;
        let { isValidate, validationError } = await validator(req.body, courseFAQModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        let objToManage = new Object({
            Question: req.body.Question,
            Answer: req.body.Answer,
            CourseId: req.body.CourseId,
        });
        let courseFAQData;
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = con.COURSE_SUB_TOPIC_DELETED;
            else resMes = con.COURSE_FAQ_UPDATED;
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            courseFAQData = await db.CourseFAQ.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.COURSE_FAQ_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            courseFAQData = await db.CourseFAQ.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.FAQ,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Question,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
            data: courseFAQData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all FAQ
exports.GetAllCourseFAQ = async function (req, res) {
    try {
        let responseData = await db.CourseFAQ.findAndCountAll({
            where: {
                IsDeleted: false,
                CourseId: req.body.CourseId,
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
                        'CreatedByName',
                    ],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
            ],
        });
        responseData = JSON.parse(JSON.stringify(responseData));
        auditLog.addAuditLogs(
            AuditModules.FAQ,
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

//Get FAQ By id
exports.GetCourseFAQById = async function (req, res) {
    try {
        let responseData = await db.CourseFAQ.findOne({
            where: {
                Id: Number(req.params.id),
            },
            raw: true,
        });
        auditLog.addAuditLogs(
            AuditModules.FAQ,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Question,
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

// bulk delete - FAQ
exports.BulkDeleteCourseFAQ = async function (req, res) {
    try {
        // // validate data before delete
        // let errResponseData = await isAllowToDelete(req, req.body.DataToDelete);
        // if (errResponseData.length > 0)
        //     return res.json({
        //         status: HttpStatusCode.MULTI_STATUS,
        //         data: errResponseData,
        //     });

        // delete Course
        await db.CourseFAQ.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.FAQ,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.COURSE_FAQ_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
