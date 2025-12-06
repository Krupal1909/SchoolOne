const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const common = require('../../utilities/common-function.js');
const validator = require('../../utilities/validate-data');
const ChatList = require('../../mongoModels/ChatList');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const ChatGroupMessage = require('../../mongoModels/ChatGroupMessage.js');
const ChatGroupMessageStatus = require('../../mongoModels/ChatGroupMessageStatus.js');
const moment = require('moment');

const chatGroupModel = {
    Name: 'required',
};

// create, update and delete - Group
exports.ManageChatGroup = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, chatGroupModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // check duplicate entities
        let isDuplicate = await common.checkDuplicateName(req, con.TABLE_ChatGroup);
        if (isDuplicate) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: con.ERR_ENTITY_CHAT_DUPLICATION,
            });
        }

        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId

        // create object from request data
        let objToManage = new Object({
            Name: String(req.body.Name).trim(),
            Description: String(req.body.Description).trim(),
            Icon: req.body.Icon,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        });

        // it will update existing record
        let resMes, auditAction;
        if (req.body.Id) {
            if (req.body.IsDeleted == true) {
                objToManage.IsDeleted = true;
            }
            objToManage.UpdatedBy = userId;
            objToManage.UpdatedOn = new Date();

            await db.ChatGroup.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            resMes = objToManage.IsDeleted ? con.GROUP_DELETED : con.GROUP_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        }

        // it will create new record
        else {
            req.body.UserIds.push(userId);
            objToManage.CreatedBy = userId;
            objToManage.CreatedOn = await common.getDate();

            let grpCreated = await db.ChatGroup.create(objToManage);
            req.body.ChatGroupId = grpCreated.dataValues.Id;

            resMes = con.GROUP_CREATED;
            auditAction = enums.AuditAction.Created.key;
        }
        updateMappingEntries(req, res);
        auditLog.addAuditLogs(
            AuditModules.ChatGroup,
            auditAction,
            userId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function updateMappingEntries(req, res) {
    try {
        if (req.body.IsDeleted) {
            await db.ChatGroupMember.destroy({
                where: {
                    ChatGroup: req.body.Id,
                },
            });
            return true;
        }

        // destroy mapping which deleted
        if (req.body.Id) {
            await db.ChatGroupMember.destroy({
                where: {
                    ChatGroupId: req.body.Id,
                    UserId: { [Op.in]: req.body.UserData.map((e) => e.UserId).filter((e) => !req.body.UserIds.includes(e)) },
                },
            });
            req.body.UserIds = req.body.UserIds.filter((e) => !req.body.UserData.map((f) => f.UserId).includes(e));
        }

        let dataToInsert = req.body.UserIds.map((m) => {
            let isAdmin = false;

            if (req.token?.StudentUserId) {
                // If parent login and user to add is the student
                isAdmin = m === req.token.StudentUserId;
            } else if (req.token?.UserId) {
                // If normal user login and user to add is the logged-in user
                isAdmin = m === req.token.UserId;
            }

            return {
                ChatGroupId: req.body.Id ?? req.body.ChatGroupId,
                UserId: m,
                IsAdmin: isAdmin,
                CreatedOn: new Date()
            }

        });

        // create chat list entries
        if (!req.body.Id) {
            req.body.UserIds = [...new Set([...req.body.UserIds])];
            let currentDate = await common.getDate();
            let dataToInsert = req.body.UserIds.map(
                (m) =>
                    new Object({
                        ChatGroupId: req.body.ChatGroupId,
                        UserId: m,
                        Message: '',
                        TotalUnread: 0,
                        Status: enums.MessageStatus.UnRead.value,
                        UpdatedOn: currentDate,
                    })
            );
            await ChatList.insertMany(dataToInsert);
        }

        await db.ChatGroupMember.bulkCreate(dataToInsert);
        return true;
    } catch (error) {
        return null;
    }
}

// get Fees Type by Id for edit
exports.GetChatGroupById = async function (req, res) {
    try {

        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId
        let responseData = await db.ChatGroup.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
        });
        responseData.dataValues.GroupMembers = await db.ChatGroupMember.findAll({
            where: {
                ChatGroupId: Number(req.params.id),
                IsDeleted: false
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'LastName'],
                    [Sequelize.col('UserIdData.UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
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
            ],
        });

        responseData.dataValues.IsCreatedByCurrentUser = responseData.dataValues.CreatedBy == userId ? true : false;

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create, update and delete - Group Member
exports.ManageChatGroupMember = async function (req, res) {
    try {
        // check duplicate entities
        if (!req.body.Id && req.body.IsRemoved == false) {
            let isDuplicate = await db.ChatGroupMember.findOne({
                where: {
                    UserId: req.body.UserId,
                    ChatGroupId: req.body.ChatGroupId,
                },
            });
            if (isDuplicate)
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    message: con.ERR_GROUP_MEMBER_EXIST,
                });
        }

        // create object from request data
        let objToManage = new Object({
            ChatGroupId: req.body.ChatGroupId,
            UserId: req.body.UserId,
        });

        // it will remove
        let resMes;
        if (req.body.IsRemoved) {
            // remove Group member
            await db.ChatGroupMember.destroy({
                where: objToManage,
            });
            // remove from chat list
            await ChatList.find({
                ChatGroupId: req.body.ChatGroupId,
                UserId: req.body.UserId,
            })
                .remove()
                .exec();
            resMes = objToManage.IsRemoved ? con.GROUP_MEMBER_DELETED : con.GROUP_MEMBER_UPDATED;
        }

        // it will add
        else {
            // add to Chat list
            let currentDate = await common.getDate();
            await ChatList.create({
                ChatGroupId: req.body.ChatGroupId,
                UserId: req.body.UserId,
                Message: '',
                TotalUnread: 0,
                Status: enums.MessageStatus.UnRead.value,
                UpdatedOn: currentDate,
            });
            // add Group Member
            await db.ChatGroupMember.create(objToManage);

            resMes = con.GROUP_MEMBER_CREATED;
        }

        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllUserForChat = async function (req, res) {
    try {
        var userId = req?.token?.StudentUserId ? req?.token?.StudentUserId : req?.token?.UserId
        let matchCond = [{ IsDeleted: false }, { BranchId: Number(req.token.BranchId) }, { Id: { $ne: userId } }];

        // filters
        if (req.body.UserId) req.body.UserIds = [req.body.UserId];
        if (req.body.UserRoleId) req.body.UserRoleIds = [req.body.UserRoleId];
        if (req.body.LocationId) req.body.LocationIds = [req.body.LocationId];
        if (req.body.BoardId) req.body.BoardIds = [req.body.BoardId];
        if (req.body.ClassId) req.body.ClassIds = [req.body.ClassId];
        if (req.body.SectionId) req.body.SectionIds = [req.body.SectionId];
        // if (req.body.SubjectId) req.body.SubjectIds = [req.body.SubjectId];

        if (req.body.UserIds && req.body.UserIds.length > 0) {
            matchCond.push({ Id: { $in: req.body.UserIds } });
        }

        if (!req.body.UserRoleIds || req.body.UserRoleIds.length == 0) {
            req.body.UserRoleIds = enums.UserRole.enums.map((e) => e.value);
        } else {
            matchCond.push({ UserRoleId: { $in: req.body.UserRoleIds } });
        }

        // if admin userrole
        if (req.body.UserRoleIds.includes(enums.UserRole.Admin.value)) {
            if (req.body.LocationIds && req.body.LocationIds.length > 0) {
                let adminLocationData = await db.AdminLocationMapping.findAll({
                    where: {
                        LocationId: { $in: req.body.LocationIds },
                    },
                    include: [
                        {
                            model: db.Admin,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Admin.UserId'), 'UserId']],
                    },
                });
                matchCond.push({
                    $or: [
                        {
                            $and: [
                                { Id: { $in: adminLocationData.map((e) => e.dataValues.UserId) } },
                                { UserRoleId: enums.UserRole.Admin.value },
                            ],
                        },
                        {
                            UserRoleId: { $ne: enums.UserRole.Admin.value },
                        },
                    ],
                });
            }
        }

        // if faculty userrole
        if (req.body.UserRoleIds.includes(enums.UserRole.Faculty.value)) {
            if (req.body.LocationIds && req.body.LocationIds.length > 0) {
                let facultyLocationData = await db.FacultyLocationMapping.findAll({
                    where: {
                        LocationId: { $in: req.body.LocationIds },
                    },
                    include: [
                        {
                            model: db.Faculty,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Faculty.UserId'), 'UserId']],
                    },
                });
                matchCond.push({
                    $or: [
                        {
                            $and: [
                                { Id: { $in: facultyLocationData.map((e) => e.dataValues.UserId) } },
                                { UserRoleId: enums.UserRole.Faculty.value },
                            ],
                        },
                        {
                            UserRoleId: { $ne: enums.UserRole.Faculty.value },
                        },
                    ],
                });
            }
            if (req.body.ClassIds && req.body.ClassIds.length > 0) {
                let facultyClassData = await db.FacultyClassMapping.findAll({
                    where: {
                        ClassId: { $in: req.body.ClassIds },
                    },
                    include: [
                        {
                            model: db.Faculty,
                            attributes: [],
                        },
                    ],
                    attributes: {
                        include: [[Sequelize.literal('Faculty.UserId'), 'UserId']],
                    },
                });
                matchCond.push({
                    $or: [
                        {
                            $and: [
                                { Id: { $in: facultyClassData.map((e) => e.dataValues.UserId) } },
                                { UserRoleId: enums.UserRole.Faculty.value },
                            ],
                        },
                        {
                            UserRoleId: { $ne: enums.UserRole.Faculty.value },
                        },
                    ],
                });
            }
            // if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
            //     let facultySubjectData = await db.FacultySubjectMapping.findAll({
            //         where: {
            //             SubjectId: { $in: req.body.SubjectIds },
            //         },
            //         include: [
            //             {
            //                 model: db.Faculty,
            //                 attributes: [],
            //             },
            //         ],
            //         attributes: {
            //             include: [[Sequelize.literal('Faculty.UserId'), 'UserId']],
            //         },
            //     });
            //     matchCond.push({
            //         $or: [
            //             {
            //                 $and: [
            //                     { Id: { $in: facultySubjectData.map((e) => e.dataValues.UserId) } },
            //                     { UserRoleId: enums.UserRole.Faculty.value },
            //                 ],
            //             },
            //             {
            //                 UserRoleId: { $ne: enums.UserRole.Faculty.value },
            //             },
            //         ],
            //     });
            // }
        }

        // if student userrole
        if (req.body.UserRoleIds.includes(enums.UserRole.Student.value)) {
            let studentAcaMatchCond = [
                {
                    AcademicYearId: req.body.AcademicYearId ? Number(req.body.AcademicYearId) : Number(req.token.AcademicYearId),
                    IsDeleted: false
                },
            ];
            let StudentCond;

            if (req.body.AcademicBranchId) {
                StudentCond = {
                    AcademicBranchId: Number(req.body.AcademicBranchId),
                };
            }

            if (req.body.LocationIds && req.body.LocationIds.length > 0) {
                studentAcaMatchCond.push({ LocationId: { $in: req.body.LocationIds } });
            }
            if (req.body.ClassIds && req.body.ClassIds.length > 0) {
                studentAcaMatchCond.push({ ClassId: { $in: req.body.ClassIds } });
            }
            if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
                let studentSubjData = await db.StudentAcademicYearSubjectMapping.findAll({
                    where: { SubjectId: { $in: req.body.SubjectIds } },
                });
                studentAcaMatchCond.push({ Id: { $in: studentSubjData.map((e) => e.StudentAcademicYearMappingId) } });
            }
            if (req.body.SectionIds && req.body.SectionIds.length > 0) {
                let studentSubjData = await db.StudentAcademicYearSectionMapping.findAll({
                    where: { SectionId: { $in: req.body.SectionIds } },
                });
                studentAcaMatchCond.push({ Id: { $in: studentSubjData.map((e) => e.StudentAcademicYearMappingId) } });
            }
            let studentData = await db.StudentAcademicYearMapping.findAll({
                where: studentAcaMatchCond,
                include: [
                    {
                        model: db.Student,
                        attributes: [],
                        where: StudentCond,
                    },
                ],
                attributes: {
                    include: [[Sequelize.literal('Student.UserId'), 'UserId']],
                },
            });
            matchCond.push({
                $or: [
                    {
                        $and: [{ Id: { $in: studentData.map((e) => e.dataValues.UserId) } }, { UserRoleId: enums.UserRole.Student.value }],
                    },
                    {
                        UserRoleId: { $ne: enums.UserRole.Student.value },
                    },
                ],
            });
        }

        // get user details
        let responseData = await db.User.findAll({
            where: matchCond,
            attributes: ['Id', 'FirstName', 'LastName', 'UserRoleId', [Sequelize.col('UserProfile.UserProfileImage'), 'UserProfileImage']],
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
            ],
        });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
}

// create, update and delete - Group Member

exports.ManageChatGroupMemberV2 = async function (req, res) {
    try {
        // check duplicate entities
        if (!req.body.Id && req.body.IsRemoved == false) {

            let isDuplicate = await db.ChatGroupMember.findAll({
                where: {
                    UserId: req.body.UserIds,
                    ChatGroupId: req.body.ChatGroupId,
                    IsDeleted: false
                },
                attributes: {
                    include: [
                        [
                            Sequelize.fn(
                                'concat',
                                Sequelize.col('UserIdData.FirstName'),
                                ' ',
                                Sequelize.col('UserIdData.LastName')
                            ),
                            'UserFullName',
                        ],
                    ],
                },
                include: [
                    {
                        model: db.User,
                        as: 'UserIdData',
                        attributes: [],
                    },
                ],
                raw: true
            });
            if (isDuplicate.length > 0) {

                let errResponseData = con.ERR_GROUP_MEMBER_EXIST.replace('NAME', isDuplicate.map((e) => e.UserFullName).join(', '));

                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    data: errResponseData,
                });
            }

        }

        // create object from request data
        let objToManage = new Object({
            ChatGroupId: req.body.ChatGroupId,
            UserId: { $in: req.body.UserIds },
        });

        // it will remove
        let resMes;
        if (req.body.IsRemoved) {
            // remove Group member
            await db.ChatGroupMember.update(
                {
                    IsDeleted: true,
                    UpdatedOn: new Date(),
                },
                {
                    where: objToManage,
                }
            );
            // remove from chat list
            await ChatList.updateMany(
                {
                    ChatGroupId: req.body.ChatGroupId,
                    UserId: { $in: req.body.UserIds },
                },
                {
                    IsExited: true,
                    Message: '',
                    Attachment: null,
                    TotalUnread: 0
                }
            );

            //Socket Event For remove Group 
            const payload = {
                ChatGroupId: req.body.ChatGroupId,
                IsDeleted: true,
                IsExited: true,
            };

            req.body.UserIds.forEach((userId) => {
                const userSocket = global.users.find((u) => u.UserId === userId);
                if (userSocket?.SocketId) {
                    global.io.to(userSocket.SocketId).emit('remove-group-member', {
                        ...payload,
                        UserId: userId,
                    });
                }
            });

            resMes = req.body.IsRemoved ? con.GROUP_MEMBER_DELETED : con.GROUP_MEMBER_UPDATED;
        }

        // it will add
        else {

            // add to Chat list
            let currentDate = await common.getDate();

            // Fetch existing ChatGroupMember entries (SQL)
            const existingMembers = await db.ChatGroupMember.findAll({
                where: {
                    ChatGroupId: req.body.ChatGroupId,
                    UserId: { [Op.in]: req.body.UserIds },
                },
                raw: true,
            });

            const toUpdate = existingMembers.filter((member) => member.IsDeleted === true).map((member) => member.UserId);

            const toInsert = req.body.UserIds.filter((userId) => !existingMembers.find((member) => member.UserId === userId));

            // Reactivate deleted members
            if (toUpdate.length > 0) {
                await db.ChatGroupMember.update(
                    {
                        IsDeleted: false,
                        UpdatedOn: new Date(),
                    },
                    {
                        where: {
                            ChatGroupId: req.body.ChatGroupId,
                            UserId: { [Op.in]: toUpdate },
                        },
                    }
                );
            }

            // Insert new group members
            if (toInsert.length > 0) {
                const groupMembersEntries = toInsert.map((userId) => ({
                    ChatGroupId: req.body.ChatGroupId,
                    UserId: userId,
                    CreatedOn: new Date(),
                }));
                await db.ChatGroupMember.bulkCreate(groupMembersEntries);
            }

            // ChatList logic (MongoDB)
            const existingChatList = await ChatList.find({
                ChatGroupId: req.body.ChatGroupId,
                UserId: { $in: req.body.UserIds },
            });

            const existingChatUserIds = existingChatList.map((e) => String(e.UserId));
            const chatListUpdateIds = existingChatList.filter((e) => e.IsExited === true).map((e) => e.UserId);

            const chatListInsertIds = req.body.UserIds.filter((id) => !existingChatUserIds.includes(String(id)));

            // Update existing ChatList users who exited
            if (chatListUpdateIds.length > 0) {
                await ChatList.updateMany(
                    {
                        ChatGroupId: req.body.ChatGroupId,
                        UserId: { $in: chatListUpdateIds },
                    },
                    {
                        $set: { IsExited: false },
                    }
                );
            }

            //  Insert new ChatList records
            if (chatListInsertIds.length > 0) {
                const chatListEntries = chatListInsertIds.map((userId) => ({
                    ChatGroupId: req.body.ChatGroupId,
                    UserId: userId,
                    Message: '',
                    Attachment: null,
                    TotalUnread: 0,
                    Status: enums.MessageStatus.UnRead.value,
                    UpdatedOn: currentDate,
                    IsExited: false,
                }));
                await ChatList.insertMany(chatListEntries);
            }

            resMes = con.GROUP_MEMBER_CREATED;
        }

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};