const Sequelize = require('sequelize');
const db = require('../../models');
const config = require('../../config.json');
const enums = require('../../enum');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');

// get all setting
exports.ScheduleWhatsAppMessages = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);
        let matchCond = {};
        let stuAcaMappingCond = { AcademicYearId: Number(req.token.AcademicYearId) };

        // if section selected
        if (req.body.SectionIds && req.body.SectionIds.length > 0) {
            matchCond.SectionId = { $in: req.body.SectionIds };
        }

        // if classes selected
        if (req.body.ClassIds && req.body.ClassIds.length > 0) {
            stuAcaMappingCond.ClassId = { $in: req.body.ClassIds };
        }

        // if student selected
        if (req.body.StudentAcademicYearMappingIds && req.body.StudentAcademicYearMappingIds.length > 0) {
            stuAcaMappingCond.Id = { $in: req.body.StudentAcademicYearMappingIds };
        }

        const dbBranch = await db.Branch.findOne({
            where: {
                Id: Number(req.token.BranchId),
            },
            attributes: {
                include: [
                    [Sequelize.col('Institute.UserProfileIdData.AddressLine1'), 'InstituteAddress'],
                    [Sequelize.col('Institute.UserProfileIdData.ContactNumber'), 'InstituteContactNumber'],
                    [Sequelize.col('Institute.Name'), 'InstituteName'],
                    [Sequelize.col('Institute.UserProfileIdData.Email'), 'InstituteEmail'],
                ],
            },
            include: [
                {
                    model: db.Institute,
                    where: {
                        IsDeleted: false,
                    },
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfileIdData',
                            attributes: [],
                        },
                    ],
                },
            ],
            raw: true,
            nest: true,
        });

        // fetch students
        let dbStudents = await db.StudentAcademicYearSectionMapping.findAll({
            where: matchCond,
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    required: true,
                    where: stuAcaMappingCond,
                    include: [
                        {
                            model: db.Student,
                            required: true,
                            where: { IsDeleted: false, BranchId: Number(req.token.BranchId) },
                            include: [
                                {
                                    model: db.User,
                                    include: [
                                        {
                                            model: db.UserProfile,
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('StudentAcademicYearMapping.Student.ParentMobile'), 'ParentMobile'],
                    [Sequelize.col('StudentAcademicYearMapping.Student.User.UserProfile.ContactNumber'), 'ContactNumber'],
                ],
            },
        });

        const footerMsg = `\n\n*${dbBranch.InstituteName}*\n${dbBranch.InstituteEmail ? `*Email:* ${dbBranch.InstituteEmail}` : ''}\n${dbBranch.InstituteContactNumber ? `*Contact:* ${dbBranch.InstituteContactNumber}` : ''}`;

        let dataToSend = { EntityId: req.token.InstituteId };
        // add parent number
        dataToSend.WhatsAppMessageToSend = dbStudents.map(
            (e) =>
                new Object({
                    Number: e.dataValues.ContactNumber,
                    Message: req.body.Message + footerMsg,
                    Media: req.body.FileAttachment,
                })
        );

        // if parent number
        if (req.body.IsParentNumber) {
            dataToSend.WhatsAppMessageToSend = [
                ...dataToSend.WhatsAppMessageToSend,
                ...dbStudents.map(
                    (e) =>
                        new Object({
                            Number: e.dataValues.ParentNumber,
                            Message: req.body.Message + footerMsg,
                            Media: req.body.FileAttachment,
                        })
                ),
            ];
        }
        dataToSend.WhatsAppMessageToSend = [...new Set(dataToSend.WhatsAppMessageToSend.filter((e) => e.Number != null))];

        // common.apiRequest({
        //     method: 'POST',
        //     url: config.whatsAppWebApiEndpoint + 'sendWhatsAppMessage',
        //     headers: { 'content-type': 'application/json', 'eduwityApiKey': config.eduwityApiKey },
        //     body: dataToSend,
        //     json: true
        // })

        // multi client for
        common.apiRequest({
            method: 'POST',
            url: config.whatsAppWebApiEndpoint + 'sendWhatsAppMessage/' + req.token.InstituteId,
            headers: { 'content-type': 'application/json', eduwityApiKey: config.eduwityApiKey, origin: req.headers.origin },
            body: dataToSend,
            json: true,
        });

        auditLog.addAuditLogs(
            AuditModules.Whatsapp,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToSend
        );
        return res.json({
            data: dataToSend.WhatsAppMessageToSend,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
