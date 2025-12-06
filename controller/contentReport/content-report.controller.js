const HttpStatusCode = require('http-status-codes');
const db = require('../../models');
const enums = require('../../enum');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');

const casteModel = {
    Message: 'required',
    ContentReportTypeId: 'required',
};

// create ContentReport
exports.CreateContentReport = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, casteModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        // create object from request data
        let objToManage = new Object({
            Message: req.body.Message,
            BranchId: Number(req.token.BranchId),
            UserId: Number(req.token.UserId),
            ContentReportTypeId: req.body.ContentReportTypeId,
            DiscussionForumId: req.body.DiscussionForumId,
            ReactionsId: req.body.ReactionsId,
            PostId: req.body.PostId,
            UserProfileId: req.body.UserProfileId,
        });

        let resMes, auditAction;

        objToManage.CreatedBy = req.token.UserId;
        objToManage.CreatedOn = await common.getDate();

        await db.ContentReport.create(objToManage);

        // eslint-disable-next-line no-unused-vars
        auditAction = enums.AuditAction.Created.key;
        resMes = 'Report Created';

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Content report Type for dropdown
exports.GetAllContentReportTypeName = async function (req, res) {
    try {
        let responseData = await db.ContentReportType.findAll({
            where: {
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            order: [['Id', 'ASC']],
        });

        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
