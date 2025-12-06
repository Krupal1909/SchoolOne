const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models/index.js');
const enums = require('../../enum.js');
const con = require('../../constant.js');
const validator = require('../../utilities/validate-data.js');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
var moment = require('moment');
const excelJS = require('exceljs');
const { FetchAndWriteTranslations } = require('./files.controller.js');
const AuditModules = require('../../constants/AuditModules.js');

const translationModel = {
    LanguageId: 'required',
    LabelId: 'required',
    Value: 'required',
};
const bulkUpdateModel = {
    LanguageId: 'required|integer',
    Type: 'required|integer',
    DataToUpdate: 'required|array|min:1',
    'DataToUpdate.*': {
        TranslationId: 'required|integer',
        Value: 'required|string',
    },
};

// Manage Translation
exports.ManageTranslation = async function (req, res) {
    try {
        var resMes = '';
        let { isValidate, validationError } = await validator(req.body, translationModel);
        if (!isValidate) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        var objToManage = new Object({
            LanguageId: req.body.LanguageId,
            LabelId: req.body.LabelId,
            Value: req.body.Value,
        });

        const dbLanguage = await db.Language.findOne({
            attributes: ['Id', 'Name', 'Code'],
            where: {
                Id: req.body.LanguageId,
                IsDeleted: false,
            },
        });

        if (!dbLanguage) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Label not found.',
            });
        }

        const dbLabel = await db.Label.findOne({
            attributes: ['Id', 'Type'],
            where: {
                Id: req.body.LabelId,
                IsDeleted: false,
            },
        });

        if (!dbLabel) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'Label not found.',
            });
        }

        const dbTranslation = await db.Translation.findOne({
            attributes: ['Id'],
            where: {
                LanguageId: req.body.LanguageId,
                LabelId: req.body.LabelId,
                IsDeleted: false,
            },
        });

        if (dbTranslation) objToManage.Id = dbTranslation.Id;

        let auditAction = '';
        if (req.body.Id) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = moment().format();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

            await db.Translation.update(objToManage, {
                where: {
                    Id: req.body.Id,
                    IsDeleted: false,
                },
            });

            resMes = objToManage.IsDeleted ? con.TRANSLATION_DELETED : con.TRANSLATION_UPDATED;
            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        } else {
            resMes = con.TRANSLATION_CREATED;
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = moment().format();
            objToManage.IsDeleted = false;
            await db.Translation.create(objToManage);
            auditAction = enums.AuditAction.Created.key;
        }

        auditLog.addAuditLogs(
            AuditModules.Translation,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );

        FetchAndWriteTranslations(dbLanguage, dbLabel.Type);
        return res.json({
            status: HttpStatusCode.OK,
            message: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllTranslationByType = async function (req, res) {
    try {
        let customFilter = [];
        // eslint-disable-next-line no-unused-vars
        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        if (req.body.customFilters.Type) {
            customFilter.push({ '$Label.Type$': req.body.customFilters.Type });
        }

        if (req.body.customFilters.LanguageId) {
            customFilter.push({ LanguageId: req.body.customFilters.LanguageId });
        }

        let responseData = await db.Translation.findAndCountAll({
            where: { $and: [{ IsDeleted: false }, filters, customFilter] },
            attributes: {
                include: [
                    [Sequelize.col('Label.Name'), 'LabelName'],
                    [Sequelize.col('Label.Type'), 'Type'],
                    [Sequelize.col('Label.Description'), 'LabelDescription'],
                    [Sequelize.col('Language.Name'), 'LanguageName'],
                ],
            },
            include: [
                {
                    model: db.Label,
                    as: 'Label',
                    attributes: [],
                },
                {
                    model: db.Language,
                    as: 'Language',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'ASC']],
            offset: page,
            limit: pageSize,
            raw: true,
        });

        // responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.Translation,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.BulkUpdateTranslationName = async (req, res) => {
    const transaction = await db.sequelize.transaction();
    try {
        let { isValidate, validationError } = await validator(req.body, bulkUpdateModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });
        }

        const dbLanguage = await db.Language.findOne({
            attributes: ['Id', 'Name', 'Code'],
            where: {
                Id: req.body.LanguageId,
                IsDeleted: false,
            },
        });

        if (!dbLanguage) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Label not found.',
            });
        }

        const dbTranslations = await db.Translation.findAll({
            where: {
                Id: { $in: req.body.DataToUpdate.map((i) => i.TranslationId) },
                IsDeleted: false,
            },
            transaction,
        });

        if (req.body.DataToUpdate.length !== dbTranslations.length) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Some of the translations are either deleted or not found.',
            });
        }

        const currentDate = await common.getDate();
        for (const dbRow of dbTranslations) {
            const row = req.body.DataToUpdate.find((i) => dbRow.Id === i.TranslationId);
            if (!row) continue;

            const objToManage = {
                Value: row.Value,
                UpdatedBy: req.token.UserId,
                UpdatedOn: currentDate,
            };
            dbRow.set(objToManage);
            await dbRow.save({ transaction });
        }

        auditLog.addAuditLogs(
            AuditModules.Translation,
            enums.AuditAction.BulkUpdated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body
        );

        await transaction.commit();

        FetchAndWriteTranslations(dbLanguage, req.body.Type);
        return res.json({
            status: HttpStatusCode.OK,
            data: 'Translation updated successfully.',
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

//Get all Translation
exports.GetAllTranslation = async function (req, res) {
    try {
        let responseData = await db.Translation.findAndCountAll({
            where: { IsDeleted: false },
            attributes: {
                include: [
                    [Sequelize.col('Label.Type'), 'Type'],
                    [Sequelize.col('Label.Name'), 'LabelName'],
                    [Sequelize.col('Language.Name'), 'LanguageName'],
                    [Sequelize.literal(`CASE WHEN Label.Type = ${enums.TranslationType.Web} THEN 'Web' ELSE 'Mobile' END`), 'TypeName'],
                ],
            },
            include: [
                {
                    model: db.Label,
                    as: 'Label',
                    attributes: [],
                },
                {
                    model: db.Language,
                    as: 'Language',
                    attributes: [],
                },
            ],
            order: [['CreatedOn', 'DESC']],
            raw: true,
        });

        responseData.count = responseData.rows.length;

        auditLog.addAuditLogs(
            AuditModules.Translation,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Translation By Id
exports.GetTranslationById = async function (req, res) {
    try {
        const responseData = await db.Translation.findOne({
            where: {
                Id: Number(req.params.id),
                IsDeleted: false,
            },
            attributes: {
                include: [[Sequelize.col('Label.Type'), 'Type']],
            },
            include: [
                {
                    model: db.Label,
                    as: 'Label',
                    attributes: [],
                },
            ],
            raw: true,
        });

        auditLog.addAuditLogs(
            AuditModules.Translation,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk import Translation
exports.BulkImportTranslation = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        }
        // set import data
        let dataToImport = [];
        let currentDate = await common.getDate();
        req.body.DataToImport.forEach((data) => {
            dataToImport.push({
                Value: data.Value,
                LabelId: data.LabelId,
                LanguageId: data.LanguageId,
                CreatedBy: req.token.UserId,
                CreatedOn: currentDate,
            });
        });

        // create bulk translation entried
        await db.Translation.bulkCreate(dataToImport, {
            returning: true,
            transaction: transaction,
        });

        auditLog.addAuditLogs(
            AuditModules.Translation,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dataToImport
        );
        await transaction.commit();
        res.json({
            status: HttpStatusCode.OK,
            data: con.TRANSLATION_BULK_IMPORTED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let LabelsNames = req.body.DataToImport.map((ele) => ele.Label.toString());
        let labels = [...new Set(LabelsNames)];

        if (LabelsNames.length != labels.length) {
            return [{ srNo: 0, error: ['Duplicate Labels'] }];
        }

        let dbLabelData = await db.Label.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Label),
                },
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        let dbLanguageData = await db.Language.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Language),
                },
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        let dbTranslation = await db.Translation.findAll({
            where: {
                IsDeleted: false,
                LabelId: {
                    $in: dbLabelData.map((i) => i.LabelId),
                },
            },
            raw: true,
        });

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            data.Value = data.Value.toString();
            data.LabelId = null;
            data.LanguageId = null;
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];

            // validate Label
            let dbLabelObj = dbLabelData.find((dbs) => {
                return dbs.Name.toLowerCase() == data.Label.toLowerCase();
            });

            if (data.Label != '') {
                if (!dbLabelObj) errObj.error.push(con.ERR_INVALID_LABEL.replace('NAME', data.Label));
                else {
                    data.LabelId = dbLabelObj.Id;

                    const alreadyExist = dbTranslation.find((translate) => translate.LabelId === data.LabelId);
                    if (alreadyExist) {
                        errObj.error.push(con.ERR_VALUE_EXIST.replace('{{LABEL}}', dbLabelObj.Name));
                    }
                }
            }

            let dbLanguageObj = dbLanguageData.find((dbs) => {
                return dbs.Name.toLowerCase() == data.Language.toLowerCase();
            });

            if (data.Language != '') {
                if (!dbLanguageObj) errObj.error.push(con.ERR_INVALID_LANGUAGE.replace('NAME', data.Language));
                else data.LanguageId = dbLanguageObj.Id;
            }

            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
// download excel
exports.DownloadExcelTranslation = async function (req, res) {
    try {
        // get all label
        let dbLabels = await db.Translation.findAll({
            where: {
                IsDeleted: false,
            },
            attributes: {
                include: [
                    [Sequelize.col('Label.Name'), 'LabelName'],
                    [Sequelize.col('Language.Name'), 'LanguageName'],
                ],
            },
            include: [
                {
                    model: db.Label,
                    as: 'Label',
                    attributes: [],
                },
                {
                    model: db.Language,
                    as: 'Language',
                    attributes: [],
                },
            ],
            raw: true,
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Translation'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            { header: 'Sr No', key: 'sr_no' },
            { header: 'Value', key: 'value' },
            { header: 'Label', key: 'label' },
            { header: 'Language', key: 'language' },
        ];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.header.length < 12 ? 12 : column.header.length;
        });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(1).font = { bold: true };

        // Dump all the data into Excel
        let counter = 1;
        dbLabels.forEach((data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                sr_no: counter,
                value: data.Value,
                label: data.LabelName,
                language: data.LanguageName,
            });
            counter++;
        });
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + 'fileName11.xlsx');

        auditLog.addAuditLogs(
            AuditModules.Translation,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAllLanguageValue = async function (req, res) {
    try {
        const { lang } = req.query;

        const dbLanguage = await db.Language.findOne({
            where: { Code: lang, IsDeleted: false },
        });
        if (!dbLanguage) {
            return res.json({
                status: 401,
                data: 'Not found Language',
            });
        }

        const translations = await db.Translation.findAll({
            where: { LanguageId: dbLanguage.Id, IsDeleted: false },
            include: [
                {
                    model: db.Label,
                    as: 'Label',
                    attributes: ['Name'],
                },
            ],
        });

        const translationMap = translations.reduce((acc, translation) => {
            acc[translation.Label.Name] = translation.Value;
            return acc;
        }, {});

        return res.json(translationMap);
    } catch (error) {
        common.throwException(error, res);
    }
    // var localeArray = [
    //     { key: 'TRANSLATOR.SELECT', value: 'Select your language', lang: 'en' },
    //     { key: 'MENU.DASHBOARD', value: 'Dashboard', lang: 'en' },
    //     { key: 'MENU.CALENDER', value: 'Calender', lang: 'en' },
    //     { key: 'MENU.CREATE_POST', value: 'Create New Post', lang: 'en' },
    //     { key: 'TRANSLATOR.SELECT', value: 'SSSSSSSS', lang: 'ch' },
    //     { key: 'MENU.DASHBOARD', value: 'MMMMMMMMM', lang: 'ch' },
    //     { key: 'MENU.CALENDER', value: 'AAAAAAAA', lang: 'ch' },
    //     { key: 'MENU.CREATE_POST', value: 'CCCCCCCCCCC', lang: 'ch' },
    // ];
    // const { lang } = req.query;
    // if (!lang) {
    //     return res.status(400).send('Language is required');
    // }
    // const translations = localeArray.filter((item) => item.lang === lang);

    // // const translations = await localeArray.findAll({ where: { lang } });
    // const translationMap = translations.reduce((acc, curr) => {
    //     acc[curr.key] = curr.value;
    //     return acc;
    // }, {});
    // res.json(translationMap);
};

exports.BulkDeleteTranslation = async function (req, res) {
    try {
        await db.Translation.destroy({
            where: {
                Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Translation,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete,
            null
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.TRANSLATION_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
