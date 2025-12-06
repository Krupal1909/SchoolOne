const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const common = require('../../utilities/common-function.js');
const AuditModules = require('../../constants/AuditModules.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const enums = require('../../enum');

exports.GetAllStudentMealCount = async function (req, res) {
    try {
        const currentDate = await common.getDate();
        let matchCond = {
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
            IsDeleted: false,
            Date: req.body.customFilters.Date || currentDate,
        };

        let customFiler = [];
        if (req?.body?.customFilters.ClassIds && req.body?.customFilters?.ClassIds?.length > 0) {
            customFiler.push({ ClassId: { $in: req.body.customFilters.ClassIds } });
        }
        if (req?.body?.customFilters?.LocationIds && req.body?.customFilters?.LocationIds?.length > 0) {
            customFiler.push({ LocationId: { $in: req.body.customFilters.LocationIds } });
        }

        let responseData = await db.SchoolMealCount.findAll({
            attributes: [
                'Id',
                'LocationId',
                'ClassId',
                'Count',
                'Date',
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Class.Name'), 'ClassName'],
            ],
            where: {
                $and: [matchCond, customFiler],
            },
            include: [
                {
                    model: db.Location,
                    as: 'Location',
                    attributes: ['Id', 'Name'],
                },
                {
                    model: db.Class,
                    as: 'Class',
                    attributes: ['Id', 'Name'],
                },
            ],
            order: [
                [{ model: db.Class }, 'Name', 'ASC'],
                [{ model: db.Location }, 'Name', 'ASC'],
            ],
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.SchoolMeal,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        return common.throwException(error, res);
    }
};
