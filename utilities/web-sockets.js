/* eslint-disable no-console */
const common = require('./common-function');
const db = require('../models');

global.users = [];
module.exports = function (socket) {
    console.log(socket.id + ' Connected!');
    socket.on('connect_error', (err) => {
        console.log(`connect_error due to ${err.message}`);
    });
    socket.on('disconnect', function () {
        console.log(socket.id + ' Dis-Connected!');
        global.users = global.users.filter((user) => user.SocketId !== socket.id);
    });

    // event fired on logout user
    socket.on('logout', () => {
        global.users = global.users.filter((user) => user.SocketId !== socket.id);
    });
    // add identity of user mapped to the socket id
    socket.on('login', async (token) => {
        let tokenData = await common.getTokenData({ headers: { authorization: token } });
        var userId = tokenData?.UserId

        if (tokenData?.StudentAcademicYearMappingId) {
            var studentData = await db.StudentAcademicYearMapping.findOne({
                where: {
                    Id: tokenData.StudentAcademicYearMappingId,
                    IsDeleted: false
                },
                attributes: ['Id', 'StudentId'],
                include: [
                    {
                        model: db.Student,
                        attributes: ['UserId']
                    }
                ],
                raw: true,
                nest: true
            });
            userId = studentData?.Student?.UserId ? studentData?.Student?.UserId : tokenData?.UserId
        }
        if (tokenData && !global.users.find((user) => user.SocketId == socket.id)) {
            let userObj = {
                SocketId: socket.id,
                UserId: userId,
                FullName: tokenData.FirstName + (tokenData.LastName ?? ''),
                ProfilePicture: tokenData.ProfilePicUrl,
            };
            global.users.push(userObj);
            // broadcast to all user's that sender is Online
            socket.broadcast.emit('online-user', userObj);
        }
    });
    // // join chat message screen
    // socket.on("join-conversation", (conversationId) => {
    //   const userSockets = users.filter(
    //     (user) => user.UserId === otherUserId
    //   );
    //   userSockets.map((userInfo) => {
    //     const socketConn = global.io.sockets.connected[userInfo.SocketId];
    //     if (socketConn && socket.id !== userInfo.SocketId) {
    //       socketConn.join(groupId);
    //     }
    //   });
    //   socket.join(groupId);
    // });
    // // leave chat message screen
    // socket.on('leave-conversation', (conversationId)=> {
    //   socket.broadcast.to(data.room).emit('left room', { user: data.user, message: "has left the room " });
    //   socket.leave(data.room)
    // })

    // // mute a chat groupId
    // socket.on("group-mute", (groupId) => {
    //   socket.leave(groupId);
    // });
};
