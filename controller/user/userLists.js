var HttpStatusCode = require('http-status-codes');
const db = require('../../models');
var common = require('../../utilities/common-function.js');

const paginate = ({ page, pageSize }) => {
    const offset = page;
    const limit = pageSize;
    return {
        offset,
        limit,
    };
};

exports.getUsersByBranch = async function (req, res) {
    try {
        let responseData = await db.UserProfile.findAndCountAll({
            where: {
                BranchId: parseInt(req.params.branchId),
                IsDeleted: false,
            },
            attributes: ['FirstName', 'LastName', 'UserProfileImage', 'Email', 'UserId', 'UserRoleId', 'Id', 'UserType'],
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.getUsersByBranchIdKendo = async function (req, res) {
    try {
        let userRoleFilter = [];
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        if (req.body.userRoleId) {
            userRoleFilter.push({
                UserRoleId: {
                    $eq: req.body.userRoleId,
                },
            });
        }
        let responseData = await db.User.findAndCountAll({
            where: {
                $and: [{ BranchId: Number(req.body.branchId) }, { IsDeleted: false }, userRoleFilter, filters],
            },
            attributes: ['FirstName', 'LastName', 'Email', 'UserRoleId', 'Id', 'UserType'],
            order: [sort],
            ...paginate({ page, pageSize }),
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.getUserByUserId = async function (req, res) {
    try {
        let responseData = await db.UserProfile.findAndCountAll({
            where: {
                UserId: parseInt(req.params.userId),
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.getUsersByUserRole = async function (req, res) {
    try {
        let responseData = await db.User.findAndCountAll({
            where: {
                UserRoleId: parseInt(req.params.userRole),
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get users by UserRole Ids
exports.getUsersByUserRoleIds = async function (req, res) {
    try {
        let responseData = await db.User.findAndCountAll({
            where: {
                UserRoleId: req.body.roleIds,
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Get users by User Ids
exports.getUsersByUserIds = async function (req, res) {
    try {
        let responseData = await db.User.findAndCountAll({
            where: {
                Id: req.body.userIds,
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get all users from User table (Need to implement for parent teacher interaction because Parent User is not available in UserProfile)
exports.getAllUsers = async function (req, res) {
    try {
        let responseData = await db.User.findAndCountAll({
            where: {
                BranchId: parseInt(req.token.BranchId),
                IsDeleted: false,
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.getUserImageByUserId = async function (req, res) {
    try {
        let responseData = await db.UserProfile.findAndCountAll({
            where: {
                UserId: parseInt(req.params.userId),
            },
            attributes: ['UserProfileImage'],
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.getAllUserRoles = async function (req, res) {
    try {
        let responseData = await db.ReferenceData.findAndCountAll({
            where: {
                EntityType: 'role',
            },
        });
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
