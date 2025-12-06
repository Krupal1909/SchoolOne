var HttpStatusCode = require('http-status-codes');
// const { db } = require("../../mongoModels/auditLog");
var common = require('../../utilities/common-function.js');
const AuditLogs = require('../../mongoModels/auditLog.js');

module.exports = {
    getAllAuditLog: async (request, response) => {
        try {
            var data = await AuditLogs.find({
                BranchId: request.token.BranchId,
            });
            return response.status(HttpStatusCode.OK).json({
                data: data,
                status: HttpStatusCode.OK,
            });
        } catch (error) {
            common.throwException(error, response);
        }
    },

    getAuditLogByUser: async (userId, branchId) => {
        try {
            var data = await AuditLogs.find({ UserId: userId, BranchId: branchId }).limit(100).sort({ CreatedOn: -1 });
            return data;
        } catch (error) {
            common.throwException(error);
        }
    },

    GetAllAuditLog: async (req, res) => {
        try {
            let matchCond = { UserName: { $ne: 'Super Admin' }, BranchId: req.token.BranchId };

            if (req.body.customFilters) {
                if (req.body.customFilters.UserId) req.body.customFilters.UserIds = [req.body.customFilters.UserId];
                if (req.body.customFilters.UserIds && req.body.customFilters.UserIds.length > 0)
                    matchCond.UserId = { $in: req.body.customFilters.UserIds };

                if (req.body.customFilters.Action) req.body.customFilters.Actions = [req.body.customFilters.Action];
                if (req.body.customFilters.Actions && req.body.customFilters.Actions.length > 0)
                    matchCond.Action = { $in: req.body.customFilters.Actions };

                if (req.body.customFilters.Module) req.body.customFilters.Modules = [req.body.customFilters.Module];
                if (req.body.customFilters.Modules && req.body.customFilters.Modules.length > 0)
                    matchCond.Module = { $in: req.body.customFilters.Modules.map((module) => module.replace(/\s+/g, ' ').trim()) };
            }

            let responseData = await AuditLogs.aggregate([
                { $match: matchCond },
                {
                    $sort: {
                        CreatedOn: -1,
                    },
                },
                { $skip: req.body.state.skip },
                { $limit: req.body.state.take },
            ]);
            let responseCount = await AuditLogs.countDocuments(matchCond);

            return res.json({
                data: responseData,
                total: responseCount,
            });
        } catch (error) {
            common.throwException(error);
        }
    },

    /**
     *
     * @param {*} moduleName Module name for which Log is added.
     * @param {*} action type of action.
     * @param {*} userId reference for Id for action performer.
     * @param {*} branchId BranchId for the current user.
     * @param {*} userName FirstName LastName for user.
     * @param {*} data data updated.
     * @param {*} entityName Title/Name for the row created/updated.
     * @param {*} isActivity boolean to bifurcate action(read, write). Default true
     * @param {*} otherOptions extra blank object for passing some custom value if required in future. Default {}.
     */
    addAuditLogs: async (
        moduleName,
        action,
        userId,
        branchId,
        userName,
        data = null,
        entityName = null,
        isActivity = true,
        otherOptions = {}
    ) => {
        try {
            action = await common.insertSpaces(action);
            let curDate = new Date();
            let actionMsg = '';
            actionMsg = action + ' ' + moduleName;
            if (entityName) actionMsg += ' - ' + entityName;
            actionMsg += ' at ' + (await common.getFromFormat(curDate, 'dd/mm/yyyy, hh:ii:ss')) + '!';

            await AuditLogs.create({
                BranchId: branchId,
                UserId: userId,
                UserName: userName,
                Action: action,
                ActionMessage: actionMsg,
                Module: moduleName,
                EntityData: data,
                EntityName: entityName,
                IsActivity: isActivity,
                CreatedOn: curDate,
            });
        } catch (error) {
            common.throwException(error);
        }
    },
};
