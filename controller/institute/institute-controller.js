const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const fs = require('fs');
const puppeteer = require('puppeteer');
const handlebars = require('handlebars');

const config = require('../../config.json');
const db = require('../../models');
const enums = require('../../enum');
const constants = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const userController = require('../user/user-controller.js');
const branchController = require('../branch/branch-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const instituteModel = {
    Name: 'required',
};

const academicYearModel = {
    'AcademicYear.Title': 'required|string',
    'AcademicYear.Code': 'required|string',
    'AcademicYear.StartDate': 'required|date',
    'AcademicYear.EndDate': 'required|date',
};

const razorPayCredentialsModel = {
    APIKey: 'required',
    APISecret: 'required',
    WebhookSecret: 'required',
    MerchantId: 'required',
    InstituteId: 'required',
};

// create, update and delete - Institute
async function ManageInstitute(req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        var IsOpenAPI = false;
        req.body.IsOpenAPI = false;
        req.body.HasMultiBranch = false;
        let InstituteId = req.body.Id;

        if (['/public/manageInstitute', '/public/manageInstituteV2'].includes(req.originalUrl)) {
            IsOpenAPI = true;
            req.body.IsOpenAPI = true;
            let headerSignature = req.headers[config.SignatureKey];

            if (!headerSignature) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.FORBIDDEN).json({
                    data: 'No signature provided!',
                    status: HttpStatusCode.FORBIDDEN,
                });
            }
            const digestData = req.body.Name || 'EDUWITY';
            let isValidRequest = common.verifyHmacDigest(digestData, headerSignature, process.env.PrivateKey);

            if (!isValidRequest) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    status: HttpStatusCode.UNAUTHORIZED,
                    data: 'Invalid request signature.',
                });
            }

            if (req.originalUrl === '/public/manageInstitute') {
                // validate request data for academic year data
                let { isValidate, validationError } = await validator(req.body, academicYearModel);
                if (!isValidate) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                        data: validationError,
                    });
                }
            }
        }

        // validate request data
        let { isValidate, validationError } = await validator(req.body, instituteModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Institute, ['Name'], {}, true, false);
        if (isDuplicate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.CONFLICT).json({
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_ENTITY_DUPLICATION,
            });
        }
        const { FirstName, LastName } = await GetInstituteUserName(req.body.Name);
        // create object from request data
        req.body.FirstName = FirstName;
        req.body.LastName = LastName;
        req.body.UserRoleId = enums.UserRole.Institute.value;
        if (!req.token) req.token = { InstituteName: req.body.Name };
        if (req?.body?.Password) {
            req.body.IsAgreeToTerms = true;
            req.body.Status = enums.UserStatus.Activated.value;
        }

        var dbPlanPrice;
        if (!req.body.PlanId) {
            dbPlanPrice = await db.PlanPrice.findOne({
                order: [['PlanId', 'DESC']],
                include: [
                    {
                        model: db.Plan,
                        where: {
                            Title: 'Premium',
                        },
                    },
                ],
                raw: true,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Logo: req.body?.Logo ? req.body?.Logo : null,
            Icon: req.body?.Icon ? req.body?.Icon : null,
            HasMultiBranch: req.body.HasMultiBranch,
            PlanId: req.body.PlanId || dbPlanPrice.PlanId || 4,
            PlanPriceId: req.body.PlanPriceId || dbPlanPrice.Id || 9,
            PlanExpireOn: req.body.PlanExpireOn ? new Date(req.body.PlanExpireOn) : await common.addDaysSetHours(365),
            PaymentMethod: req.body.PaymentMethod || 'Cash',
            IsSsp: req.body.IsSsp,
            IsWhatsAppNotification: req.body.IsWhatsAppNotification,
            AffiliationNo: req.body.AffiliationNo,
            BankAccountNumber: req.body?.BankAccountNumber ? req.body?.BankAccountNumber : null,
            BankIfscCode: req.body?.BankIfscCode ? req.body?.BankIfscCode : null,
            BankName: req.body?.BankName ? req.body?.BankName : null,
            ClientId: req.body?.ClientId ? req.body?.ClientId : null,
            Block: req.body.Block,
            District: req.body.District,
            PspCode: req.body.PspCode,
            UdiseCode: req.body.UdiseCode,
            EnableOnlineFees: req.body.EnableOnlineFees,
            // EnableJodo: req.body.EnableJodo,
            // CollectorCode: req.body.EnableJodo == true ?  req.body.CollectorCode : null,
            // JodoBaseURL: req.body.EnableJodo == true ?  req.body.JodoBaseURL : null,
            // JodoAuthURL: req.body.EnableJodo == true ?  req.body.JodoAuthURL : null,
            // JodoAuthHeader: req.body.EnableJodo == true ?  req.body.JodoAuthHeader : null,
            // JodoKey: req.body.EnableJodo == true ?  req.body.JodoKey : null,
            // JodoSecret: req.body.EnableJodo == true ?  req.body.JodoSecret:null,
            Website: req.body.Website,
            Email: req.body.Email,
            Mobile: req.body?.Mobile || req.body?.ContactNumber || null,
            Address: req.body?.Address || req.body?.AddressLine1 || null,
            Image: req.body.Image ? JSON.stringify(req.body.Image) : null,
            CurrencySymbol: req.body.CurrencySymbol,
            Country: req.body.Country ? req.body.Country : null,
            BackgroundImage: req.body.BackgroundImage ? JSON.stringify(req.body.BackgroundImage) : null,
            ICardDesign: req.body.ICardDesign,
        });

        // it will update existing record
        let resMes, auditAction, userName;
        if (req.body.Id) {
            const dbInstitute = await db.Institute.findOne({
                where: {
                    IsDeleted: false,
                    Id: req.body.Id,
                },
            });

            if (!dbInstitute) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: constants.ERR_INSTITUTE_NOT_FOUND,
                });
            }
            if (dbInstitute) {
                req.body.UserProfileId = dbInstitute.UserProfileId;
                req.body.UserId = dbInstitute.UserId;
                if (!req.body.BackgroundImage) {
                    objToManage.BackgroundImage = dbInstitute.BackgroundImage;
                }
            }
            let updateInstituteResponse = await updateInstitute(objToManage, req.body, req.token, transaction);
            if (updateInstituteResponse.status != HttpStatusCode.OK) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: updateInstituteResponse.status,
                    data: updateInstituteResponse.data,
                });
            }

            if (req.body.IsDeleted == true) {
                // todo - add below method
                // await common.deleteAllInstituteRelatedData(req.body, res)
            }

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? constants.INSTITUTE_DELETED : constants.INSTITUTE_UPDATED;
        }

        // it will create new record
        else {
            let createInstituteResponse = await createInstitute(objToManage, req.body, req.token, transaction);
            if (createInstituteResponse.status != HttpStatusCode.OK) {
                await common.rollbackTransaction(transaction);
                return res.status(createInstituteResponse.status).json({
                    status: createInstituteResponse.status,
                    data: createInstituteResponse.data,
                });
            }

            InstituteId = createInstituteResponse.data.Id;
            if (IsOpenAPI && req.originalUrl === '/public/manageInstitute')
                await createAcademicYear(
                    req.body.AcademicYear,
                    createInstituteResponse.data,
                    createInstituteResponse.branchData,
                    transaction
                );

            auditAction = enums.AuditAction.Created.key;
            resMes = constants.INSTITUTE_CREATED;
            const dbUser = await db.User.findOne({
                where: {
                    Id: createInstituteResponse?.data?.UserId,
                    IsDeleted: false,
                },
                transaction,
            });
            userName = dbUser.Username;

            if (req.originalUrl === '/public/manageInstitute') {
                var dateTime = Date.now();
                var digestData = `${req.body.Name || 'EDUWITY'}${dateTime}${process.env.GlobalServerId}`;
                let headerSignature = common.generateHmacDigest(digestData, process.env.PrivateKey);
                var instituteData = {
                    name: req.body.Name,
                    logo: req.body?.Logo ? req.body?.Logo : null,
                    Icon: req.body?.Icon ? req.body?.Icon : null,
                    isActive: true,
                    email: req.body.Email ? req.body.Email : null,
                    mobile: req.body?.Mobile || req.body?.ContactNumber || null,
                    country: req.body.Country ? req.body.Country : null,
                    countryCode: req.body.CountryCode ? req.body.CountryCode : null,
                    serverId: process.env.GlobalServerId,
                    clientName: req.body.Name ? req.body.Name : null,
                    userName: userName,
                    instituteId: InstituteId,
                    createNewInstitute: 0,
                    date: dateTime,
                    ICardDesign: req.body.ICardDesign,
                };

                const response = await common.axiosRequest({
                    url: `${process.env.SuperPanelBackendURL}/api/v1/public/institute`,
                    method: 'POST',
                    data: instituteData,
                    headers: {
                        'Content-Type': 'application/json',
                        'x-eduwity-signature': `${headerSignature}`,
                    },
                });

                if (response.status !== HttpStatusCode.OK) {
                    await common.rollbackTransaction(transaction);
                    return res.status(response.status).json({ message: response?.data?.message || response.message });
                }

                await db.Institute.update(
                    {
                        ClientId: response.data.clientId,
                    },
                    {
                        where: {
                            Id: InstituteId,
                        },
                        transaction,
                    }
                );
            }
        }

        auditLog.addAuditLogs(
            AuditModules.Institute,
            auditAction,
            req?.token?.UserId,
            req?.token?.BranchId,
            req?.token?.FirstName + ' ' + req?.token?.LastName,
            objToManage,
            objToManage.Name
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
            userName: userName,
            InstituteId,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
}

async function GetInstituteUserName(str) {
    const splitStr = str.split(' ');

    var FirstName = '',
        LastName = '';
    if (splitStr.length > 1) {
        FirstName = splitStr.splice(0, Math.round(splitStr.length / 2)).join(' ');
        LastName = splitStr.join(' ');
    } else {
        FirstName = str;
        LastName = 'User';
    }

    return { FirstName, LastName };
}

async function createAcademicYear(data, dbInstitute, dbBranch, transaction) {
    const objToCreate = {
        Title: data.Title,
        Code: data.Code,
        StartDate: data.StartDate,
        EndDate: data.EndDate,
        BranchId: Number(dbBranch.Id),
        Priority: 1,
        IsDefault: true,
        CreatedBy: dbInstitute.UserId,
        CreatedOn: await common.getDate(),
    };

    await db.AcademicYear.create(objToCreate, { transaction });
}

// create institute
async function createInstitute(objToManage, userData, tokenData = {}, transaction = null) {
    try {
        //create user tables
        objToManage.BranchCount = 0;
        let userCreated = await userController.createUser(userData, tokenData, transaction);
        if (userCreated.status == HttpStatusCode.OK) {
            objToManage.UserProfileId = userCreated.data.UserProfileId;
            objToManage.UserId = userCreated.data.UserId;
        } else {
            return {
                status: userCreated.status,
                data: userCreated.data,
            };
        }

        objToManage.CreatedBy = tokenData.UserId;
        objToManage.CreatedOn = await common.getDate();
        objToManage.ReferralCode = Math.random().toString(36).slice(-8);

        let instituteCreated = await db.Institute.create(objToManage, { transaction });
        objToManage.Id = instituteCreated.Id;

        // create plan purchase history
        if (objToManage.PlanId) await createPlanPurchaseHistory(objToManage, transaction);

        var branchCreated;
        // create default branch
        if (objToManage.HasMultiBranch == false) {
            objToManage.IsDefault = true;
            objToManage.InstituteId = instituteCreated.Id;
            userData.UserRoleId = enums.UserRole.Branch.value;
            // to prevent from send email of default branch
            delete userData.Email;
            delete objToManage.Id;
            const createBranchRes = await branchController.createBranch(objToManage, userData, tokenData, true, transaction);
            if (createBranchRes.status != HttpStatusCode.OK) {
                return {
                    status: userCreated.status,
                    data: userCreated.data,
                };
            }
            branchCreated = createBranchRes.data;
        }
        return {
            status: HttpStatusCode.OK,
            data: instituteCreated,
            branchData: branchCreated,
        };
    } catch (error) {
        return {
            status: HttpStatusCode.INTERNAL_SERVER_ERROR,
            data: error.message,
        };
    }
}

// update institute
async function updateInstitute(objToManage, userData, tokenData, isDefaultBranch = false, transaction = null) {
    try {
        //update user tables
        let userUpdated = await userController.updateUser(userData, tokenData, transaction);
        if (userUpdated.status != HttpStatusCode.OK) {
            return {
                status: userUpdated.status,
                data: userUpdated.data,
            };
        }

        objToManage.UpdatedBy = tokenData?.UserId;
        objToManage.UpdatedOn = await common.getDate();
        objToManage.IsDeleted = userData.IsDeleted == true ? true : false;
        // validate data before delete
        if (objToManage.IsDeleted) {
            let errResponseData = await isAllowToDelete(userData, transaction);
            if (errResponseData.length > 0)
                return {
                    status: HttpStatusCode.MULTI_STATUS,
                    data: errResponseData,
                };
            await userController.deleteUser(userData, tokenData, transaction);
        }

        await db.Institute.update(objToManage, {
            where: {
                Id: userData.Id,
            },
            transaction,
        });

        return {
            status: HttpStatusCode.OK,
        };
    } catch (error) {
        common.throwException(error);
        throw error;
    }
}

async function isAllowToDelete(reqBody, transaction) {
    try {
        let errResponseData = [];
        // find branch associated with institute
        let dbBranches = db.Branch.findAll({
            where: {
                IsDeleted: false,
                InstituteId: reqBody.Id,
            },
            transaction,
        });
        if (dbBranches.length > 0)
            await dbBranches.forEach(async (branch) => {
                if (branch.IsDefault != true)
                    errResponseData.push(constants.ERR_INSTITUTE_ASSOCIATE_BRANCH.replace('BRANCH_NAME', branch.dataValues.Name));
                else await common.deleteAllBranchRelatedData(branch.Id, transaction);
            });
        return errResponseData;
    } catch (error) {
        return {
            status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        };
    }
}

async function createPlanPurchaseHistory(data, transaction) {
    try {
        let currentDate = await common.getDate();
        let planPurchaseHistoryObj = {
            PlanId: data.PlanId,
            PlanPriceId: data.PlanPriceId,
            InstituteId: data.Id,
            PurchasedOn: currentDate,
            ExpireOn: data.PlanExpireOn,
            Status: 'Active',
            Amount: 0,
            AmountPaid: 0,
            PaymentMethod: data.PaymentMethod,
            CreatedBy: data.CreatedBy,
            CreatedOn: currentDate,
        };

        // get plan data
        let dbPlan = await db.Plan.findOne({ where: { Id: data.PlanId }, transaction });
        if (!dbPlan.IsFreePlan) {
            let dbPlanPrice = await db.PlanPrice.findOne({ where: { Id: data.PlanPriceId }, transaction });
            planPurchaseHistoryObj.Amount = dbPlanPrice.Price;
            planPurchaseHistoryObj.AmountPaid = dbPlanPrice.Price;
            // planPurchaseHistoryObj.Amount = 0;
            // planPurchaseHistoryObj.AmountPaid = 0;
            planPurchaseHistoryObj.PaymentStatus = 'paid';
        }

        // create plan purchase history
        await db.PlanPurchaseHistory.create(planPurchaseHistoryObj, { transaction });

        return true;
    } catch (error) {
        return {
            status: HttpStatusCode.INTERNAL_SERVER_ERROR,
        };
    }
}

// get all Institute
async function GetAllInstitute(req, res) {
    try {
        if (req.originalUrl === '/public/getAllInstitute') {
            let headerSignature = req.headers[config.SignatureKey];
            if (!headerSignature) {
                return res.status(HttpStatusCode.FORBIDDEN).json({
                    data: 'No signature provided!',
                    status: HttpStatusCode.FORBIDDEN,
                });
            }
            const digestData = req.query.ServerId || 'EDUWITY';
            let isValidRequest = common.verifyHmacDigest(digestData, headerSignature, process.env.PrivateKey);

            if (!isValidRequest) {
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    status: HttpStatusCode.UNAUTHORIZED,
                    data: 'Invalid request signature.',
                });
            }
        }
        let responseData = await db.Institute.findAndCountAll({
            where: {
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        // auditLog.addAuditLogs(
        //     AuditModules.Institute,
        //     enums.AuditAction.Visited.key,
        //     req.token.UserId,
        //     req.token.BranchId,
        //     req.token.FirstName + ' ' + req.token.LastName,
        //     null,
        //     null,
        //     false
        // );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

// get Institute by Id for edit
async function GetInstituteById(req, res) {
    try {
        if (req.originalUrl === '/public/getInstituteById') {
            let headerSignature = req.headers[config.SignatureKey];
            if (!headerSignature) {
                return res.status(HttpStatusCode.FORBIDDEN).json({
                    data: 'No signature provided!',
                    status: HttpStatusCode.FORBIDDEN,
                });
            }
            const digestData = req.query.Name || 'EDUWITY';
            let isValidRequest = common.verifyHmacDigest(digestData, headerSignature, process.env.PrivateKey);

            if (!isValidRequest) {
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    status: HttpStatusCode.UNAUTHORIZED,
                    data: 'Invalid request signature.',
                });
            }
        }

        let responseData = await db.Institute.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
            ],
        });

        responseData.Image = JSON.parse(responseData.Image);
        responseData.BackgroundImage = JSON.parse(responseData.BackgroundImage);

        // get plan purchase history
        let dbPlanPurchase = await db.PlanPurchaseHistory.findOne({
            where: {
                InstituteId: responseData.Id,
                PlanId: responseData.PlanId,
                PlanPriceId: responseData.PlanPriceId,
            },
        });

        // auditLog.addAuditLogs(
        //     AuditModules.Institute,
        //     enums.AuditAction.Viewed.key,
        //     req.token.UserId,
        //     req.token.BranchId,
        //     req.token.FirstName + ' ' + req.token.LastName,
        //     responseData.dataValues,
        //     responseData.dataValues.Name,
        //     false
        // );
        return res.json({
            status: HttpStatusCode.OK,
            data: { ...responseData.dataValues, PaymentMethod: dbPlanPurchase ? dbPlanPurchase.PaymentMethod : null },
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

// get Institute by Id for edit
async function GetInstitutePlan(req, res) {
    try {
        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('PlanIdData.Title'), 'PlanTitle'],
                    [Sequelize.literal('PlanIdData.SubTitle'), 'PlanSubTitle'],
                    [Sequelize.literal('PlanIdData.IsFreePlan'), 'IsFreePlan'],
                    [Sequelize.literal('PlanIdData.IsDefault'), 'IsDefault'],
                ],
            },
            include: [
                {
                    model: db.Plan,
                    as: 'PlanIdData',
                    attributes: [],
                },
            ],
        });
        let responseData = {};
        responseData.PlanTitle = dbInstitute.dataValues.PlanTitle;
        responseData.PlanSubTitle = dbInstitute.dataValues.PlanSubTitle;
        responseData.IsFreePlan = dbInstitute.dataValues.IsFreePlan;
        responseData.IsDefault = dbInstitute.dataValues.IsDefault;

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

//! NOT USING
// create - Institute
async function CreateInstitute(req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, instituteModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Institute, ['Name'], {}, true, false);
        if (isDuplicate)
            return res.json({
                status: 201,
                data: constants.ERR_ENTITY_DUPLICATION,
            });

        // create object from request data
        req.body.FirstName = req.body.Name;
        req.body.UserRoleId = enums.UserRole.Institute.value;
        let objToManage = new Object({
            Name: req.body.Name,
            Logo: req.body.Logo,
            HasMultiBranch: req.body.HasMultiBranch ?? false,
            PlanId: req.body.PlanId,
            PlanPriceId: req.body.PlanPriceId,
            PlanExpireOn: req.body.PlanExpireOn ? new Date(req.body.PlanExpireOn) : null,
            PaymentMethod: req.body.PaymentMethod,
            IsSsp: req.body.IsSsp,
            Username: req.body.Username,
            Password: req.body.Password,
        });

        let createInstituteResponse = await createInstitute(objToManage, req.body, req.token);
        if (createInstituteResponse.status != HttpStatusCode.OK)
            return res.json({
                status: createInstituteResponse.status,
                data: createInstituteResponse.data,
            });

        // eslint-disable-next-line no-unused-vars
        let auditAction = enums.AuditAction.Created.key;
        let resMes = constants.INSTITUTE_CREATED;

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

// Download invoice
async function DownloadInstituteInvoice(req, res) {
    let page, browser;
    try {
        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                ],
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
            ],
        });

        if (!dbInstitute) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }

        let dataToReplace = {};
        dataToReplace.InstituteContactNumber = dbInstitute.dataValues.ContactNumber;
        dataToReplace.InstituteAddressLine1 = dbInstitute.dataValues.AddressLine1;
        dataToReplace.InstituteName = dbInstitute.Name;
        dataToReplace.InstituteCreatedOn = await common.getFromFormat(dbInstitute.CreatedOn, 'mm/dd/yyyy');
        dataToReplace.InvoiceNo = (1000 + dbInstitute.dataValues.Id).toString();
        dataToReplace.ProductLogo = config.productLogo;

        // generate invoice
        var html = await common.readFileAsync(__dirname + '/institute-invoice.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            // defaultViewport: { width: 1920, height: 1080 }
        });

        var htmlToSend = template(dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend, { waitUntil: 'domcontentloaded' });
        const pdfBuffer = await page.pdf({ printBackground: true, format: 'A4', preferCSSPageSize: true });
        await page.close();
        await browser.close();
        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });
        res.end(pdfBuffer);
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
}

async function ManageRazorPayCredentials(req, res) {
    try {
        if (req.token.UserRoleId != enums.UserRole.SuperAdmin.value) {
            return res.status(HttpStatusCode.FORBIDDEN).json({
                status: HttpStatusCode.FORBIDDEN,
                data: constants.ERR_NO_PERMISSION,
            });
        }

        // validate request data
        let { isValidate, validationError } = await validator(req.body, razorPayCredentialsModel);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        var dbInstitute = await db.Institute.findOne({
            where: {
                Id: req.body.InstituteId,
                IsDeleted: false,
            },
            raw: true,
        });

        if (!dbInstitute) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_INSTITUTE_NOT_FOUND,
            });
        }

        if (!dbInstitute.EnableOnlineFees && req.body.RazorPayCredentialType == 1) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_ONLINE_FEES_NOT_ENABLED,
            });
        }

        // create object from request data
        let objToManage = new Object({
            InstituteId: req.body.InstituteId,
            APIKey: req.body.APIKey,
            APISecret: req.body.APISecret,
            WebhookSecret: req.body.WebhookSecret,
            MerchantId: req.body.MerchantId,
            RazorPayCredentialType: req.body.RazorPayCredentialType,
            MerchantName: req.body.MerchantName ? req.body.MerchantName : null,
        });

        let resMes, auditAction;

        const dbRazorPayCredentials = await db.RazorPayCredentials.findOne({
            where: {
                IsDeleted: false,
                InstituteId: Number(req.body.InstituteId),
                RazorPayCredentialType: req.body.RazorPayCredentialType,
            },
            order: [['CreatedOn', 'DESC']],
        });

        if (dbRazorPayCredentials) {
            dbRazorPayCredentials.set({
                APIKey: req.body.APIKey,
                APISecret: req.body.APISecret,
                WebhookSecret: req.body.WebhookSecret,
                MerchantId: req.body.MerchantId,
                RazorPayCredentialType: req.body.RazorPayCredentialType,
                UpdatedBy: req.token.UserId,
                MerchantName: req.body.MerchantName ? req.body.MerchantName : null,
                UpdatedOn: await common.getDate(),
            });
            await dbRazorPayCredentials.save();

            auditAction = enums.AuditAction.Updated.key;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.RazorPayCredentials.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }
        resMes = constants.RAZORPAY_CREDENTIAL_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.Razorpay,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

async function GetRazorPayCredential(req, res) {
    try {
        // if (req.token.UserRoleId != enums.UserRole.SuperAdmin.value) {
        //     return res.status(HttpStatusCode.FORBIDDEN).json({
        //         status: HttpStatusCode.FORBIDDEN,
        //         data: constants.ERR_NO_PERMISSION,
        //     });
        // }

        const dbRazorPayCredentials = await db.RazorPayCredentials.findOne({
            where: {
                IsDeleted: false,
                InstituteId: Number(req.query.Id),
                RazorPayCredentialType: req.query.RazorPayCredentialType,
            },
            order: [['CreatedOn', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.Razorpay,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: dbRazorPayCredentials,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

async function IsOnlineFeesEnabled(req, res) {
    try {
        var dbInstitute = await db.Institute.findOne({
            where: {
                Id: req.token.InstituteId,
                IsDeleted: false,
            },
            raw: true,
        });

        if (!dbInstitute) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_INSTITUTE_NOT_FOUND,
            });
        }

        return res.json({
            status: HttpStatusCode.OK,
            data: {
                EnableOnlineFees: dbInstitute.EnableOnlineFees,
            },
        });
    } catch (err) {
        common.throwException(err, res);
    }
}

async function GetRazorPayCredentialsForInstitute(req, res) {
    try {
        // if (req.token.UserRoleId != enums.UserRole.Student.value) {
        //     return res.status(HttpStatusCode.FORBIDDEN).json({
        //         status: HttpStatusCode.FORBIDDEN,
        //         data: constants.ERR_NO_PERMISSION,
        //     });
        // }

        const dbRazorPayCredentials = await db.RazorPayCredentials.findOne({
            attributes: ['APIKey', 'APISecret', 'MerchantId'],
            where: {
                IsDeleted: false,
                InstituteId: Number(req.token.InstituteId),
                RazorPayCredentialType: enums.RazorPayCredentialType.Institute,
            },
            order: [['CreatedOn', 'DESC']],
        });

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: dbRazorPayCredentials,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

async function PublicDeleteInstitute(req, res) {
    try {
        let headerSignature = req.headers[config.SignatureKey];
        if (!headerSignature) {
            return res.status(HttpStatusCode.FORBIDDEN).json({
                data: 'No signature provided!',
                status: HttpStatusCode.FORBIDDEN,
            });
        }
        const digestData = req.query.Name || 'EDUWITY';
        let isValidRequest = common.verifyHmacDigest(digestData, headerSignature, process.env.PrivateKey);

        if (!isValidRequest) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({
                status: HttpStatusCode.UNAUTHORIZED,
                data: 'Invalid request signature.',
            });
        }

        const dbInstitute = await db.Institute.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
            },
        });

        if (!dbInstitute) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_INSTITUTE_NOT_FOUND,
            });
        }

        dbInstitute.set({
            IsDeleted: true,
        });
        dbInstitute.save();

        return res.status(HttpStatusCode.OK).json({
            data: constants.INSTITUTE_DELETED,
            status: HttpStatusCode.OK,
        });
    } catch (err) {
        common.throwException(err, res);
    }
}

async function PublicConnectExistingInstitute(req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        if (req.originalUrl === '/public/connectExistingInstitute') {
            let headerSignature = req.headers[config.SignatureKey];
            if (!headerSignature) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.FORBIDDEN).json({
                    data: 'No signature provided!',
                    status: HttpStatusCode.FORBIDDEN,
                });
            }
            const digestData = req.body.Name || 'EDUWITY';
            let isValidRequest = common.verifyHmacDigest(digestData, headerSignature, process.env.PrivateKey);

            if (!isValidRequest) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    status: HttpStatusCode.UNAUTHORIZED,
                    data: 'Invalid request signature.',
                });
            }
        }
        const dbUser = await db.User.findOne({
            where: {
                Username: req.body.Username,
            },
            include: [
                {
                    model: db.UserProfile,
                    as: 'UserProfile',
                },
            ],
            transaction,
        });

        if (!dbUser) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_USER_NOT_FOUND,
            });
        }
        const dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.body.InstituteId),
                UserId: dbUser?.Id,
                IsDeleted: false,
            },
            transaction,
        });

        if (!dbInstitute) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.ERR_INSTITUTE_NOT_FOUND,
            });
        }

        dbInstitute.set({
            Name: req.body.Name,
            Mobile: req.body?.Mobile || req.body?.ContactNumber || null,
            Email: req.body.Email,
            ClientId: req.body.ClientId,
            UpdatedOn: await common.getDate(),
        });
        await dbInstitute.save({ transaction });

        const { FirstName, LastName } = await GetInstituteUserName(req.body.Name);
        // create object from request data
        req.body.FirstName = FirstName;
        req.body.LastName = LastName;

        dbUser.set({
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,
        });
        await dbUser.save({ transaction });
        dbUser.UserProfile.set({
            Email: req.body.Email,
            ContactNumber: req.body?.Mobile || req.body?.ContactNumber || null,
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,
        });

        await dbUser.UserProfile.save({ transaction });

        await transaction.commit();
        return res.status(HttpStatusCode.OK).json({
            data: constants.INSTITUTE_UPDATED,
            status: HttpStatusCode.OK,
        });
    } catch (err) {
        await common.rollbackTransaction(transaction);
        common.throwException(err, res);
    }
}

// Get All Institute
async function GetAllInstitutesByServerId(req, res) {
    try {
        if (req.originalUrl === '/public/getInstituteById') {
            let headerSignature = req.headers[config.SignatureKey];
            if (!headerSignature) {
                return res.status(HttpStatusCode.FORBIDDEN).json({
                    data: 'No signature provided!',
                    status: HttpStatusCode.FORBIDDEN,
                });
            }
            const digestData = req.body.Name || 'EDUWITY';
            let isValidRequest = common.verifyHmacDigest(digestData, headerSignature, process.env.PrivateKey);

            if (!isValidRequest) {
                return res.status(HttpStatusCode.UNAUTHORIZED).json({
                    status: HttpStatusCode.UNAUTHORIZED,
                    data: 'Invalid request signature.',
                });
            }
        }

        let responseData = await db.Institute.findAll({
            attribute: ['createdAt', 'createdBy', 'updatedAt', 'updatedBy', 'deletedAt', 'deletedBy'],
            where: {
                IsDeleted: false,
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
            ],
        });

        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

async function BulkUpdateConnectExistingInstitute(req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        let updateData = req.body.updateData;

        const priorityData = updateData.map((m1) => {
            return {
                Id: m1.instituteId,
                ClientId: m1.clientId,
            };
        });

        await common.myBulkUpdate(priorityData, db.Institute, 'Id', transaction);

        await common.commitTransaction(transaction);

        return res.json({ message: 'Institutes updated successfully', HttpStatusCode: HttpStatusCode.OK });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        return common.throwException(error, res);
    }
}

module.exports = {
    CreateInstitute,
    ManageInstitute,
    GetAllInstitute,
    GetInstituteById,
    GetInstitutePlan,
    DownloadInstituteInvoice,
    createInstitute,
    updateInstitute,
    ManageRazorPayCredentials,
    GetRazorPayCredential,
    GetRazorPayCredentialsForInstitute,
    IsOnlineFeesEnabled,
    PublicDeleteInstitute,
    PublicConnectExistingInstitute,
    GetAllInstitutesByServerId,
    BulkUpdateConnectExistingInstitute,
};
