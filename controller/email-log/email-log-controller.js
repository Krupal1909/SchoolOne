var constants = require('../../constant');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const db = require('../../models');

exports.GetAllEmailLogs = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        var condition = {};
        if (req.token.UserRoleId == enums.UserRole.Branch.value)
            condition = {
                BranchId: Number(req.token.BranchId),
            };
        if (req.token.UserRoleId == enums.UserRole.Institute.value)
            condition = {
                InstituteId: req.token.InstituteId,
            };
        if (req.token.UserRoleId == enums.UserRole.SuperAdmin.value) condition = {};

        let responseData = await db.EmailLogs.findAll({
            where: condition,
        });
        return res.json({
            data: responseData,
            message: constants.SUCCESS_GET_EMAIL_LOGS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
