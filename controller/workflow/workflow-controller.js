const HttpStatusCode = require('http-status-codes');
const common = require('../../utilities/common-function.js');

// get all workflow status of entity
exports.GetWorkFlowStatusByEntity = async function (req, res) {
    try {
        let responseData = await common.getWorkFlowStatusByEntityName(req.params.entityName);
        responseData.forEach((data) => {
            data.dataValues.WorkFlowStatusId = data.dataValues.StatusId;
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
