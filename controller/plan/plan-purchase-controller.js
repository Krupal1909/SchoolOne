const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const shortid = require('shortid');
const Razorpay = require('razorpay');
const CryptoJS = require('crypto-js');

const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const instituteController = require('../institute/institute-controller.js');
const razorpay = new Razorpay({
    key_id: constants.RAZORPAY_API_KEY,
    key_secret: constants.RAZORPAY_API_KEY_SECRET,
});

const purchaseFreePlanModel = {
    PlanId: 'required',
    InstituteName: 'required',
    InstituteEmail: 'required',
};

const planCreateOrderModel = {
    PlanId: 'required',
    PlanPriceId: 'required',
};

const planSuccessOrderModel = {
    OrderId: 'required',
    PaymentId: 'required',
    RazorpaySignature: 'required',
    PlanPurchaseHistoryId: 'required',
    InstituteName: 'required',
    InstituteEmail: 'required',
};

// purchase free plan
exports.PurchaseFreePlan = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, purchaseFreePlanModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // get plan details
        let dbPlan = await db.Plan.findOne({ where: { Id: req.body.PlanId } });
        if (!dbPlan || !dbPlan.IsFreePlan)
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });

        // validate user for free plan
        let dbPlanPurchased;
        let currentDate = await common.getDate();
        let dbInstitute = await db.Institute.findAll({
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    where: { Email: req.body.InstituteEmail },
                },
            ],
        });
        if (dbInstitute.length > 0)
            dbPlanPurchased = await db.PlanPurchaseHistory.findOne({
                where: {
                    InstituteId: { $in: dbInstitute.map((e) => e.Id) },
                    IsDeleted: false,
                },
            });
        if (dbPlanPurchased)
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_FREE_PLAN_ALREADY_USED,
            });

        // create Institute
        let instituteObj = {
            Name: req.body.InstituteName,
            FirstName: req.body.InstituteName,
            Email: req.body.InstituteEmail,
            ContactNumber: req.body.InstituteContactNumber,
            AddressLine1: req.body.InstituteAddress,
            PlanId: dbPlan.Id,
            UserRoleId: enums.UserRole.Institute.value,
            PlanExpireOn: await common.addDaysSetHours(dbPlan.Day, currentDate),
            HasMultiBranch: true,
        };
        let createInstituteResponse = await instituteController.createInstitute(instituteObj, instituteObj, {});
        if (createInstituteResponse.status != HttpStatusCode.OK)
            return res.json({
                status: createInstituteResponse.status,
                data: createInstituteResponse.data,
            });

        // create Plan Purchase History
        await db.PlanPurchaseHistory.create({
            PlanId: req.body.PlanId,
            InstituteId: createInstituteResponse.data.Id,
            PurchasedOn: currentDate,
            ExpireOn: await common.addDaysSetHours(dbPlan.Day, currentDate),
            Status: 'Active',
            Amount: 0,
            AmountPaid: 0,
            CreatedOn: currentDate,
        });

        return res.json({
            status: HttpStatusCode.OK,
            data: constants.FREE_PLAN_ACTIVATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Plan Razorpay Create Order
exports.PlanRazorpayCreateOrder = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, planCreateOrderModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // get plan details
        let dbPlan = await db.Plan.findOne({ where: { Id: req.body.PlanId } });
        if (!dbPlan || dbPlan.IsFreePlan)
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        let dbPlanPrice = await db.PlanPrice.findOne({ where: { Id: req.body.PlanPriceId, PlanId: req.body.PlanId } });
        if (!dbPlanPrice)
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });

        // create razorpay order
        let options = {
            amount: dbPlanPrice.Price * 100,
            currency: constants.RAZORPAY_CURRENCY_INR,
            receipt: shortid.generate(),
        };
        let response = await razorpay.orders.create(options);
        response.RazorpayApiKey = constants.RAZORPAY_API_KEY;

        // create Plan Purchase History
        let currentDate = await common.getDate();
        let dbPlanPurchaseHistory = await db.PlanPurchaseHistory.create({
            PlanId: req.body.PlanId,
            PlanPriceId: req.body.PlanPriceId,
            Amount: dbPlanPrice.Price,
            Status: 'Pending',
            PaymentMethod: 'Online',
            PaymentStatus: response.status,
            OrderId: response.id,
            Receipt: response.receipt,
            AmountPaid: response.amount_paid,
            CreatedOn: currentDate,
        });
        response.PlanId = req.body.PlanId;
        response.PlanPriceId = req.body.PlanPriceId;
        response.PlanPurchaseHistoryId = dbPlanPurchaseHistory.Id;

        return res.json({
            message: constants.PLAN_RAZORPAY_ORDER_CREATED,
            data: response,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Plan Razorpay Order Success
exports.PlanRazorpayOrderSuccess = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, planSuccessOrderModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // validate razorpay related data
        const hmacDigest = CryptoJS.HmacSHA256(req.body.OrderId + '|' + req.body.PaymentId, constants.RAZORPAY_API_KEY_SECRET);
        if (hmacDigest.toString() != req.body.RazorpaySignature)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                message: constants.INVALID_REQ_DATA,
            });

        // get plan payment history data
        let dbPlanPurchaseHistory = await db.PlanPurchaseHistory.findOne({
            where: { Id: req.body.PlanPurchaseHistoryId },
            attributes: {
                include: [[Sequelize.literal('PlanIdData.Day'), 'Day']],
            },
            include: [
                {
                    model: db.Plan,
                    as: 'PlanIdData',
                    attributes: [],
                },
            ],
        });
        if (!dbPlanPurchaseHistory)
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });

        // create Institute
        let currentDate = await common.getDate();
        let instituteObj = {
            Name: req.body.InstituteName,
            FirstName: req.body.InstituteName,
            Email: req.body.InstituteEmail,
            ContactNumber: req.body.InstituteContactNumber,
            AddressLine1: req.body.InstituteAddress,
            PlanId: dbPlanPurchaseHistory.PlanId,
            PlanPriceId: dbPlanPurchaseHistory.PlanPriceId,
            UserRoleId: enums.UserRole.Institute.value,
            PlanExpireOn: await common.addDaysSetHours(dbPlanPurchaseHistory.dataValues.Day, currentDate),
            HasMultiBranch: true,
        };
        let createInstituteResponse = await instituteController.createInstitute(instituteObj, instituteObj, {});
        if (createInstituteResponse.status != HttpStatusCode.OK)
            return res.json({
                status: createInstituteResponse.status,
                data: createInstituteResponse.data,
            });

        // update plan purchase history
        await db.PlanPurchaseHistory.update(
            {
                InstituteId: createInstituteResponse.data.Id,
                PurchasedOn: currentDate,
                ExpireOn: await common.addDaysSetHours(dbPlanPurchaseHistory.dataValues.Day, currentDate),
                Status: 'Active',
                PaymentStatus: 'paid',
                OrderId: req.body.OrderId,
                PaymentId: req.body.PaymentId,
                PaymentSignature: req.body.RazorpaySignature,
                AmountPaid: dbPlanPurchaseHistory.Amount,
                UpdatedOn: currentDate,
            },
            {
                where: {
                    Id: req.body.PlanPurchaseHistoryId,
                },
            }
        );
        return res.json({
            message: constants.PLAN_RAZORPAY_PAYMENT_SUCCESS,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Plan Razorpay Order or Payment Failed
exports.PlanRazorpayOrderFailed = async function (req, res) {
    try {
        await db.PlanPurchaseHistory.update(
            {
                PaymentStatus: 'failed',
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: req.body.PlanPurchaseHistoryId,
                },
            }
        );

        return res.json({
            message: constants.PLAN_RAZORPAY_PAYMENT_FAILED,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all plan payment history
exports.GetAllPlanPurchaseHistory = async function (req, res) {
    try {
        let responseData = await db.PlanPurchaseHistory.findAndCountAll({
            where: {
                IsDeleted: false,
            },
            attributes: {
                include: [[Sequelize.literal('InstituteIdData.Name'), 'InstituteName']],
            },
            include: [
                {
                    model: db.Plan,
                    as: 'PlanIdData',
                },
                {
                    model: db.PlanPrice,
                    as: 'PlanPriceIdData',
                },
                {
                    model: db.Institute,
                    as: 'InstituteIdData',
                    attributes: [],
                },
            ],
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get calculation on upgrade plan
exports.GetUpgradePlanCalculation = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        let responseData = await calculateUpgradePlan(req, res);
        return res.json({
            message: responseData.status,
            data: responseData.data,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function calculateUpgradePlan(req,res) {
    try {
        let responseData = {};
        let currentDate = await common.getDate();
        currentDate = await common.addDaysSetHours(0, currentDate, 0, 0, 0);
        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: req.token.InstituteId,
            },
        });
        let planPurchased = await db.PlanPurchaseHistory.findOne({
            where: {
                InstituteId: req.token.InstituteId,
                PaymentStatus: 'paid',
                PlanId: dbInstitute.PlanId,
                PlanPriceId: dbInstitute.PlanPriceId,
            },
        });
        if (!planPurchased || new Date(dbInstitute.PlanExpireOn) < currentDate)
            return {
                status: HttpStatusCode.OK,
                data: null,
            };

        dbInstitute.PlanExpireOn = await common.addDaysSetHours(0, new Date(dbInstitute.PlanExpireOn), 0, 0, 0);
        planPurchased.dataValues.PurchasedOn = await common.addDaysSetHours(0, planPurchased.dataValues.PurchasedOn, 0, 0, 0);

        // get discount details
        let totalDays = Math.ceil(
            Math.abs(
                (await common.addDaysSetHours(0, new Date(dbInstitute.PlanExpireOn), 0, 0, 0)) -
                    (await common.addDaysSetHours(0, planPurchased.dataValues.PurchasedOn, 0, 0, 0))
            ) /
                (1000 * 60 * 60 * 24)
        );
        responseData.RemainingDays = Math.ceil(
            Math.abs(
                (await common.addDaysSetHours(0, new Date(dbInstitute.PlanExpireOn), 0, 0, 0)) -
                    (await common.addDaysSetHours(1, currentDate, 0, 0, 0))
            ) /
                (1000 * 60 * 60 * 24)
        );
        let daysPercentage = (responseData.RemainingDays / totalDays) * 100;
        responseData.AmountDiscounted = await common.getPercentage(daysPercentage, planPurchased.AmountPaid);
        return {
            status: HttpStatusCode.OK,
            data: responseData,
        };
    } catch (error) {
        return {
            status: HttpStatusCode.CONFLICT,
            data: constants.ERR_PLAN_CALCULATE_UPGRADE_PLAN,
        };
    }
}

// Upgrade lan Razorpay Create Order
exports.UpgradePlanRazorpayCreateOrder = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, planCreateOrderModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // calculate current plan discount
        // let tokenData = await common.getTokenData(req);
        let calculateResponse = await calculateUpgradePlan(req, res);
        if (calculateResponse.status != HttpStatusCode.OK)
            return res.json({
                message: calculateResponse.status,
                data: calculateResponse.data,
            });

        // get plan details
        let dbPlan = await db.Plan.findOne({ where: { Id: req.body.PlanId } });
        if (!dbPlan || dbPlan.IsFreePlan)
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        let dbPlanPrice = await db.PlanPrice.findOne({ where: { Id: req.body.PlanPriceId, PlanId: req.body.PlanId } });
        if (!dbPlanPrice)
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });

        // create razorpay order
        if (calculateResponse.data) dbPlanPrice.Price = dbPlanPrice.Price - parseInt(calculateResponse.data.AmountDiscounted);
        if (dbPlanPrice.Price <= 0) dbPlanPrice.Price = 1;
        let options = {
            amount: dbPlanPrice.Price * 100,
            currency: constants.RAZORPAY_CURRENCY_INR,
            receipt: shortid.generate(),
        };
        let response = await razorpay.orders.create(options);
        response.RazorpayApiKey = constants.RAZORPAY_API_KEY;

        // create Plan Purchase History
        let currentDate = await common.getDate();
        let dbPlanPurchaseHistory = await db.PlanPurchaseHistory.create({
            PlanId: req.body.PlanId,
            PlanPriceId: req.body.PlanPriceId,
            Amount: dbPlanPrice.Price,
            Discount: parseInt(calculateResponse.data.AmountDiscounted),
            Status: 'Pending',
            PaymentMethod: 'Online',
            PaymentStatus: response.status,
            OrderId: response.id,
            Receipt: response.receipt,
            AmountPaid: response.amount_paid,
            CreatedOn: await common.addDaysSetHours(0, currentDate, 0, 0, 0),
        });
        response.PlanId = req.body.PlanId;
        response.PlanPriceId = req.body.PlanPriceId;
        response.PlanPurchaseHistoryId = dbPlanPurchaseHistory.Id;

        return res.json({
            message: constants.PLAN_RAZORPAY_ORDER_CREATED,
            data: response,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Upgrade Plan Razorpay Order Success
exports.UpgradePlanRazorpayOrderSuccess = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, planSuccessOrderModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // validate razorpay related data
        // const hmacDigest = CryptoJS.HmacSHA256(req.body.OrderId + "|" + req.body.PaymentId, constants.RAZORPAY_API_KEY_SECRET);
        // if (hmacDigest.toString() != req.body.RazorpaySignature)
        //     return res.json({
        //         status: HttpStatusCode.UNPROCESSABLE_ENTITY,
        //         message: constants.INVALID_REQ_DATA
        //     })

        // get plan payment history data
        let dbPlanPurchaseHistory = await db.PlanPurchaseHistory.findOne({
            where: { Id: req.body.PlanPurchaseHistoryId },
            attributes: {
                include: [[Sequelize.literal('PlanIdData.Day'), 'Day']],
            },
            include: [
                {
                    model: db.Plan,
                    as: 'PlanIdData',
                    attributes: [],
                },
            ],
        });
        if (!dbPlanPurchaseHistory)
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });

        // update Institute
        // let tokenData = await common.getTokenData(req);
        let currentDate = await common.getDate();
        currentDate = await common.addDaysSetHours(0, currentDate, 0, 0, 0);
        await db.Institute.update(
            {
                PlanId: dbPlanPurchaseHistory.PlanId,
                PlanPriceId: dbPlanPurchaseHistory.PlanPriceId,
                PlanExpireOn: await common.addDaysSetHours(dbPlanPurchaseHistory.dataValues.Day, currentDate, 0, 0, 0),
            },
            {
                where: {
                    Id: req.token.InstituteId,
                },
            }
        );

        // update plan purchase history
        await db.PlanPurchaseHistory.update(
            {
                InstituteId:  req.token.InstituteId,
                PurchasedOn: currentDate,
                ExpireOn: await common.addDaysSetHours(dbPlanPurchaseHistory.dataValues.Day, currentDate, 0, 0, 0),
                Status: 'Active',
                PaymentStatus: 'paid',
                OrderId: req.body.OrderId,
                PaymentId: req.body.PaymentId,
                PaymentSignature: req.body.RazorpaySignature,
                AmountPaid: dbPlanPurchaseHistory.Amount,
                UpdatedOn: currentDate,
            },
            {
                where: {
                    Id: req.body.PlanPurchaseHistoryId,
                },
            }
        );
        return res.json({
            message: constants.PLAN_PLAN_UPGRADE,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Upgrade Plan Razorpay Order or Payment Failed
exports.UpgradePlanRazorpayOrderFailed = async function (req, res) {
    try {
        await db.PlanPurchaseHistory.update(
            {
                PaymentStatus: 'failed',
                UpdatedOn: await common.getDate(),
            },
            {
                where: {
                    Id: req.body.PlanPurchaseHistoryId,
                },
            }
        );

        return res.json({
            message: constants.PLAN_RAZORPAY_PAYMENT_FAILED,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
