const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const fs = require('fs');
const handlebars = require('handlebars');
const puppeteer = require('puppeteer');
const db = require('../../models');
const enums = require('../../enum');
const common = require('../../utilities/common-function.js');
const moment = require('moment');
const config = require('../../config.json');
const ChatList = require('../../mongoModels/ChatList');
const ChatMessage = require('../../mongoModels/ChatMessage');
const ChatGroupMessage = require('../../mongoModels/ChatGroupMessage');
const ChatGroupMessageStatus = require('../../mongoModels/ChatGroupMessageStatus');
const validator = require('../../utilities/validate-data');
const PinnedMessage = require('../../mongoModels/PinnedMessage.js');

const chatDeleteModel = {
    SenderId: 'required',
};

const chatGroupModel = {
    ChatGroupId: 'required',
};

// Get all chat
exports.GetAllChatList = async function (req, res) {
    try {
        var userId = req?.token?.StudentUserId ? req.token.StudentUserId : req?.token?.UserId
        var whereCondition = {};
        if (req.query.IsGroup == 0) {
            whereCondition = {
                ChatGroupId: null,
            };
        } else if (req.query.IsGroup == 1) {
            whereCondition = {
                ChatGroupId: { $ne: null },
            };
        }

        // get chat list
        let responseData = await ChatList.find({
            UserId: userId,
            IsExited: false,
            ...whereCondition,
        }).sort({ UpdatedOn: -1 });

        // When a parent login, retrieve the associated student's profile details
        let dbStudentUserDetail = null;

        if (req?.token?.StudentUserId) {
            dbStudentUserDetail = await db.User.findOne({
                attributes: [
                    'Id',
                    [Sequelize.literal('UserProfile.Id'), 'StudentProfileId'],
                    [Sequelize.literal('UserProfile.UserProfileImage'), 'StudentProfileImage'],
                    [
                        Sequelize.fn(
                            'CONCAT',
                            Sequelize.col('User.FirstName'),
                            ' ',
                            Sequelize.col('User.LastName')
                        ),
                        'StudentFullName'
                    ]
                ],
                where: {
                    Id: userId
                },
                include: [
                    {
                        model: db.UserProfile,
                        attributes: [],
                    }
                ],
                raw: true
            });
        }

        // get user data
        let dbUserList = [];
        if (responseData.map((e) => e._doc.ChatUserId).length > 0) {
            dbUserList = await db.User.findAll({
                attributes: [
                    'Id',
                    'UserProfileId',
                    'FirstName',
                    'LastName',
                    [Sequelize.literal('UserProfile.UserProfileImage'), 'UserProfileImage'],
                ],
                where: {
                    Id: { $in: responseData.map((e) => e._doc.ChatUserId) },
                },
                include: [
                    {
                        model: db.UserProfile,
                        attributes: [],
                    },
                ],
                raw: true,
                // attributes: {
                //     include: [
                //         [Sequelize.literal('UserProfile.UserProfileImage'), 'UserProfileImage'],
                //     ]
                // },
            });
        }

        // get groups data
        let dbGroupList = [];
        if (responseData.map((e) => e._doc.ChatGroupId).length > 0) {
            dbGroupList = await db.ChatGroup.findAll({
                where: {
                    Id: { $in: responseData.map((e) => e._doc.ChatGroupId) },
                },
            });
        }

        // set data
        responseData.forEach((data) => {
            // set user info
            let dbUser = dbUserList.find((e) => e.Id == data._doc.ChatUserId);
            if (dbUser) {
                data._doc.SenderFullName = (dbUser.FirstName ?? '') + ' ' + (dbUser.LastName ?? '');
                data._doc.SenderProfileImage = dbUser.UserProfileImage;
                let socketUser = global.users.find((e) => e.UserId == data._doc.ChatUserId);
                data._doc.IsOnline = socketUser ? true : false;
            }

            // set group info
            let dbGroup = dbGroupList.find((e) => e.Id == data._doc.ChatGroupId);
            if (dbGroup) {
                data._doc.GroupName = dbGroup.Name;
                data._doc.GroupIcon = dbGroup.Icon;
            }
        });

        responseData = responseData.filter((data) => data._doc.SenderFullName || data._doc.GroupName);
        return res.json({
            data: responseData,
            studentDetail: dbStudentUserDetail,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get all chat messages
exports.GetAllChatMessage = async function (req, res) {
    try {
        let responseData = {};
        let currentDate = await common.getDate();

        var userId = req?.token?.StudentUserId ? req.token.StudentUserId : req?.token?.UserId
        // if group chat
        if (req.body.ChatGroupId) {

            const groupMember = await db.ChatGroupMember.findOne({
                where: {
                    ChatGroupId: req.body.ChatGroupId,
                    UserId: userId,
                    // IsDeleted: true,
                },
            });

            let messageFilter = {
                ChatGroupId: req.body.ChatGroupId,
                IsDeleted: false,
            };

            if (groupMember?.CreatedOn && !groupMember?.UpdatedOn) {
                messageFilter.CreatedOn = { $gte: groupMember.CreatedOn };
            } else if (groupMember?.CreatedOn && groupMember?.UpdatedOn) {
                messageFilter.CreatedOn = { $gte: groupMember.UpdatedOn };
            }

            // get group messages
            let dbChatGroupMessages = await ChatGroupMessage.aggregate([
                {
                    $match: messageFilter,
                },
                { $sort: { CreatedOn: -1 } },
                { $skip: req.body.state.skip },
                { $limit: req.body.state.take },
            ]);

            dbChatGroupMessages.sort((a, b) => (a.CreatedOn > b.CreatedOn ? 1 : b.CreatedOn > a.CreatedOn ? -1 : 0));

            const TotalMessages = await ChatGroupMessage.countDocuments({
                ChatGroupId: req.body.ChatGroupId,
                IsDeleted: false,
            });

            const ChatListData = await ChatList.find({
                ChatGroupId: req.body.ChatGroupId,
                UserId: userId,
                IsDeleted: false,
                IsExited: false
            });

            // let dbPinMessageData = await PinnedMessage.aggregate([
            //     {
            //         $lookup: {
            //             from: 'ChatGroupMessage',
            //             localField: 'ChatGroupMessageId',
            //             foreignField: '_id',
            //             as: 'PinnedWithChatGroupMessage',
            //         },
            //     },
            //     {
            //         $unwind: '$PinnedWithChatGroupMessage', // Unwind the array
            //     },
            //     {
            //         $match: {
            //             'PinnedWithChatGroupMessage.ChatGroupId': req.body.ChatGroupId,
            //             UnpinnedBy: null,
            //         },
            //     },
            // ]);

            // get group members info
            let dbGroupMembers = await db.ChatGroupMember.findAll({
                where: {
                    ChatGroupId: req.body.ChatGroupId,
                },
                attributes: {
                    include: [
                        [Sequelize.literal('UserIdData.FirstName'), 'FirstName'],
                        [Sequelize.literal('UserIdData.LastName'), 'LastName'],
                        [Sequelize.col('UserIdData.UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                        [Sequelize.literal('ChatGroup.Name'), 'GroupName'],
                        [Sequelize.literal('ChatGroup.Icon'), 'GroupIcon'],
                        [Sequelize.literal('ChatGroup.Description'), 'GroupDescription'],
                    ],
                },
                include: [
                    {
                        model: db.User,
                        as: 'UserIdData',
                        attributes: [],
                        include: [
                            {
                                model: db.UserProfile,
                                as: 'UserProfileIdData',
                                attributes: [],
                            },
                        ],
                    },
                    {
                        model: db.ChatGroup,
                        attributes: [],
                    },
                ],
            });

            dbChatGroupMessages.forEach((msg) => {
                let senderUser = dbGroupMembers.find((e) => e.UserId == msg.SenderId);
                if (senderUser) {
                    msg.FullName = senderUser.dataValues.FirstName + ' ' + (senderUser.dataValues.LastName ?? '');
                    msg.UserProfileImage = senderUser.dataValues.UserProfileImage;
                }
            });

            // update mapping entries for user message status

            await ChatGroupMessageStatus.updateOne(
                {
                    ChatGroupMessageId: { $in: dbChatGroupMessages.map((e) => e._id) },
                    UserId: userId,
                },
                {
                    $set: {
                        Status: enums.MessageStatus.Read.value,
                        UpdatedDate: currentDate,
                    },
                }
            );

            responseData = {
                GroupProfileData: {
                    Id: dbGroupMembers[0]?.dataValues?.ChatGroupId,
                    Name: dbGroupMembers[0]?.dataValues?.GroupName,
                    Icon: dbGroupMembers[0]?.dataValues?.GroupIcon,
                    Description: dbGroupMembers[0]?.dataValues?.GroupDescription,
                },
                ChatMessages: dbChatGroupMessages,
                GroupMembers: dbGroupMembers?.filter((e) => !e.IsDeleted),
                TotalMessages: TotalMessages,
                ChatListData: ChatListData[0],
                // PinMessageData: dbPinMessageData[0],
            };
        }
        // if single chat
        else {
            // get one to one chat
            let dbChatMessage = await ChatMessage.aggregate([
                {
                    $match: {
                        $or: [
                            {
                                $and: [{ ReceiverId: userId }, { SenderId: req.body.SenderId }],
                            },
                            {
                                $and: [{ ReceiverId: req.body.SenderId }, { SenderId: userId }],
                            },
                        ],
                        DeletedForUserIds: { $nin: [userId] },
                    },
                },
                { $sort: { CreatedOn: -1 } },
                { $skip: req.body.state.skip },
                { $limit: req.body.state.take },
            ]);

            dbChatMessage.sort((a, b) => (a.CreatedOn > b.CreatedOn ? 1 : b.CreatedOn > a.CreatedOn ? -1 : 0));

            const TotalMessages = await ChatMessage.countDocuments({
                $or: [
                    {
                        $and: [{ ReceiverId: userId }, { SenderId: req.body.SenderId }],
                    },
                    {
                        $and: [{ ReceiverId: req.body.SenderId }, { SenderId: userId }],
                    },
                ],
                DeletedForUserIds: { $nin: [userId] },
            });
            responseData.TotalMessages = TotalMessages;

            // let dbPinMessageData = await PinnedMessage.aggregate([
            //     {
            //         $lookup: {
            //             from: 'ChatMessage',
            //             localField: 'ChatMessageId',
            //             foreignField: '_id',
            //             as: 'PinnedWithChatMessage',
            //         },
            //     },
            //     {
            //         $unwind: '$PinnedWithChatMessage', // Unwind the array
            //     },
            //     {
            //         $match: {
            //             $or: [
            //                 {
            //                     $and: [
            //                         { 'PinnedWithChatMessage.ReceiverId': req.token.UserId },
            //                         { 'PinnedWithChatMessage.SenderId': req.body.SenderId },
            //                     ],
            //                 },
            //                 {
            //                     $and: [
            //                         { 'PinnedWithChatMessage.ReceiverId': req.body.SenderId },
            //                         { 'PinnedWithChatMessage.SenderId': req.token.UserId },
            //                     ],
            //                 },
            //             ],
            //             UnpinnedBy: null,
            //         },
            //     },
            // ]);

            // get user profile data
            responseData.SenderUserData = await db.User.findOne({
                where: { Id: req.body.SenderId },
                include: [
                    {
                        model: db.UserProfile,
                        attributes: [],
                    },
                ],
                attributes: {
                    include: [[Sequelize.literal('UserProfile.UserProfileImage'), 'UserProfileImage'], 'FirstName', 'LastName'],
                    exclude: ['Password', 'Username', 'VerificationCode', 'ModuleTourJson'],
                },
            });

            responseData.SenderUserData.dataValues.ProfilePicture = responseData.SenderUserData.dataValues.ProfilePath;
            delete responseData.SenderUserData.dataValues.ProfilePath;
            let socketUser = global.users.find((e) => e.UserId == req.body.SenderId);
            responseData.SenderUserData.dataValues.IsOnline = socketUser ? true : false;

            responseData.ChatMessages = dbChatMessage;
            // responseData.PinMessageData = dbPinMessageData[0];

            responseData.SenderUserData.dataValues.FullName =
                responseData.SenderUserData.dataValues.FirstName + ' ' + (responseData.SenderUserData.dataValues.LastName ?? '');
            responseData.ChatMessages.forEach((message) => {
                message.FullName = responseData.SenderUserData.dataValues.FullName;
            });

            // update message status
            await ChatMessage.updateMany(
                {
                    SenderId: req.body.SenderId,
                    ReceiverUserId: userId,
                    IsDeleted: false,
                },
                {
                    $set: {
                        Status: enums.MessageStatus.Read.value,
                        UpdatedOn: currentDate,
                    },
                }
            );
        }

        // set chat message sender or not
        responseData.ChatMessages.forEach((data) => {
            if (data.SenderId == userId) {
                data.IsCurrentUserSender = true;
            } else {
                data.IsCurrentUserReceiver = true;
            }
        });

        // update chat list status
        let chatListCond = { UserId: userId };
        if (req.body.ChatGroupId) chatListCond.ChatGroupId = req.body.ChatGroupId;
        else chatListCond.ChatUserId = req.body.SenderId;
        await ChatList.updateOne(chatListCond, {
            Status: enums.MessageStatus.Read.value,
            TotalUnread: 0,
        });

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get group message user status
exports.GetGroupMessageUserStatus = async function (req, res) {
    try {
        // get group members info
        let responseData = await db.ChatGroupMember.findAll({
            where: {
                ChatGroupId: Number(req.params.groupMessageId),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'LastName'],
                    [Sequelize.col('UserIdData.UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('ChatGroup.Name'), 'GroupName'],
                    [Sequelize.literal('ChatGroup.Icon'), 'GroupIcon'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfileIdData',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.ChatGroup,
                    attributes: [],
                },
            ],
        });

        // get group chat messages status
        let dbChatGroupMessageStatus = await ChatGroupMessageStatus.find({
            ChatGroupMessageId: req.params.groupMessageId,
        });

        responseData.forEach((member) => {
            let dbUsersMessageStatus = dbChatGroupMessageStatus.find((e) => e._doc.UserId == member.UserId);
            if (dbUsersMessageStatus) {
                member.dataValues.Status = dbUsersMessageStatus._doc.Status;
                member.dataValues.StatusUpdatedOn = dbUsersMessageStatus._doc.UpdatedOn;
            }
        });

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//create chat
exports.CreateChat = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, {
            ChatUserId: 'required',
        });
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        let currentDate = await common.getDate();

        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        let responseData = await ChatList.updateOne(
            {
                UserId: userId,
                ChatUserId: req.body.ChatUserId,
            },
            {
                UserId: userId,
                ChatUserId: req.body.ChatUserId,
                UpdatedOn: currentDate,
                IsDeleted: false,
            },
            { upsert: true }
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create chat message
exports.CreateChatMessage = async function (req, res) {
    try {
        // create chat message
        let createdMsgObj = {};
        let chatListCond = {};
        let chatListToUpdate = [];
        let currentDate = await common.getDate();
        let messageDate = moment().format();
        let receiverSocketUser = [];

        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId
        if (req.body.ChatGroupId) {
            const currentMember = await db.ChatGroupMember.findOne({
                where: {
                    UserId: userId,
                    ChatGroupId: req.body.ChatGroupId,
                    IsDeleted: true,
                }
            })
            if (currentMember) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'You are no more member of this group'
                })
            }

            // create message
            createdMsgObj = await ChatGroupMessage.create({
                SenderId: userId,
                ChatGroupId: req.body.ChatGroupId,
                Message: req.body.Message,
                Audio: req.body.Audio,
                Attachment: req.body.Attachment,
                IsDeleted: false,
                CreatedOn: messageDate,
            });

            // create mapping entries for user message status
            let groupMembers = await db.ChatGroupMember.findAll({
                where: { ChatGroupId: req.body.ChatGroupId, IsDeleted: false },
                attributes: {
                    include: [
                        [Sequelize.literal('ChatGroup.Name'), 'GroupName'],
                        [Sequelize.literal('ChatGroup.Icon'), 'GroupIcon'],
                    ],
                },
                include: [
                    {
                        model: db.ChatGroup,
                        attributes: [],
                    },
                ],
            });
            createdMsgObj._doc.GroupMemberUserIds = groupMembers.map((e) => e.dataValues.UserId);
            createdMsgObj._doc.GroupName = groupMembers[0].dataValues.GroupName;
            createdMsgObj._doc.GroupIcon = groupMembers[0].dataValues.GroupIcon;
            chatListToUpdate = groupMembers.map((e) => e.UserId);
            let memberMessageStatus = [];
            groupMembers.forEach((mem) => {
                let msgStatus = enums.MessageStatus.UnRead.value;
                if (mem.UserId == userId) {
                    msgStatus = enums.MessageStatus.Read.value;
                }
                memberMessageStatus.push({
                    ChatGroupMessageId: createdMsgObj._id,
                    UserId: mem.UserId,
                    Status: msgStatus,
                    CreatedOn: currentDate,
                });
            });
            ChatGroupMessageStatus.insertMany(memberMessageStatus);
            chatListCond.ChatGroupId = req.body.ChatGroupId;
            receiverSocketUser = global.users.filter((e) => groupMembers.map((f) => f.UserId).includes(e.UserId));
        } else {
            createdMsgObj = await ChatMessage.create({
                SenderId: userId,
                ReceiverId: req.body.ReceiverId,
                Message: req.body.Message,
                Audio: req.body.Audio,
                Attachment: req.body.Attachment,
                Status: enums.MessageStatus.UnRead.value,
                IsDeleted: false,
                CreatedOn: messageDate,
            });
            chatListCond.ChatUserId = userId;
            chatListToUpdate = [req.body.ReceiverId];
            receiverSocketUser = global.users.filter((e) => e.UserId == req.body.ReceiverId || e.UserId == userId);
        }

        const dbUser = await db.User.findOne({
            where: {
                Id: userId,
                IsDeleted: false
            },
            attributes: ['FirstName', 'LastName',
                [Sequelize.col('UserProfile.UserProfileImage'), 'UserProfileImage']
            ],
            include: [
                {
                    model: db.UserProfile,
                    attributes: []
                }
            ],
            raw: true,
            nest: true
        })
        createdMsgObj._doc.ChatGroupId = req.body.ChatGroupId;
        createdMsgObj._doc.FirstName = dbUser.FirstName;
        createdMsgObj._doc.LastName = dbUser.LastName;
        createdMsgObj._doc.FullName = dbUser.FirstName + ' ' + (dbUser.LastName ?? '');
        createdMsgObj._doc.SenderProfileImage = dbUser.UserProfileImage;
        createdMsgObj._doc.IsCurrentUserReceiver = true;
        createdMsgObj._doc.IsCurrentUserSender = false;
        let receiverSocketIds = receiverSocketUser.length > 0 ? receiverSocketUser.map((e) => e.SocketId) : [];
        // let socketUser = global.users.find(e => e.UserId == req.token.UserId)
        if (receiverSocketIds.length > 0) {
            receiverSocketIds.forEach((soc) => {
                global.io.to(soc).emit('new-message', createdMsgObj);
            });
        }
        createdMsgObj._doc.IsCurrentUserReceiver = false;
        createdMsgObj._doc.IsCurrentUserSender = true;

        updateChatList(req, res, chatListToUpdate, chatListCond, currentDate);

        return res.json({
            status: HttpStatusCode.OK,
            data: createdMsgObj,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function updateChatList(req, res, chatListToUpdate, chatListCond, currentDate) {
    try {
        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        // update chat list of users
        for (let i = 0; i < chatListToUpdate.length; i++) {
            chatListCond.UserId = chatListToUpdate[i];
            // reciever entry
            await ChatList.updateOne(
                chatListCond,
                {
                    UserId: chatListToUpdate[i],
                    ChatUserId: req.body.ChatGroupId ? null : userId,
                    ChatGroupId: req.body.ChatGroupId,
                    Message: req.body.Message,
                    Audio: req.body.Audio,
                    Attachment: req.body.Attachment,
                    Status: chatListToUpdate[i] == userId ? enums.MessageStatus.Read.value : enums.MessageStatus.UnRead.value,
                    UpdatedOn: currentDate,
                    $inc: { TotalUnread: chatListToUpdate[i] == userId ? 0 : 1 },
                    IsDeleted: false,
                },
                { upsert: true }
            );

            // own entry
            if (!req.body.ChatGroupId) {
                chatListCond = {
                    UserId: chatListCond.ChatUserId,
                    ChatUserId: chatListCond.UserId,
                };
                await ChatList.updateOne(
                    chatListCond,
                    {
                        UserId: req.body.ChatGroupId ? null : userId,
                        ChatUserId: chatListToUpdate[i],
                        ChatGroupId: req.body.ChatGroupId,
                        Message: req.body.Message,
                        Audio: req.body.Audio,
                        Attachment: req.body.Attachment,
                        Status: enums.MessageStatus.Read.value,
                        UpdatedOn: currentDate,
                        TotalUnread: 0,
                        IsDeleted: false,
                    },
                    { upsert: true }
                );
            }
        }
        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

//! Not using and also not working.
// bulk forward chat message
exports.BulkForwardChatMessage = async function (req, res) {
    try {
        let IsChatGroup = false;
        let MessageIds = [1, 2, 3];
        // let ChatListData = [{ ChatUserId }, { ChatGroupId }]
        // get messages
        let dbMessages = [];
        if (IsChatGroup) {
            dbMessages = await ChatGroupMessage.find({
                _id: { $in: MessageIds },
            });
        } else {
            dbMessages = await ChatMessage.find({
                _id: { $in: MessageIds },
            });
        }
        // generate data to create
        let chatMessageToInsert = [];
        let chatGroupMessageToInsert = [];
        req.body.ChatListData.forEach((data) => {
            if (data.ChatUserId) {
                dbMessages.forEach((msg) => {
                    chatMessageToInsert.push({
                        SenderId: req.token.UserId,
                        ReceiverId: data.ChatUserId,
                        Message: msg.Message,
                        Attachment: msg.Attachment,
                        IsForwarded: true,
                    });
                });
            } else {
                dbMessages.forEach((msg) => {
                    chatGroupMessageToInsert.push({
                        SenderId: req.token.UserId,
                        ChatGroupId: data.ChatGroupId,
                        Message: msg.Message,
                        Attachment: msg.Attachment,
                        IsForwarded: true,
                    });
                });
            }
        });

        // Bulk Forward chat message
        let createdMsgObj = {};
        let chatListCond = {};
        let chatListToUpdate = [];
        let currentDate = await common.getDate();
        let receiverSocketUser = [];

        if (chatGroupMessageToInsert.length > 0) {
            // create message
            createdMsgObj = await ChatGroupMessage.insertMany(chatGroupMessageToInsert);

            // create mapping entries for user message status
            let groupMembers = await db.ChatGroupMember.findAll({
                where: { ChatGroupId: { $in: chatGroupMessageToInsert.map((e) => e.ChatGroupIds) } },
                attributes: {
                    include: [
                        [Sequelize.literal('ChatGroup.Name'), 'GroupName'],
                        [Sequelize.literal('ChatGroup.Icon'), 'GroupIcon'],
                    ],
                },
                include: [
                    {
                        model: db.ChatGroup,
                        attributes: [],
                    },
                ],
            });

            createdMsgObj._doc.GroupMemberUserIds = groupMembers.map((e) => e.dataValues.UserId);
            createdMsgObj._doc.GroupName = groupMembers[0].dataValues.GroupName;
            createdMsgObj._doc.GroupIcon = groupMembers[0].dataValues.GroupIcon;
            chatListToUpdate = groupMembers.map((e) => e.UserId);
            let memberMessageStatus = [];
            groupMembers.forEach((mem) => {
                let msgStatus = enums.MessageStatus.UnRead.value;
                if (mem.UserId == req.token.UserId) {
                    msgStatus = enums.MessageStatus.Read.value;
                }
                memberMessageStatus.push({
                    ChatGroupMessageId: createdMsgObj._id,
                    UserId: mem.UserId,
                    Status: msgStatus,
                    CreatedOn: currentDate,
                });
            });
            ChatGroupMessageStatus.insertMany(memberMessageStatus);
            chatListCond.ChatGroupId = req.body.ChatGroupId;
            receiverSocketUser = global.users.filter((e) => groupMembers.map((f) => f.UserId).includes(e.UserId));
        } else {
            createdMsgObj = await ChatMessage.insertMany(chatMessageToInsert);

            chatListCond.ChatUserId = req.token.UserId;
            chatListToUpdate = [req.body.ReceiverId];
            receiverSocketUser = global.users.filter((e) => e.UserId == req.body.ReceiverId || e.UserId == req.token.UserId);
        }

        createdMsgObj._doc.ChatGroupId = req.body.ChatGroupId;
        createdMsgObj._doc.FirstName = req.token.FirstName;
        createdMsgObj._doc.LastName = req.token.LastName;
        createdMsgObj._doc.FullName = req.token.FirstName + ' ' + (req.token.LastName ?? '');
        createdMsgObj._doc.SenderProfileImage = req.token.ProfilePicture;
        createdMsgObj._doc.IsCurrentUserReceiver = true;
        createdMsgObj._doc.IsCurrentUserSender = false;
        let receiverSocketIds = receiverSocketUser.length > 0 ? receiverSocketUser.map((e) => e.SocketId) : [];
        // let socketUser = global.users.find(e => e.UserId == req.token.UserId)
        if (receiverSocketIds.length > 0) {
            receiverSocketIds.forEach((soc) => {
                global.io.to(soc).emit('new-message', createdMsgObj);
            });
        }
        createdMsgObj._doc.IsCurrentUserReceiver = false;
        createdMsgObj._doc.IsCurrentUserSender = true;

        updateChatList(req, res, chatListToUpdate, chatListCond, currentDate);

        return res.json({
            status: HttpStatusCode.OK,
            data: createdMsgObj,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// delete chat message
exports.DeleteChatMessage = async function (req, res) {
    try {
        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        // delete group chat message
        if (req.body.IsGroup == true) {
            await ChatGroupMessage.update(
                {
                    IsDeleted: true,
                    UpdatedDate: moment().format(),
                },
                {
                    where: {
                        _id: req.body._id,
                    },
                }
            );
            global.io.emit('delete-message', {
                _id: req.body._id,
                SenderUserId: userId,
                ChatGroupId: req.body.ChatGroupId,
            });
            await ChatGroupMessageStatus.destroy({
                where: {
                    ChatGroupMessageId: req.body._id,
                },
            });
        } else {
            // delete single chat
            await ChatMessage.update(
                {
                    IsDeleted: true,
                    UpdatedDate: moment().format(),
                },
                {
                    where: {
                        _id: req.body._id,
                    },
                }
            );
            let socketUser = global.users.find((e) => e.UserId == req.body.ReceiverUserId);
            if (socketUser)
                global.io.emit('delete-message', {
                    _id: req.body._id,
                    SenderUserId: userId,
                    ReceiverUserId: req.body.ReceiverUserId,
                });
        }

        return res.json({
            status: HttpStatusCode.OK,
            message: 'Message deleted!',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// message read by user
exports.ReadMessageByUser = async function (req, res) {
    try {
        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId
        // update mapping entries for user message status
        if (req.body.GroupMessageId)
            await ChatGroupMessageStatus.update(
                { Status: enums.MessageStatus.Read.value, UpdatedDate: moment().format() },
                {
                    where: {
                        GroupMessageId: req.body.GroupMessageId,
                        UserId: userId,
                    },
                }
            );
        // update message status
        if (req.body.MessageId)
            await ChatMessage.update(
                {
                    Status: enums.MessageStatus.Read.value,
                },
                {
                    where: {
                        _id: req.body.MessageId,
                    },
                }
            );

        return res.json({
            Status: HttpStatusCode.OK,
            ResponseData: 'Message read!',
            Error: null,
            IsSuccessful: true,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//! Not using and not working.
// archive chat
exports.ArchiveChat = async function (req, res) {
    try {
        if (req.body.IsGroup) {
            let dbGroupArchive = await db.goparent_group_chat_archive.findOne({
                where: {
                    UserId: req.token.UserId,
                    ChatGroupId: req.body.ChatGroupId,
                },
            });
            if (dbGroupArchive) {
                await db.goparent_group_chat_archive.update(
                    {
                        UpdatedDate: await common.getDate(),
                        IsArchived: true,
                    },
                    {
                        where: {
                            Id: dbGroupArchive.dataValues.Id,
                        },
                    }
                );
            } else {
                await db.goparent_group_chat_archive.create({
                    CreatedOn: await common.getDate(),
                    UserId: req.token.UserId,
                    ChatGroupId: req.body.ChatGroupId,
                    IsArchived: true,
                });
            }
        } else {
            await db.goparent_friends.update(
                {
                    UpdatedDate: moment().format(),
                    UpdatedBy: req.token.UserId,
                    IsArchive: true,
                },
                {
                    where: {
                        Id: req.body.Id,
                    },
                }
            );
        }

        return res.json({
            Status: HttpStatusCode.OK,
            ResponseData: 'Chat archived!',
            Error: null,
            IsSuccessful: true,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//! Not using and not working.
// unarchive chat
exports.UnArchiveChat = async function (req, res) {
    try {
        if (req.body.IsGroup) {
            await db.goparent_group_chat_archive.destroy({
                where: {
                    UserId: req.token.UserId,
                    ChatGroupId: req.body.ChatGroupId,
                },
            });
        } else {
            await db.goparent_friends.update(
                {
                    UpdatedDate: moment().format(),
                    UpdatedBy: req.token.UserId,
                    IsArchive: false,
                },
                {
                    where: {
                        Id: req.body.Id,
                    },
                }
            );
        }

        return res.json({
            Status: HttpStatusCode.OK,
            ResponseData: 'Chat un-archived!',
            Error: null,
            IsSuccessful: true,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//! Not using and not working.
// download chat messages
exports.DownloadChatMessages = async function (req, res) {
    let page, browser;
    try {
        let responseData = [];
        let dataToReplace = {};
        let tokenData = await common.getDecodedToken('Bearer ' + req.query.token);
        // get all group members
        if (req.query.IsGroup == 'true') {
            let groupChat = await ChatGroupMessage.findAll({
                where: {
                    ChatGroupId: Number(req.query.ChatGroupId),
                    IsDeleted: false,
                },
                attributes: {
                    include: [
                        [Sequelize.literal('SenderIdData.FullName'), 'FullName'],
                        [Sequelize.literal('SenderIdData.ProfilePath'), 'ProfilePicture'],
                    ],
                },
                include: [
                    {
                        model: db.AspNetUsers,
                        as: 'SenderIdData',
                        attributes: [],
                    },
                ],
                order: [['CreatedOn', 'ASC']],
            });
            let dbGroup = await db.goparent_group_chat.findOne({
                where: {
                    Id: Number(req.query.ChatGroupId),
                    IsActive: true,
                },
            });
            let profilePic = dbGroup.Icon;
            if (profilePic == '' || !profilePic) profilePic = config.DefaultProfilePicture;
            dataToReplace = { ChatUserFullName: dbGroup.Name, ChatUserProfilePicture: profilePic };
            responseData = groupChat;
        } else {
            // get one to one chat
            let singleChat = await ChatMessage.findAll({
                where: {
                    [Op.and]: [
                        {
                            [Op.or]: [{ SenderId: tokenData.UserId }, { SenderId: req.query.UserId }],
                        },
                        {
                            [Op.or]: [{ ReceiverUserId: req.query.UserId }, { ReceiverUserId: tokenData.UserId }],
                        },
                    ],
                    IsDeleted: false,
                },
                attributes: {
                    include: [
                        [Sequelize.literal('SenderIdData.FullName'), 'FullName'],
                        [Sequelize.literal('SenderIdData.ProfilePath'), 'ProfilePicture'],
                    ],
                },
                include: [
                    {
                        model: db.AspNetUsers,
                        as: 'SenderIdData',
                        attributes: [],
                    },
                    {
                        model: db.AspNetUsers,
                        as: 'ReceiverUserIdData',
                        attributes: [],
                    },
                ],
                order: [['CreatedOn', 'ASC']],
            });

            // get user profile data
            let dbUser = await db.AspNetUsers.findOne({
                where: { Id: req.query.UserId },
                attributes: ['FullName', 'ProfilePath'],
            });
            let profilePic = dbUser.ProfilePath;
            if (profilePic == '' || !profilePic) profilePic = config.DefaultProfilePicture;
            dataToReplace = { ChatUserFullName: dbUser.FullName, ChatUserProfilePicture: profilePic };
            responseData = singleChat;
        }

        responseData.forEach((data) => {
            data.dataValues.IsCurrentUserSender = data.dataValues.SenderId == tokenData.UserId;
            data.dataValues.IsCurrentUserReceiver = data.dataValues.ReceiverUserId == tokenData.UserId;
        });

        var html = await common.readFileAsync(__dirname + '/chat-messages.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));
        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium'
        });
        dataToReplace.ChatMessages = '';
        await responseData.forEach(async (msg) => {
            let datetime = await common.getFromFormat(msg.CreatedOn, 'dd-mm-yyyy hh:ii');
            if (msg.dataValues.IsCurrentUserSender) {
                dataToReplace.ChatMessages += `<div class="conversation m-0 mt-1 mb-2 p-0">
                                                    <div class="message right">
                                                        <div class="message_user_details">
                                                            <h5>${msg.dataValues.FullName}</h5>
                                                            <p class="m-0 p-0">${datetime}</p>
                                                        </div>
                                                        <div class="message_and_attachment">
                                                            <p class="conversation-text m-0 mr-2">${msg.Message}</p>
                                                        </div>
                                                    </div>
                                                </div>`;
            } else {
                dataToReplace.ChatMessages += `<div class="conversation m-0 mt-1 mb-2 p-0">
                                                    <div class="message">
                                                        <div class="message_user_details">
                                                            <h5>${msg.dataValues.FullName}</h5>
                                                            <p class="m-0 p-0">${datetime}</p>
                                                        </div>
                                                        <div class="message_and_attachment">
                                                            <p class="conversation-text m-0 ml-2">${msg.Message}</p>
                                                        </div>
                                                    </div>
                                                </div>`;
            }
        });
        var htmlToSend = template(dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend);
        // We use pdf function to generate the pdf in the same folder as this file.
        const buffer = await page.pdf({ format: 'A4', printBackground: true });
        await page.close();
        await browser.close();

        let fileName = dataToReplace.ChatUserFullName + '_' + new Date().getTime() + '.pdf';
        res.setHeader('Content-disposition', 'attachment; filename=' + fileName.replace(/ /g, ''));
        res.setHeader('Content-type', 'application/pdf');
        res.end(buffer);
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
};

// delete chat
exports.DeleteChat = async function (req, res) {
    try {
        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        // validate request data
        let { isValidate, validationError } = await validator(req.body, chatDeleteModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });
        }
        await ChatList.updateOne(
            {
                ChatUserId: req.body.SenderId,
                UserId: userId,
            },
            {
                IsDeleted: true,
            }
        );

        // add Current UserId in DeletedByUserId to delete message for current User only.
        await ChatMessage.updateMany(
            {
                $or: [
                    {
                        $and: [{ ReceiverId: userId }, { SenderId: req.body.SenderId }],
                    },
                    {
                        $and: [{ ReceiverId: req.body.SenderId }, { SenderId: userId }],
                    },
                ],
            },
            {
                $addToSet: { DeletedForUserIds: userId },
            }
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: 'Chat deleted.',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// delete chat group
exports.DeleteChatGroup = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, chatGroupModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });
        }

        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        await ChatList.deleteOne({
            ChatGroupId: req.body.ChatGroupId,
            UserId: userId,
        });

        await db.ChatGroupMember.destroy({
            where: {
                ChatGroupId: req.body.ChatGroupId,
                UserId: userId,
            },
        });

        await ChatGroupMessage.updateMany(
            {
                ChatGroupId: req.body.ChatGroupId,
            },
            {
                $addToSet: { DeletedForUserIds: userId },
            }
        );

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: 'Group has been deleted.',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Exit group
exports.ExitGroup = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, chatGroupModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });
        }

        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        let dbChatList = await ChatList.findOne({
            ChatGroupId: req.body.ChatGroupId,
            UserId: userId,
            IsExited: true,
        });
        if (dbChatList) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Chat not found!',
            });
        }

        await db.ChatGroupMember.update(
            {
                IsDeleted: true,
                UpdatedOn: new Date()
            },
            {
                where: {
                    ChatGroupId: req.body.ChatGroupId,
                    UserId: userId,
                },
            }
        );

        await ChatList.updateOne(
            {
                ChatGroupId: req.body.ChatGroupId,
                UserId: userId,
            },
            {
                IsExited: true,
                Message: '',
                Attachment: null,
                TotalUnread: 0
            }
        );
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: 'Exit group successfully!.',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.PinMessage = async function (req, res) {
    try {
        let currentDate = await common.getDate();
        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        if (req.body.ChatGroupMessageId) {
            const dbChatGroupMsg = await ChatGroupMessage.findOne({
                _id: req.body.ChatGroupMessageId,
            });

            if (!dbChatGroupMsg) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Not Found!',
                });
            }

            let dbPinMessageData = await PinnedMessage.aggregate([
                {
                    $lookup: {
                        from: 'ChatGroupMessage',
                        localField: 'ChatGroupMessageId',
                        foreignField: '_id',
                        as: 'PinnedWithChatGroupMessage',
                    },
                },
                {
                    $unwind: '$PinnedWithChatGroupMessage', // Unwind the array
                },
                {
                    $match: {
                        'PinnedWithChatGroupMessage.ChatGroupId': dbChatGroupMsg.ChatGroupId,
                        UnpinnedBy: null,
                    },
                },
            ]);

            const pinnedMessageIds = dbPinMessageData.map((e) => e._id);

            await PinnedMessage.updateMany(
                {
                    _id: { $in: pinnedMessageIds },
                },
                {
                    $set: { UnpinnedBy: userId, UnpinnedOn: currentDate },
                }
            );
        } else {
            const dbChatMsg = await ChatMessage.findOne({
                _id: req.body.ChatMessageId,
            });

            if (!dbChatMsg) {
                return res.status(HttpStatusCode.BAD_REQUEST).json({
                    status: HttpStatusCode.BAD_REQUEST,
                    data: 'Not Found!',
                });
            }
            let dbPinMessageData = await PinnedMessage.aggregate([
                {
                    $lookup: {
                        from: 'ChatMessage',
                        localField: 'ChatMessageId',
                        foreignField: '_id',
                        as: 'PinnedWithChatMessage',
                    },
                },
                {
                    $unwind: '$PinnedWithChatMessage', // Unwind the array
                },
                {
                    $match: {
                        $or: [
                            {
                                $and: [
                                    { 'PinnedWithChatMessage.ReceiverId': dbChatMsg.ReceiverId },
                                    { 'PinnedWithChatMessage.SenderId': dbChatMsg.SenderId },
                                ],
                            },
                            {
                                $and: [
                                    { 'PinnedWithChatMessage.ReceiverId': dbChatMsg.SenderId },
                                    { 'PinnedWithChatMessage.SenderId': dbChatMsg.ReceiverId },
                                ],
                            },
                        ],
                        UnpinnedBy: null,
                    },
                },
            ]);

            const pinnedMessageIds = dbPinMessageData.map((e) => e._id);

            await PinnedMessage.updateMany(
                {
                    _id: { $in: pinnedMessageIds },
                },
                {
                    $set: { UnpinnedBy: userId, UnpinnedOn: currentDate },
                }
            );
        }

        await PinnedMessage.create({
            ChatMessageId: req.body.ChatMessageId,
            ChatGroupMessageId: req.body.ChatGroupMessageId,
            PinnedBy: userId,
            PinnedOn: currentDate,
        });
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: 'Pin message.',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
exports.UnpinMessage = async function (req, res) {
    try {

        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        let currentDate = await common.getDate();
        await PinnedMessage.updateOne(
            {
                _id: req.body._id,
            },
            {
                UnpinnedBy: userId,
                UnpinnedOn: currentDate,
            }
        );
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: 'Unpin message.',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.getPinMessage = async function (req, res) {
    try {
        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        let responseData = {
            PinMessageData: null,
        };
        if (req.body.ChatGroupId) {
            let dbPinMessageData = await PinnedMessage.aggregate([
                {
                    $lookup: {
                        from: 'ChatGroupMessage',
                        localField: 'ChatGroupMessageId',
                        foreignField: '_id',
                        as: 'PinnedWithChatGroupMessage',
                    },
                },
                {
                    $unwind: '$PinnedWithChatGroupMessage', // Unwind the array
                },
                {
                    $match: {
                        'PinnedWithChatGroupMessage.ChatGroupId': req.body.ChatGroupId,
                        UnpinnedBy: null,
                    },
                },
            ]);
            // get group members info
            let dbGroupMembers = await db.ChatGroupMember.findAll({
                where: {
                    ChatGroupId: req.body.ChatGroupId,
                },
                attributes: {
                    include: [
                        [Sequelize.literal('UserIdData.FirstName'), 'FirstName'],
                        [Sequelize.literal('UserIdData.LastName'), 'LastName'],
                    ],
                },
                include: [
                    {
                        model: db.User,
                        as: 'UserIdData',
                        attributes: [],
                    },
                    {
                        model: db.ChatGroup,
                        attributes: [],
                    },
                ],
            });

            let senderUser = dbGroupMembers.find((e) => e.UserId == dbPinMessageData.map((i) => i.PinnedBy));
            if (senderUser) responseData.SenderUserData = senderUser.dataValues.FirstName + ' ' + (senderUser.dataValues.LastName ?? '');

            if (dbPinMessageData.length > 0) {
                responseData.PinMessageData = dbPinMessageData[0];
            }
        } else {
            let dbPinMessageData = await PinnedMessage.aggregate([
                {
                    $lookup: {
                        from: 'ChatMessage',
                        localField: 'ChatMessageId',
                        foreignField: '_id',
                        as: 'PinnedWithChatMessage',
                    },
                },
                {
                    $unwind: '$PinnedWithChatMessage', // Unwind the array
                },
                {
                    $match: {
                        $or: [
                            {
                                $and: [
                                    { 'PinnedWithChatMessage.ReceiverId': userId },
                                    { 'PinnedWithChatMessage.SenderId': req.body.SenderId },
                                ],
                            },
                            {
                                $and: [
                                    { 'PinnedWithChatMessage.ReceiverId': req.body.SenderId },
                                    { 'PinnedWithChatMessage.SenderId': userId },
                                ],
                            },
                        ],
                        UnpinnedBy: null,
                    },
                },
            ]);
            responseData.SenderUserData = await db.User.findOne({
                where: { Id: dbPinMessageData.map((i) => i.PinnedBy) },
                include: [
                    {
                        model: db.UserProfile,
                        attributes: [],
                    },
                ],
                attributes: {
                    include: ['FirstName', 'LastName'],
                    exclude: [
                        'Password',
                        'Username',
                        'VerificationCode',
                        'ModuleTourJson',
                        'BranchId',
                        'CrmBranchId',
                        'IsDeleted',
                        'CreatedBy',
                        'CreatedOn',
                        'UpdatedBy',
                        'UpdatedOn',
                        'FirebaseToken',
                        'PermissionSetId',
                        'UserRoleId',
                        'UserProfileId',
                        'IsAgreeToTerms',
                    ],
                },
            });
            if (dbPinMessageData.length > 0) {
                responseData.PinMessageData = JSON.parse(JSON.stringify(dbPinMessageData[0]));
            }
        }
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
