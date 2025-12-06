const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const discountModel = {
    Title: 'required',
    Type: 'required',
    Value: 'required',
    CouponCode: 'required',
    ExpireOn: 'required',
};

// create, update and delete - Discount
exports.ManageDiscount = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, discountModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Discount, ['Title', 'CouponCode']);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Title: req.body.Title,
            Type: req.body.Type,
            Value: req.body.Value,
            CouponCode: req.body.CouponCode,
            ExpireOn: req.body.ExpireOn,
            BranchId: Number(req.token.BranchId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            // validate data before delete
            if (objToManage.IsDeleted) {
                // delete mapping entries
                await db.DiscountStudentMapping.destroy({
                    where: {
                        DiscountId: req.body.Id,
                    },
                });
            }

            await db.Discount.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.DISCOUNT_DELETED : constants.DISCOUNT_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.Discount.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.DISCOUNT_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Discount,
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

// get all discount for listing and dropdown
exports.GetAllDiscount = async function (req, res) {
    try {
        let responseData = await db.Discount.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Discount,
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

// get Discount by Id for edit
exports.GetDiscountById = async function (req, res) {
    try {
        let responseData = await db.Discount.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Discount,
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

// bulk delete Discount
exports.BulkDeleteDiscount = async function (req, res) {
    try {
        // delete mapping entries
        await db.DiscountStudentMapping.destroy({
            where: {
                Id: { $in: req.body.DiscountDataToDelete.map((e) => e.Id) },
            },
        });

        await db.Discount.update(
            {
                IsDeleted: true,
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: { $in: req.body.DiscountDataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Discount,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DiscountDataToDelete,
            req.body.DiscountDataToDelete.map((e) => e.Title).join(', ')
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: constants.DISCOUNT_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// assign discount to Student
exports.AssignDiscountToStudent = async function (req, res) {
    try {
        let dataToInsert = [];

        // delete old mapping entries
        await db.DiscountStudentMapping.destroy({
            where: {
                DiscountId: req.body.DiscountId,
            },
        });

        req.body.StudentIds.forEach((stuId) => {
            dataToInsert.push({
                DiscountId: req.body.DiscountId,
                StudentId: stuId,
            });
        });
        await db.DiscountStudentMapping.bulkCreate(dataToInsert);

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.DISCOUNT_STUDENT_ASSIGNED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all assigned student to discount
exports.GetAllAssignedStudentToDiscount = async function (req, res) {
    try {
        let responseData = await db.DiscountStudentMapping.findAndCountAll({
            where: {
                DiscountId: Number(req.params.discountId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('StudentIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.literal('StudentIdData.LastName'), 'StudentLastName'],
                ],
            },
            include: [
                {
                    model: db.Student,
                    as: 'StudentIdData',
                    attributes: [],
                },
            ],
        });

        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all assigned discount to student
exports.GetAllAssignedDiscountToStudent = async function (req, res) {
    try {
        let responseData = await db.DiscountStudentMapping.findAndCountAll({
            where: {
                StudentId: Number(req.params.studentId),
            },
            include: [
                {
                    model: db.Discount,
                    as: 'DiscountIdData',
                },
            ],
        });

        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Discount
exports.CheckCouponCode = async function (req, res) {
    try {
        let responseData = await db.Discount.findOne({
            where: {
                CouponCode: { $like: req.body.CouponCode },
                IsDeleted: false,
            },
        });

        if (!responseData) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Invalid Coupon Code',
            });
        }
        if (new Date(responseData.ExpireOn) <= new Date()) {
            return res.json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'Coupon Code expired!!!',
            });
        }

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
