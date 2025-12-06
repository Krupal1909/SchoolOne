const HttpStatusCode = require('http-status-codes');
const common = require('../../utilities/common-function.js');
const { GetAllLocationNameCode } = require('../location/location-controller.js');
const { GetAllBoardNameCode } = require('../board/board-controller.js');
const { GetAllClassNameCode } = require('../class/class-controller.js');
const { GetAllAttendanceStatusNameCode } = require('../attendance/attendance-status-controller.js');

//Get All MyCoLBCAttendanceName
exports.GetAllMyCoLBCAttendanceName = async function (req, res) {
    try {
        let responseData = {
            Location: await GetAllLocationNameCode(req),
            Board: await GetAllBoardNameCode(req),
            Class: await GetAllClassNameCode(req),
            AttendanceStatus: await GetAllAttendanceStatusNameCode(req).rows,
        };

        // responseData.count = responseData.rows.length;
        return res.status(HttpStatusCode.OK).json(responseData);
    } catch (error) {
        common.throwException(error, res);
    }
};
