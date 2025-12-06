const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const appBannerModel = {
    Name: 'required',
    Date: 'required',
    Thumbnail: 'required',
};

// Manage AppBanner
exports.ManageAppBanner = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, appBannerModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            Name: req.body.Name,
            Description: req.body.Description,
            Date: req.body.Date,
            Thumbnail: JSON.stringify(req.body.Thumbnail),
            ImagesJson: JSON.stringify(req.body.ImagesJson),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.AppBanner.update(objToManage, {
                where: {
                    Id: req.body.Id,
                    BranchId: Number(req.token.BranchId),
                },
            });

            resMes = objToManage.IsDeleted ? con.BANNER_DELETED : con.BANNER_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.BANNER_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            objToManage.BranchId = Number(req.token.BranchId);
            objToManage.AcademicYearId = Number(req.token.AcademicYearId);

            await db.AppBanner.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.AppBanner,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Activity
exports.GetAllAppBanner = async function (req, res) {
    try {
        let responseData = await db.AppBanner.findAndCountAll({
            where: { IsDeleted: false, BranchId: Number(req.token.BranchId) },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.Thumbnail = JSON.parse(data.Thumbnail);
            data.ImagesJson = JSON.parse(data.ImagesJson);
        });

        auditLog.addAuditLogs(
            AuditModules.AppBanner,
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


//Get all Activity
exports.GetAllAppBannerForMobile = async function (req, res) {
    try {
        var dateTime = Date.now();
        var digestData = `${dateTime}${process.env.GlobalServerId}`;
        let headerSignature = common.generateHmacDigest(digestData, process.env.PrivateKey);
        var globalBannerResponseData = await common.axiosRequest({
            url: `${process.env.SuperPanelBackendURL}/api/v1/public/banner?date=${dateTime}&serverId=${process.env.GlobalServerId}`,
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'x-eduwity-signature': `${headerSignature}`,
            },
        });

        if (globalBannerResponseData.status !== HttpStatusCode.OK) {
            return res.status(globalBannerResponseData.status).json({ message: globalBannerResponseData?.data?.message || globalBannerResponseData.message });
        }

        var responseData = await db.AppBanner.findAndCountAll({
            where: { IsDeleted: false, BranchId: Number(req.token.BranchId) },
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.Thumbnail = JSON.parse(data.Thumbnail);
            data.ImagesJson = JSON.parse(data.ImagesJson);
        });

        // Push global banner data into the rows array
        if (globalBannerResponseData?.data?.data?.length) {
            globalBannerResponseData?.data?.data?.forEach((globalBanner) => {                
                let transformedThumbnail = {};
                if (globalBanner.bannerImage) {
                    const fileKey = globalBanner.bannerImage.key;
                    const fileUrl = globalBanner.bannerImage.location;
        
                    transformedThumbnail = {
                        index: 0,
                        encoding: "base64",
                        originalFileName: fileKey.split('/').pop(), 
                        fileName: fileKey.split('/').pop(), 
                        fileUrl: fileUrl,
                        fileurl: fileUrl,
                        fileKey: fileKey,
                        extension: fileKey.split('.').pop(), 
                    };
                }

                let transformedImagesJson = [];
                if (globalBanner.brochureFile) {
                    const fileKey = globalBanner.brochureFile.key;
                    const fileUrl = globalBanner.brochureFile.location;
                        transformedImagesJson.push({
                        index: 0,
                        encoding: "base64",
                        originalFileName: fileKey.split('/').pop(), 
                        fileName: fileKey.split('/').pop(), 
                        fileUrl: fileUrl,
                        fileurl: fileUrl,
                        fileKey: fileKey,
                        extension: fileKey.split('.').pop(), 
                    })
                }
                const transformedBanner = {
                    Id: globalBanner.id,
                    Name: globalBanner.name,
                    Description: globalBanner.aboutOffer,
                    Date: globalBanner.createdAt,
                    Thumbnail: transformedThumbnail,
                    ImagesJson: transformedImagesJson || [],
                    IsActive: globalBanner.deletedAt == null ? true : false,
                    IsDeleted: globalBanner.deletedAt == null ? true : false,
                    CreatedBy: globalBanner.createdByName,
                    CreatedOn: globalBanner.createdAt,
                    UpdatedBy: globalBanner.updatedByName,
                    UpdatedOn: globalBanner.updatedAt,
                };
                responseData.rows.push(transformedBanner);
            });
        }

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.AppBanner,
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

//Get AppBanner By Id
exports.GetAppBannerById = async function (req, res) {
    try {
        const responseData = await db.AppBanner.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            raw: true,
        });
        responseData.Thumbnail = JSON.parse(responseData.Thumbnail);
        responseData.ImagesJson = JSON.parse(responseData.ImagesJson);

        auditLog.addAuditLogs(
            AuditModules.AppBanner,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.Name,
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
