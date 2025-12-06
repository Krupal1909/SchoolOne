var HttpStatusCode = require('http-status-codes');
var jwt = require('jsonwebtoken');

const common = require('../../utilities/common-function.js');
const enums = require('../../enum');
const constants = require('../../constant');

// Create Zoom user status
async function CreateZoomUser(req, res) {
    try {
        let response = await createZoomUser(req.body.Email, req.body.FirstName, req.body.LastName, req.token);
        res.json({
            status: response.code == 1005 ? HttpStatusCode.CREATED : HttpStatusCode.OK,
            message:
                response.code == 1005
                    ? constants.ZOOM_USER_ALREADY_CREATED
                    : constants.ZOOM_USER_CREATED_SUCCESS.replace('EMAIL', req.body.Email),
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

// Check Zoom user status
async function CheckZoomUser(req, res) {
    try {
        let status = await checkZoomUser(req.params.email);
        res.json({
            status: HttpStatusCode.OK,
            data: { status: status ? status : null },
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

// exports.JoinMeeting = async function (req, res) {
//     try {
//         const timestamp = new Date().getTime() - 30000
//         const msg = Buffer.from(constants.ZOOM_API_KEY + req.body.meetingNumber + timestamp + req.body.role).toString('base64')
//         const hash = crypto.createHmac('sha256', constants.ZOOM_API_SECRET).update(msg).digest('base64')
//         const signature = Buffer.from(`${constants.ZOOM_API_KEY}.${req.body.meetingNumber}.${timestamp}.${req.body.role}.${hash}`).toString('base64')
//         res.json({
//             signature: signature
//         })
//     } catch (error) {
//         common.throwException(error, res)
//     }
// }

async function createZoomMeeting(meetingData, userData) {
    try {
        const payload = {
            iss: constants.ZOOM_API_KEY,
            exp: new Date().getTime() + 50000,
        };
        const token = jwt.sign(payload, constants.ZOOM_API_SECRET);

        // check zoom user existence
        let status = await checkZoomUser(userData.Email);
        if (!status) {
            await createZoomUser(userData.Email, userData.FirstName, userData.LastName, token);
            return {
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                message: constants.ZOOM_MEETING_USER_CREATED_SUCCESS.replace('EMAIL', userData.Email),
            };
        } else if (status != 'active') {
            return {
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                message: constants.ZOOM_MEETING_VERIFY_USER.replace('EMAIL', userData.Email),
            };
        }

        // create meeting
        let meetingReqData = constants.ZOOM_CREATE_MEETING_OPTIONS;
        meetingReqData.topic = meetingData.Topic;
        meetingReqData.type = meetingData.Type ?? enums.ZoomMeetingType.ScheduledMeeting.value;
        meetingReqData.start_time = meetingData.StartTime;
        meetingReqData.duration = meetingData.Duration;
        meetingReqData.agenda = meetingData.Agenda;
        meetingReqData.password = meetingData.Password;
        if (meetingData.Recurrence) meetingReqData.recurrence = meetingData.Recurrence;

        let response = await common.apiRequest({
            method: 'POST',
            url: constants.ZOOM_CREATE_MEETING_API_ENDPOINT.replace('{{email}}', userData.Email),
            headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
            body: meetingReqData,
            json: true,
        });
        if (response.statusCode != 201)
            return {
                status: HttpStatusCode.CONFLICT,
                data: constants.ERR_ZOOM_MEETING,
            };
        return {
            status: HttpStatusCode.OK,
            reqData: meetingReqData,
            resData: response,
        };
    } catch (error) {
        return null;
    }
}

async function updateZoomMeeting(meetingData, userData) {
    try {
        const payload = {
            iss: constants.ZOOM_API_KEY,
            exp: new Date().getTime() + 50000,
        };
        const token = jwt.sign(payload, constants.ZOOM_API_SECRET);

        // check zoom user existence
        let status = await checkZoomUser(userData.Email);
        if (!status) {
            await createZoomUser(userData.Email, userData.FirstName, userData.LastName, token);
            return {
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                message: constants.ZOOM_MEETING_USER_CREATED_SUCCESS.replace('EMAIL', userData.Email),
            };
        } else if (status != 'active') {
            return {
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                message: constants.ZOOM_MEETING_VERIFY_USER.replace('EMAIL', userData.Email),
            };
        }

        // create meeting
        let meetingReqData = constants.ZOOM_CREATE_MEETING_OPTIONS;
        meetingReqData.topic = meetingData.Topic;
        meetingReqData.type = enums.ZoomMeetingType.ScheduledMeeting.value;
        meetingReqData.start_time = meetingData.StartTime;
        meetingReqData.duration = meetingData.Duration;
        meetingReqData.agenda = meetingData.Agenda;
        meetingReqData.password = meetingData.Password;

        let response = await common.apiRequest({
            method: 'PATCH',
            url: constants.ZOOM_UPDATE_MEETING_API_ENDPOINT.replace('{{email}}', userData.Email) + meetingData.MeetingId,
            headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
            body: meetingReqData,
            json: true,
        });
        if (response.statusCode != 201)
            return {
                status: HttpStatusCode.CONFLICT,
                message: constants.ERR_ZOOM_MEETING,
            };
        return {
            status: HttpStatusCode.OK,
            reqData: meetingReqData,
            resData: response,
        };
    } catch (error) {
        return null;
    }
}

async function deleteZoomMeeting(userData, meetingId) {
    try {
        const payload = {
            iss: constants.ZOOM_API_KEY,
            exp: new Date().getTime() + 50000,
        };
        const token = jwt.sign(payload, constants.ZOOM_API_SECRET);

        // check zoom user existence
        let status = await checkZoomUser(userData.Email);
        if (!status) {
            await createZoomUser(userData.Email, userData.FirstName, userData.LastName, token);
            return {
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                message: constants.ZOOM_MEETING_USER_CREATED_SUCCESS.replace('EMAIL', userData.Email),
            };
        } else if (status != 'active') {
            return {
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                message: constants.ZOOM_MEETING_VERIFY_USER.replace('EMAIL', userData.Email),
            };
        }
        let response = await common.apiRequest({
            method: 'DELETE',
            url: constants.ZOOM_DELETE_MEETING_API_ENDPOINT + meetingId.toString(),
            headers: { authorization: 'Bearer ' + token },
        });
        if (response.statusCode != 201)
            return {
                status: HttpStatusCode.CONFLICT,
                message: constants.ERR_ZOOM_MEETING,
            };
        return {
            status: HttpStatusCode.OK,
            // reqData: meetingReqData,
            resData: response,
        };
    } catch (error) {
        return null;
    }
}

async function createZoomUser(email, firstName, lastName, token = null) {
    try {
        if (!token) {
            const payload = {
                iss: constants.ZOOM_API_KEY,
                exp: new Date().getTime() + 50000,
            };
            token = jwt.sign(payload, constants.ZOOM_API_SECRET);
        }
        let response = await common.apiRequest({
            method: 'POST',
            url: constants.ZOOM_CREATE_USER,
            headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
            body: {
                action: 'create',
                user_info: {
                    email: email,
                    type: 1,
                    first_name: firstName,
                    last_name: lastName,
                },
            },
            json: true,
        });
        return response.body;
    } catch (error) {
        return null;
    }
}

// Common function - Zoom Check if User Exist
async function checkZoomUser(email, token = null) {
    try {
        if (!token) {
            const payload = {
                iss: constants.ZOOM_API_KEY,
                exp: new Date().getTime() + 50000,
            };
            token = jwt.sign(payload, constants.ZOOM_API_SECRET);
        }
        let response = await common.apiRequest({
            method: 'GET',
            url: constants.ZOOM_GET_USER + email,
            headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
        });
        if (response.statusCode === 404) return null;
        return JSON.parse(response.body).status;
    } catch (error) {
        return null;
    }
}

module.exports = { CreateZoomUser, CheckZoomUser, createZoomMeeting, updateZoomMeeting, deleteZoomMeeting };
