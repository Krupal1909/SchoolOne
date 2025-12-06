const HttpStatusCode = require('http-status-codes');
const db = require('../models');
const Sequelize = require('sequelize');
const enums = require('../enum');


const checkPermission = async (user, pid) => {
    try {
        if (
            user.UserRoleId === enums.UserRole.SuperAdmin.value ||
            user.UserRoleId === enums.UserRole.Branch.value ||
            user.UserRoleId === enums.UserRole.Institute.value
        ) {
            return true;
        }

        var whereRoleCondition = {};
        if (user?.StudentUserId) {
            whereRoleCondition.RoleId = enums.UserRole.Parent.value;
        } else {
            whereRoleCondition.RoleId = user.UserRoleId;
        }

        const data = await db.Permission.findOne({
            where: {
                // RoleId: user.UserRoleId,
                ...whereRoleCondition,
                ModuleId: { [Sequelize.Op.in]: pid }
            },
        });

        if (!data) {
            return false;
        }

        return true;
    } catch (err) {
        return Promise.reject(err);
    }
};


/**
 *
 * @param {*} pid - Array of ModuleIds, ['0'] to allow only System Admin Role
 * @returns next() || res.status(403)
 */

const authPermission = (pid) => {
    return async (req, res, next) => {
        if (!Array.isArray(pid) || pid.length == 0) {
            pid = ['0'];
        }

        const access = await checkPermission(req.token, pid);
        if (!access) {
            return res.status(HttpStatusCode.FORBIDDEN).json({
                data: 'You do not have the necessary permission.',
                status: HttpStatusCode.FORBIDDEN,
            });
        }

        next();
    };
};

module.exports = authPermission;

