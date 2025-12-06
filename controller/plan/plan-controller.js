const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const planModel = {
    Title: 'required',
};

// create, update and delete - Plan
exports.ManagePlan = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        // validate request data
        let { isValidate, validationError } = await validator(req.body, planModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Plan, ['Title'], {}, true, false);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        let objToManage = new Object({
            Title: req.body.Title,
            SubTitle: req.body.SubTitle,
            FeaturesJson: JSON.stringify(req.body.FeaturesJson),
            UserLimit: req.body.UserLimit,
            Price: req.body.Price,
            Day: req.body.Day,
            IsFreePlan: req.body.IsFreePlan ?? false,
            IsDefault: req.body.IsDefault ?? false,
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            // validate data before delete
            if (objToManage.IsDeleted) {
                // let errResponseData = await isAllowToDelete([req.body], res)
                // if (errResponseData.length > 0)
                //     return res.json({
                //         status: HttpStatusCode.MULTI_STATUS,
                //         data: errResponseData
                //     });
            }

            await db.Plan.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            // update plan mapping entries (user wise price)
            await updatePlanPriceMappingEntries(req.body.PlanPriceList, req.body.Id, objToManage.IsDeleted, res);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.PLAN_DELETED : constants.PLAN_UPDATED;
        }

        // it will create new record
        else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbPlan = await db.Plan.create(objToManage);

            // create plan mapping entries (user wise price)
            await createPlanPriceMappingEntries(req.body.PlanPriceList, dbPlan.Id, res);

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.PLAN_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Plan,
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
async function createPlanPriceMappingEntries(pricingData = [], planId, res) {
    try {
        let dataToInsert = pricingData.map(
            (e) =>
                new Object({
                    PlanId: planId,
                    UserLimit: e.UserLimit,
                    Price: e.Price,
                })
        );

        await db.PlanPrice.bulkCreate(dataToInsert);

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}
async function updatePlanPriceMappingEntries(pricingData = [], planId, isDelete, res) {
    try {
        // delete entries if any deleted
        let destroyCond = {
            PlanId: planId,
        };
        if (!isDelete) destroyCond.Id = { $notIn: pricingData.map((e) => e.Id) };
        await db.PlanPrice.destroy({
            where: destroyCond,
        });

        // create new if any
        let dataToCreate = pricingData.filter((e) => !e.Id);
        dataToCreate = dataToCreate.map(
            (e) =>
                new Object({
                    PlanId: planId,
                    UserLimit: e.UserLimit,
                    Price: e.Price,
                })
        );
        if (!isDelete) await db.PlanPrice.bulkCreate(dataToCreate);

        // update old entries
        let dataToUpdate = pricingData.filter((e) => e.Id);
        await dataToUpdate.forEach(async (ele) => {
            if (!isDelete) await db.PlanPrice.update(ele, { where: { Id: ele.Id } });
        });

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}
// eslint-disable-next-line no-unused-vars
async function isAllowToDelete(dataToDelete, res) {
    try {
        let errResponseData = [];
        // validate student
        let dbStudentConflict = await db.StudentAcademicYearMapping.findAll({
            where: {
                PlanId: { $in: dataToDelete.map((e) => e.Id) },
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
                    attributes: ['Id'],
                },
            ],
        });
        if (dbStudentConflict.length > 0)
            dbStudentConflict.forEach((student) => {
                errResponseData.push(
                    constants.ERR_STUDENT_ASSOCIATE_PLAN.replace(
                        'NAME',
                        `${student.dataValues.StudentFirstName} ${student.dataValues.StudentLastName}`
                    )
                );
            });

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}

// get all plans for listing and dropdown
exports.GetAllPlan = async function (req, res) {
    try {
        let responseData = await db.Plan.findAndCountAll({
            where: {
                IsDeleted: false,
            },
        });

        // get plan price
        let dbPlanPrice = await db.PlanPrice.findAll({
            where: { PlanId: { $in: responseData.rows.map((e) => e.Id) } },
        });

        // set price data
        responseData.rows.forEach((data) => {
            data.dataValues.PlanPriceList = dbPlanPrice.filter((e) => e.PlanId == data.Id);
            data.dataValues.FeaturesJson = JSON.parse(data.dataValues.FeaturesJson) ?? [];
        });

        auditLog.addAuditLogs(
            AuditModules.Plan,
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

// get all plans for listing and dropdown
exports.GetAllDefaultPlan = async function (req, res) {
    try {
        let responseData = await db.Plan.findAndCountAll({
            where: {
                IsDeleted: false,
            },
        });

        // get plan price
        let dbPlanPrice = await db.PlanPrice.findAll({
            where: { PlanId: { $in: responseData.rows.map((e) => e.Id) } },
        });

        // set price data
        let currentDate = await common.getDate();
        responseData.rows.forEach((data) => {
            data.dataValues.IsCurrentPlan = data.dataValues.Id == req.token.PlanId ? true : false;
            data.dataValues.IsPlanExpire = currentDate > req.token.PlanExpireOn ? true : false;
            data.dataValues.PlanPriceList = dbPlanPrice.filter((e) => e.PlanId == data.Id);
            data.dataValues.FeaturesJson = JSON.parse(data.dataValues.FeaturesJson) ?? [];
            if (req.query.user) {
                let planPriceObj = dbPlanPrice.find((e) => e.PlanId == data.Id && e.UserLimit == Number(req.query.user));
                data.dataValues.PlanPrice = planPriceObj ? planPriceObj.Price : null;
            }
        });

        auditLog.addAuditLogs(
            AuditModules.Plan,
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

// get all plans for website
exports.GetAllPlanForWebsite = async function (req, res) {
    try {
        let responseData = await db.Plan.findAndCountAll({
            where: {
                IsDeleted: false,
            },
        });

        // get plan price
        let dbPlanPrice = await db.PlanPrice.findAll({
            where: { PlanId: { $in: responseData.rows.map((e) => e.Id) } },
        });

        // set price data
        responseData.rows.forEach((data) => {
            data.dataValues.PlanPriceList = dbPlanPrice.filter((e) => e.PlanId == data.Id);
            data.dataValues.FeaturesJson = JSON.parse(data.dataValues.FeaturesJson) ?? [];
        });

        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Plan by Id for edit
exports.GetPlanById = async function (req, res) {
    try {
        let responseData = await db.Plan.findOne({
            where: {
                Id: Number(req.params.id),
            },
        });

        // get plan price
        responseData.dataValues.PlanPriceList = await db.PlanPrice.findAll({
            where: { PlanId: responseData.Id },
        });
        (responseData.dataValues.FeaturesJson = JSON.parse(responseData.dataValues.FeaturesJson)),
            auditLog.addAuditLogs(
                AuditModules.Plan,
                enums.AuditAction.Viewed.key,
                req.token.UserId,
                req.token.BranchId,
                req.token.FirstName + ' ' + req.token.LastName,
                responseData.dataValues,
                responseData.dataValues.Name,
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
