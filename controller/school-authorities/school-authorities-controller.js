const HttpStatusCode = require('http-status-codes');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const AuditModules = require('../../constants/AuditModules.js');
const schoolAuthoritiesModel = {
    FirstName: 'required',
    LastName: 'required',
};

// Manage SchoolAuthorities
exports.ManageSchoolAuthorities = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, schoolAuthoritiesModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        let objToManage = new Object({
            InstituteId: Number(req.token.InstituteId),
            Salutation: req.body.Salutation,
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,
            Role: req.body.Role,
            Designation: req.body.Designation,
            Email: req.body.Email,
            Mobile: req.body.Mobile,
            ProfilePicture: req.body.ProfilePicture ? JSON.stringify(req.body.ProfilePicture) : null,
            IsPrivate: req.body.IsPrivate,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.SchoolAuthorities.update(objToManage, {
                where: {
                    Id: Number(req.body.Id),
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                    InstituteId: Number(req.token.InstituteId),
                },
            });

            resMes = objToManage.IsDeleted ? con.SCHOOL_AUTHORITIES_DELETED : con.SCHOOL_AUTHORITIES_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.SCHOOL_AUTHORITIES_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.SchoolAuthorities.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.SchoolAuthorities,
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

//Get all School Authorities
exports.GetAllSchoolAuthorities = async function (req, res) {
    try {
        let responseData = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name', 'Website', 'Email', 'Mobile', 'Address', 'Image'],
            // include: [
            //     {
            //         model: db.SchoolAuthorities,
            //         attributes: [
            //             'Id',
            //             'Salutation',
            //             'FirstName',
            //             'LastName',
            //             'Role',
            //             'Designation',
            //             'Email',
            //             'Mobile',
            //             'IsPrivate',
            //             'ProfilePicture',
            //         ],
            //         required: false,
            //     },
            // ],
            raw: true,
            order: [['CreatedOn', 'DESC']],
        });

        responseData.SchoolAuthorities = [];

        if (responseData.Image) {
            responseData.Image = JSON.parse(responseData.Image);
        }
        if (responseData.SchoolAuthorities) {
            responseData.SchoolAuthorities.forEach((authority) => {
                if (authority.ProfilePicture) {
                    authority.ProfilePicture = JSON.parse(authority.ProfilePicture);
                }
            });
        }

        auditLog.addAuditLogs(
            AuditModules.SchoolAuthorities,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            // total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get SchoolAuthorities By Id
exports.GetSchoolAuthoritiesById = async function (req, res) {
    try {
        const responseData = await db.SchoolAuthorities.findOne({
            where: {
                Id: Number(req.params.id),
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
                InstituteId: Number(req.token.InstituteId),
                IsDeleted: false,
            },
            raw: true,
        });
        responseData.ProfilePicture = JSON.parse(responseData.ProfilePicture);

        auditLog.addAuditLogs(
            AuditModules.SchoolAuthorities,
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
