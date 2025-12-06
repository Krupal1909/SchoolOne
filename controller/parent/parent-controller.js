const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const { Op } = require('sequelize');
const AuditModules = require('../../constants/AuditModules.js');

exports.GetAllParent = async function (req, res) {
    try {
        let customFilters = {};

        if (req.body.customFilters) {
            if (req.body.customFilters.Name && req.body.customFilters.Name.length > 0) {
                customFilters[Op.or] = [
                    { FirstName: { [Op.like]: '%' + req.body.customFilters.Name + '%' } },
                    { LastName: { [Op.like]: '%' + req.body.customFilters.Name + '%' } },
                ];
            }

            if (req.body.customFilters.Mobile && req.body.customFilters.Mobile.length > 0) {
                customFilters.Mobile = { [Op.like]: '%' + req.body.customFilters.Mobile + '%' };
            }

            if (req.body.customFilters.Email && req.body.customFilters.Email.length > 0) {
                customFilters.Email = { [Op.like]: '%' + req.body.customFilters.Email + '%' };
            }
        }

        const whereCondition = {
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
            ...customFilters,
        };

        const dbParents = await db.Parent.findAndCountAll({
            where: whereCondition,
            attributes: [
                'FirstName',
                'LastName',
                'Gender',
                'Email',
                'Mobile',
                'AlternateContactNumber',
                'Image',
                'RelationId',
                'UserId',
                'UserProfileId',
            ],
        });

        // audit log
        auditLog.addAuditLogs(
            AuditModules.Parent,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.status(HttpStatusCode.OK).json({
            data: dbParents.rows,
            total: dbParents.count,
            status: HttpStatusCode.OK,
            // data: dbParents.length ? dbParents : [],
            message: dbParents.length ? 'Parents retrieved successfully' : 'No parents found',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
