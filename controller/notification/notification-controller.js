var HttpStatusCode = require('http-status-codes');
var common = require('../../utilities/common-function.js');
const enums = require('../../enum');
var constants = require('../../constant');
const Notification = require('../../mongoModels/Notification');

// Get all Notification by User Id
exports.GetPendingNotificationCount = async function (req, res) {
    try {
        let pendingNotificationsCount = await Notification.countDocuments({
            $and: [
                { BranchId: Number(req.token.BranchId) },
                {
                    $and: [
                        { UserIds: { $in: [req.token.UserId] } },
                        { ReadByUserIds: { $nin: [req.token.UserId] } },
                        { OpenByUserIds: { $nin: [req.token.UserId] } },
                    ],
                },
            ],
        }).exec();
        return res.status(HttpStatusCode.OK).json({
            data: { count: pendingNotificationsCount },
            message: constants.SUCCESS_GET_NOTIFICATION,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all Notification by User Id
exports.GetAllNotificationByUser = async function (req, res) {
    try {
        var responseData = {};

        const currentDate = await common.getDate();
        const lastWeekDate = new Date(currentDate.setDate(currentDate.getDate() - 7));

        // get pending notification count
        responseData.PendingNotificationsCount = await Notification.countDocuments({
            $and: [
                { BranchId: Number(req.token.BranchId) },
                {
                    $and: [
                        { UserIds: { $in: [req.token.UserId] } },
                        { ReadByUserIds: { $nin: [req.token.UserId] } },
                        { OpenByUserIds: { $nin: [req.token.UserId] } },
                    ],
                },
            ],
        }).exec();

        // get all notification related to current user
        responseData.NotificationsData = await Notification.find()
            .and({
                CreatedOn: { $gte: lastWeekDate },
                BranchId: Number(req.token.BranchId),
                UserIds: { $in: [req.token.UserId] },
                OpenByUserIds: { $nin: [req.token.UserId] },
            })
            .sort({ CreatedOn: -1 });

        // responseData.NotificationsData = await Notification.find().and({
        //     CreatedOn: { $gte: lastWeekDate }
        // }).or({
        //     $and: [
        //         { BranchId: Number(req.token.BranchId) },
        //         { UserIds: { $in: [req.token.UserId] } }
        //     ]
        // }).sort({ CreatedOn: -1 })

        responseData.NotificationsData = JSON.parse(JSON.stringify(responseData.NotificationsData));
        responseData.NotificationsData.forEach((data) => {
            data.Status = enums.NotificationStatus.Pending.key;
            if (data.ReadByUserIds.includes(req.token.UserId)) data.Status = enums.NotificationStatus.Read.key;
            if (data.OpenByUserIds.includes(req.token.UserId)) data.Status = enums.NotificationStatus.Opened.key;
        });

        // update status to Read for current user's all notification
        await Notification.updateMany(
            {
                $and: [
                    { UserIds: { $in: [req.token.UserId] } },
                    { ReadByUserIds: { $nin: [req.token.UserId] } },
                    { OpenByUserIds: { $nin: [req.token.UserId] } },
                    { BranchId: Number(req.token.BranchId) },
                ],
            },
            {
                $addToSet: { ReadByUserIds: req.token.UserId },
            }
        );

        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            message: constants.SUCCESS_GET_NOTIFICATION,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Update Notification Status By Id
exports.UpdateNotificationStatus = async function (req, res) {
    try {
        // eslint-disable-next-line no-unused-vars
        var responseData = await Notification.updateOne(
            {
                _id: req.body.Id,
            },
            { $addToSet: { OpenByUserIds: req.token.UserId } }
        );

        return res.json({
            status: HttpStatusCode.OK,
            message: constants.SUCCESS_UPDATE_NOTIFICATION_STATUS,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
