const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const userProfessionalDetailsModel = {
    BusinessTypeId: 'required',
    ContactNumber: 'required',
    CompanyName: 'required',
};

// Manage User Professional Details
exports.ManageUserProfessionalDetails = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, userProfessionalDetailsModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            BusinessTypeId: req.body.BusinessTypeId,
            UserId: req.token.UserId,
            CompanyLogo: req.body.CompanyLogo ? JSON.stringify(req.body.CompanyLogo) : null,
            CompanyBrochure: req.body.CompanyBrochure ? JSON.stringify(req.body.CompanyBrochure) : null,
            CompanyName: req.body.CompanyName,
            Designation: req.body.Designation,
            Email: req.body.Email,
            CompanyWebsite: req.body.CompanyWebsite,
            Address: req.body.Address,
            ContactNumber: req.body.ContactNumber,
            Latitude: req.body.Latitude,
            Longitude: req.body.Longitude,
            KeyWord: req.body.KeyWord ? JSON.stringify(req.body.KeyWord) : null,
            Description: req.body.Description,
            BranchId: Number(req.token.BranchId),
        });

        let auditAction = '';
        let existingEntry = await db.UserProfessionalDetails.findOne({
            where: {
                UserId: req.token.UserId,
                BranchId: Number(req.token.BranchId),
            },
        });

        if (existingEntry) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.UserProfessionalDetails.update(objToManage, {
                where: {
                    Id: existingEntry.Id,
                    BranchId: Number(req.token.BranchId),
                },
            });

            resMes = objToManage.IsDeleted ? con.USER_PROFESSIONAL_DETAILS_DELETED : con.USER_PROFESSIONAL_DETAILS_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.USER_PROFESSIONAL_DETAILS_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.UserProfessionalDetails.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.UserProfessionalDetails,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.CompanyName
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all User Professional Details
exports.GetAllUserProfessionalDetails = async function (req, res) {
    try {
        let responseData = await db.UserProfessionalDetails.findAndCountAll({
            where: { BranchId: Number(req.token.BranchId), UserId: Number(req.token.UserId), IsDeleted: false },
            attributes: [
                'Id',
                'CompanyName',
                'Designation',
                'Email',
                'CompanyWebsite',
                'Address',
                'ContactNumber',
                'Latitude',
                'Longitude',
                'Description',
                'CreatedOn',
                'UpdatedOn',
                'KeyWord',
                'CompanyBrochure',
                'CompanyLogo',
                [
                    Sequelize.fn('concat', Sequelize.col('CreatedByData.FirstName'), ' ', Sequelize.col('CreatedByData.LastName')),
                    'CreatedByName',
                ],
                [
                    Sequelize.fn('concat', Sequelize.col('UpdatedByData.FirstName'), ' ', Sequelize.col('UpdatedByData.LastName')),
                    'UpdatedByName',
                ],
            ],
            include: [
                {
                    model: db.User,
                    as: 'CreatedByData',
                    attributes: [],
                },
                {
                    model: db.User,
                    as: 'UpdatedByData',
                    attributes: [],
                },
                {
                    model: db.BusinessType,
                    as: 'BusinessType',
                    attributes: ['Id', 'Name'],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        responseData.rows.forEach((row) => {
            row.KeyWord = JSON.parse(row.KeyWord);
        });

        responseData.rows.forEach((row) => {
            row.CompanyLogo = JSON.parse(row.CompanyLogo);
        });

        responseData.rows.forEach((row) => {
            row.CompanyBrochure = JSON.parse(row.CompanyBrochure);
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.UserProfessionalDetails,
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

//Get UserProfessionalDetails By Id
exports.GetUserProfessionalDetailsById = async function (req, res) {
    try {
        const responseData = await db.UserProfessionalDetails.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.UserProfessionalDetails,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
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
