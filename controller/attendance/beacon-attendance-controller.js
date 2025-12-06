var HttpStatusCode = require('http-status-codes');
const db = require('../../models');
var validate = require('validate.js');
const paginate = ({ page, pageSize }) => {
    const offset = page;
    const limit = pageSize;

    return {
        offset,
        limit,
    };
};
var moment = require('moment');
var constants = require('../../constant');
var common = require('../../utilities/common-function.js');
const Sequelize = require('sequelize');
const enums = require('../../enum');
const validator = require('../../utilities/validate-data');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

// req data validation modal
const manageBeaconGateway = {
    Title: 'required',
    MacAddress: 'required',
    BranchId: 'required',
};

//manage Beacon Gateway
exports.ManageBeaconGateway = async function (req, res) {
    try {
        let resMes = '';
        let { isValidate, validationError } = await validator(req.body, manageBeaconGateway);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let objToManage = new Object({
            Title: req.body.Title,
            MacAddress: req.body.MacAddress,
            BranchId: req.body.BranchId,
        });
        let auditAction = '';
        if (req.body.Id) {
            if (req.body.IsDeleted == true) resMes = constants.BEACON_GATEWAY_DELETED;
            else resMes = constants.BEACON_GATEWAY_UPDATED;
            objToManage.UpdatedBy = 1; //req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.BeaconGateway.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = constants.BEACON_GATEWAY_CREATED;
            objToManage.CreatedBy = 1; //req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = 0;

            await db.BeaconGateway.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }
        auditLog.addAuditLogs(
            AuditModules.BeaconGateway,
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

//Get all Grade Range
exports.GetAllBeaconGateway = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        let responseData = await db.BeaconGateway.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.body.branchId) }, { IsDeleted: false }, filters],
            },
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        auditLog.addAuditLogs(
            AuditModules.BeaconGateway,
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
exports.getAllBeaconData = async function (req, res) {
    try {
        let customFilters = [];
        let { filters, sort, page, pageSize } = await common.getKendoObject(req);

        if (
            !(
                req.token.UserRoleId == enums.UserRole.Branch.value ||
                req.token.UserRoleId == enums.UserRole.Institute.value ||
                req.token.UserRoleId == enums.UserRole.SuperAdmin.value
            )
        ) {
            customFilters.push({
                UserId: {
                    $substring: req.token.UserId,
                },
            });
        }

        let responseData = await db.BeaconHistoricalData.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.body.branchId) }, filters, customFilters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserIdData.FirstName'), 'UserFirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'UserLastName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: ['Id'],
                    // where: userFilters
                },
            ],
            order: [sort],
            ...paginate({ page, pageSize }),
        });
        auditLog.addAuditLogs(
            AuditModules.Beacon,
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

//create beacon data
exports.createOrUpdate = async function (req, res) {
    try {
        var entityData = {
            Id: null,
            GatewayMacAddress: null,
            TimeStamp: null,
            Latitude: null,
            Longitude: null,
            CreatedOn: null,
            Beacon_data: null,
        };
        let validatedData = await validateFields(req);
        let beaconDataCreated = await createBeaconHistoricalData(validatedData.data, req);
        if (beaconDataCreated.status == HttpStatusCode.OK) {
            auditLog.addAuditLogs(AuditModules.Beacon, enums.AuditAction.BulkCreated.key, null, null, null, null, false);
            return res.status(beaconDataCreated.status).json({
                data: beaconDataCreated.token,
                status: beaconDataCreated.status,
            });
        } else {
            return res.status(beaconDataCreated.status).json({
                data: beaconDataCreated.data,
                status: beaconDataCreated.status,
            });
        }
    } catch (error) {
        common.throwException(error, res);
    }

    async function validateFields(req) {
        var isMacAddressEmpty = validate.isEmpty(req.body.GatewayMacAddress);
        if (isMacAddressEmpty) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.MACADDRESS_REQUIRED,
            });
        } else {
            entityData.GatewayMacAddress = req.body.GatewayMacAddress;
        }

        var isTimeStampEmpty = validate.isEmpty(req.body.TimeStamp);
        if (isTimeStampEmpty) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: constants.TIMESTAMP_REQUIRED,
            });
        } else {
            entityData.TimeStamp = req.body.TimeStamp;
        }
        entityData.id = req.body.Id;
        entityData.Latitude = req.body.Latitude;
        entityData.Longitude = req.body.Longitude;
        entityData.Beacon_data = req.body.Beacon_data;
        if (validate.isEmpty(req.body.CreatedOn)) {
            entityData.createdOn = moment().format();
        } else {
            entityData.createdOn = req.body.CreatedOn;
        }
        return {
            status: HttpStatusCode.OK,
            data: entityData,
        };
    }

    async function createBeaconHistoricalData(entityData, req) {
        var Beacon_data_final = [];
        let beaconIds = req.body.Beacon_data.map((ele) => ele.BeaconId);
        let dbBeaconGateway = await db.BeaconGateway.findAll({
            where: {
                IsDeleted: false,
            },
        });
        let dbUserBeaconIds = await db.User.findAll({
            where: {
                BeaconId: {
                    $in: beaconIds,
                },
            },
        });
        req.body.Beacon_data.forEach((element) => {
            var beacon_Object = {};
            var dbBeaconGateWay = dbBeaconGateway.find((ele) => ele.MacAddress.toUpperCase() == entityData.GatewayMacAddress);
            if (!dbBeaconGateWay) return;
            var dbUser = dbUserBeaconIds.find((ele) => ele.BeaconId == element.BeaconId && ele.BranchId == dbBeaconGateWay.BranchId);
            if (!dbUser) return;
            beacon_Object.GatewayMacAddress = entityData.GatewayMacAddress;
            beacon_Object.TimeStamp = entityData.TimeStamp;
            beacon_Object.Latitude = entityData.Latitude;
            beacon_Object.Longitude = entityData.Longitude;
            beacon_Object.CreatedOn = moment().format();
            beacon_Object.BeaconId = element.BeaconId;
            beacon_Object.BranchId = dbBeaconGateWay.BranchId;
            beacon_Object.UserId = dbUser.Id;
            beacon_Object.BeaconRSSI = element.BeaconRSSI;
            beacon_Object.BeaconBattery = element.BeaconBattery;
            if (dbBeaconGateWay.BranchId == dbUser.BranchId) Beacon_data_final.push(beacon_Object);
        });
        if (Beacon_data_final.length > 0) await db.BeaconHistoricalData.bulkCreate(Beacon_data_final, { individualHooks: true });
        if (req.body.Beacon_data.length == Beacon_data_final.length)
            return res.json({
                status: HttpStatusCode.OK,
                data: 'Beacon data inserted successfully',
            });
        else
            return res.json({
                status: HttpStatusCode.CONFLICT,
                data: 'Beacon data partially inserted',
            });
    }
};
