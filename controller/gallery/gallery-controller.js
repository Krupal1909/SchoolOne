const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');
const galleryModel = {
    GalleryCategoryId: 'required',
    // Image: 'required',
};

// Manage Gallery
// exports.ManageGallery = async function (req, res) {
//     try {
//         var resMes = '';
//         let { isValidate, validationError } = await validator(req.body, galleryModel);
//         if (!isValidate) {
//             return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
//                 status: HttpStatusCode.UNPROCESSABLE_ENTITY,
//                 data: validationError,
//             });
//         }

//         objToManage = new Object({
//             GalleryCategoryId: req.body.GalleryCategoryId,
//             Image: req.body.Image ? JSON.stringify(req.body.Image) : null,
//             Date: moment().format(),
//             BranchId: Number(req.token.BranchId),
//             AcademicYearId: Number(req.token.AcademicYearId),
//         });

//         let auditAction = '';
//         if (req.body.Id) {
//             objToManage.UpdatedBy = req.token.UserId;
//             objToManage.UpdatedOn = moment().format();
//             objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

//             await db.Gallery.update(objToManage, {
//                 where: {
//                     Id: Number(req.body.Id),
//                     BranchId: Number(req.token.BranchId),
//                     AcademicYearId: Number(req.token.AcademicYearId),
//                 },
//             });

//             resMes = objToManage.IsDeleted ? con.GALLERY_DELETED : con.GALLERY_UPDATED;
//             auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
//         } else {
//             resMes = con.GALLERY_CREATED;
//             objToManage.CreatedBy = req.token.UserId;
//             objToManage.CreatedOn = moment().format();
//             objToManage.IsDeleted = false;
//             dbLanguage = await db.Gallery.create(objToManage);
//             auditAction = enums.AuditAction.Created.key;
//         }

//         auditLog.addAuditLogs(
//             AuditModules.Gallery,
//             auditAction,
//             req.token.UserId,
//             req.token.BranchId,
//             req.token.FirstName + ' ' + req.token.LastName,
//             objToManage,
//             objToManage.Name
//         );

//         return res.json({
//             status: HttpStatusCode.OK,
//             message: resMes,
//         });
//     } catch (error) {
//         common.throwException(error, res);
//     }
// };

// Manage Gallery
exports.ManageGallery = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, galleryModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const branchId = Number(req.token.BranchId);
        const academicYearId = Number(req.token.AcademicYearId);
        const userId = req.token.UserId;
        const currentDate = moment().format();
        const images = req.body.Image || [];
        const videos = req.body?.Video || [];

        // If req.body.Image is not an array, wrap it in an array
        const imagesArray = Array.isArray(images) ? images : [images];
        const videoArray = Array.isArray(videos) ? videos : [videos];

        let auditAction = '';
        if (req.body.Id) {
            // Update existing entry
            const objToManage = {
                GalleryCategoryId: req.body.GalleryCategoryId,
                Image: req.body.Image ? JSON.stringify(req.body.Image) : null,
                Video: req.body.Video ? JSON.stringify(req.body.Video) : null,
                Date: currentDate,
                BranchId: branchId,
                AcademicYearId: academicYearId,
                UpdatedBy: userId,
                UpdatedOn: currentDate,
                IsDeleted: req.body.IsDeleted == true ? true : false,
            };

            await db.Gallery.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: branchId,
                    AcademicYearId: academicYearId,
                },
            });

            resMes = objToManage.IsDeleted ? con.GALLERY_DELETED : con.GALLERY_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;

            auditLog.addAuditLogs(
                AuditModules.Gallery,
                auditAction,
                userId,
                branchId,
                req.token.FirstName + ' ' + req.token.LastName,
                objToManage,
                objToManage.Name
            );
        } else {
            // Bulk create new entries of Image
            let entries = [];
            imagesArray.map((image) =>
                entries.push({
                    GalleryCategoryId: req.body.GalleryCategoryId,
                    Image: JSON.stringify(image),
                    Video: null,
                    Date: currentDate,
                    BranchId: branchId,
                    AcademicYearId: academicYearId,
                    CreatedBy: userId,
                    CreatedOn: currentDate,
                    IsDeleted: false,
                })
            );
 
            //Creating Image new entries
            await db.Gallery.bulkCreate(entries);
 
            //Creating Video new entry
            if (req.body.Video) {
                let videoEntries = [];
                videoArray.map((video) =>
                    videoEntries.push({
                        GalleryCategoryId: req.body.GalleryCategoryId,
                        Video: JSON.stringify(video),
                        Date: currentDate,
                        BranchId: branchId,
                        AcademicYearId: academicYearId,
                        CreatedBy: userId,
                        CreatedOn: currentDate,
                        IsDeleted: false,
                    })
                );    
                await db.Gallery.bulkCreate(videoEntries);
            }

            resMes = con.GALLERY_CREATED;
            auditAction = enums.AuditAction.Created.key;

            // notification
            let notificationData = {
                Module: notifications.Gallery.Module,
                Title: notifications.Gallery.Title,
                Description: notifications.Gallery.Body,
            };
            common.createNotification(
                req,
                notificationData,
                [],
                notifications.Gallery.Value, // Entity Name
                notifications.Gallery.UserRoles,
                [],
                [],
                [],
                [],
                [],
                [],
                []
            );

            entries.forEach((entry) => {
                auditLog.addAuditLogs(
                    AuditModules.Gallery,
                    auditAction,
                    userId,
                    branchId,
                    req.token.FirstName + ' ' + req.token.LastName,
                    entry,
                    entry.Name
                );
            });
        }

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Gallery
exports.GetAllGallery = async function (req, res) {
    try {
        let responseData = await db.Gallery.findAndCountAll({
            where: {
                // AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Image', 'Date','Video'],
            include: [
                {
                    model: db.GalleryCategory,
                    as: 'GalleryCategory',
                    attributes: ['Id', 'Name'],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        responseData.count = responseData.rows.length;
        responseData.rows.forEach((data) => {
            data.Image = JSON.parse(data.Image);
            data.Video = JSON.parse(data.Video);
        });

        auditLog.addAuditLogs(
            AuditModules.Gallery,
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

//Get Gallery By Id
exports.GetGalleryById = async function (req, res) {
    try {
        const responseData = await db.Gallery.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            raw: true,
        });
        responseData.Image = JSON.parse(responseData.Image);
        responseData.Video = JSON.parse(responseData.Video);


        auditLog.addAuditLogs(
            AuditModules.Gallery,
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

//Get Gallery By Id
exports.GetGalleryByCategoryId = async function (req, res) {
    try {
        var responseData = await db.Gallery.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                GalleryCategoryId: Number(req.params.GalleryCategoryId),
                IsDeleted: false,
            },
            include: [
                {
                    model: db.GalleryCategory,
                    required: true,
                    attributes: ['Id', 'Name'],
                },
            ],
            raw: true,
            nest: true,
        });

        responseData.forEach((data) => {
            data.Image = data.Image ? JSON.parse(data.Image) : null;
            data.Video = data.Video ? JSON.parse(data.Video) : null;
        });

        auditLog.addAuditLogs(
            AuditModules.Gallery,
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
