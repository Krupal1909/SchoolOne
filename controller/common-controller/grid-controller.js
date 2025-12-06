const HttpStatusCode = require('http-status-codes');
const common = require('../../utilities/common-function.js');

// update grid filters
exports.SaveGridFilter = async function (req, res) {
    try {
        // save grid filters
        common.saveGridFilters(req.body.GridName, req.body.GridData, req.token.UserId);

        return res.json({
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
