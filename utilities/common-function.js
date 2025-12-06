const moment = require('moment');
const HttpStatusCode = require('http-status-codes');
const request = require('request');
const bcrypt = require('bcrypt');
const handlebars = require('handlebars');
const jwt = require('jsonwebtoken');
const mailer = require('nodemailer');
const errorStackParser = require('error-stack-parser');
const Sequelize = require('sequelize');
const _ = require('lodash');
const admin = require('firebase-admin');
const config = require('../config.json');
const constants = require('../constant');
const enums = require('../enum');
const db = require('../models');
const logger = require('../utilities/logger');
const Notification = require('../mongoModels/Notification');
const EmailQueue = require('../mongoModels/EmailQueue');
const WhatsAppQueue = require('../mongoModels/WhatsAppQueue');
const kendoFilterSequelizeConverter = require('./kendo-grid-filter-sequelize-converter.js');
const UserGridFilter = require('../mongoModels/UserGridFilter');
// const auditLog = require('../controller/audit-logs/audit-log-controller.js');
const con = require('../constant');
const crypto = require('crypto');
const axios = require('axios');
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const UAParser = require('ua-parser-js');
const UserSession = require('../mongoModels/UserSession.js');
const path = require('path');
const fs = require('fs');

var a = [
    '',
    'one ',
    'two ',
    'three ',
    'four ',
    'five ',
    'six ',
    'seven ',
    'eight ',
    'nine ',
    'ten ',
    'eleven ',
    'twelve ',
    'thirteen ',
    'fourteen ',
    'fifteen ',
    'sixteen ',
    'seventeen ',
    'eighteen ',
    'nineteen ',
];
var b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

module.exports = {
    /**
     *
     * @param {*} time in micro seconds
     * @returns promise
     */
    sleep(time) {
        return new Promise((resolve) => setTimeout(resolve, time));
    },

    expressValidate(req, res, next) {
        const errors = validationResult(req);
        let errorSort = errors.array({
            onlyFirstError: true,
        });

        if (!errors.isEmpty()) {
            let error = errorSort[0];
            return res.status(HttpStatusCode.BAD_REQUEST).json({ data: error?.msg, fields: errorSort });
        }
        next();
    },

    getRoleNameByValue(value) {
        const roleMapping = {
            1: 'SuperAdmin',
            2: 'Institute',
            3: 'Branch',
            4: 'Principal',
            5: 'Admin',
            6: 'Faculty',
            7: 'Student',
            8: 'Driver',
            11: 'CrmBranch',
            12: 'CrmCounsellor',
            13: 'CrmLead',
        };

        return roleMapping[value] || 'Unknown Role';
    },

    getPermissionByToken: async function (token) {
        try {
            let permissions = [];
            // if (user?.Role?.isSystemAdmin) {
            //     permissions = await db.Module.findAll({
            //         attributes: [['Id', 'ModuleId']],
            //         raw: true,
            //     });
            // }
            if (token?.UserRoleId == enums.UserRole.SuperAdmin.value ||
                token?.UserRoleId == enums.UserRole.Institute.value ||
                token?.UserRoleId == enums.UserRole.Branch.value) {
                permissions = await db.Module.findAll({
                    attributes: [['Id', 'ModuleId']],
                    raw: true,
                });
            } else {
                permissions = await db.Permission.findAll({
                    attributes: ['ModuleId'],
                    where: {
                        PermissionSetId: token.PermissionSetId,
                    },
                    raw: true,
                });
            }
            const moduleIds = permissions.map((i) => i.ModuleId);
            return moduleIds;
        } catch (err) {
            Promise.reject(err);
        }
    },

    parseJSONString: function (string) {
        try {
            let jsonObject = JSON.parse(string);
            return jsonObject;
        } catch (err) {
            return null;
        }
    },

    myBulkUpdate: async function (dataToUpdate, modelName, referenceField, transaction) {
        let ids = dataToUpdate.map((m1) => `'${m1[referenceField]}'`);
        let singleFields = 'SET ';

        let keys = Object.keys(dataToUpdate[0]).filter((f1) => f1 != referenceField);

        keys.forEach((element, index) => {
            singleFields = singleFields + ` ${element} = CASE `;
            dataToUpdate.map((m1) => {
                let myValue;

                if (m1[element]) {
                    myValue = `'${m1[element]}'`;
                } else {
                    myValue = null;
                }

                // console.log("m1[element]", m1[element]);
                singleFields = singleFields + `WHEN ${referenceField} = '${m1[referenceField]}' THEN ${myValue} `;
            });

            singleFields = singleFields + `ELSE ${element} END`;

            index != keys.length - 1 ? (singleFields = singleFields + ', ') : '';
        });

        const [results, metadata] = await db.sequelize.query(
            `UPDATE ${modelName.tableName} 
                ${singleFields}
                WHERE
                Id IN(${ids});
            `,
            {
                type: db.sequelize.QueryTypes.UPDATE,
                transaction,
            }
        );

        // return { results, metadata };
        return { results, metadata };
    },

    getSameValuesFromArrays: async function (arrays) {
        return arrays.reduce((p, c) => p.filter((e) => c.includes(e)));
    },

    getUniqueValuesFromArrays: async function (arrays) {
        return [...new Set(arrays.flat())];
    },

    isJSON: async function (str) {
        try {
            return JSON.parse(str) && !!str;
        } catch (e) {
            return false;
        }
    },

    getTokenData: async function (req) {
        return await getDecodedToken(req);
    },

    capitalFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    },

    duplicateUserError(res, emailCount, contactNumberCount, adharNumberCount) {
        var errors = '';
        if (emailCount != null) {
            errors += constants.DUPLICATE_EMAIL;
        }
        if (contactNumberCount != null) {
            errors += constants.DUPLICATE_CONTACTNUMBER;
        }
        if (adharNumberCount != null) {
            errors += constants.DUPLICATE_ADHARCARDNUMBER;
        }
        return res.json({
            data: errors,
            status: HttpStatusCode.BAD_REQUEST,
        });
    },

    async getNewEnrollmentAndRollNo(LocationId, BoardId, ClassId, FirstName, BranchId, AcademicYearId) {
        let EnrolmentNo = '';

        let RollNo = await this.getNewNumberBasedOnDbRecords(constants.TABLE_Student, 'RollNo', BranchId);
        if (!RollNo) RollNo = '1';

        const dbLocation = await db.Location.findOne({
            where: {
                Id: LocationId,
                IsDeleted: false,
            },
        });
        EnrolmentNo += dbLocation.Code;

        const dbBoard = await db.Board.findOne({
            where: {
                Id: BoardId,
                IsDeleted: false,
            },
        });
        EnrolmentNo += dbBoard.Code;

        const dbClass = await db.Class.findOne({
            where: {
                Id: ClassId,
                IsDeleted: false,
            },
        });
        EnrolmentNo += dbClass.Code;

        EnrolmentNo += FirstName;

        EnrolmentNo += RollNo;

        const dbAcademicYear = await db.AcademicYear.findOne({
            where: {
                Id: AcademicYearId,
                IsDeleted: false,
            },
        });
        EnrolmentNo += dbAcademicYear.Code;
        return {
            EnrolmentNo: EnrolmentNo,
            RollNo: RollNo,
        };
    },

    currencyFormat(value, style = 'decimal', currency = 'INR') {
        let formattedValue = new Intl.NumberFormat('en-IN', {
            style: style,
            currency: currency,
            // currency: currency,
            // minimumFractionDigits: 0,
        }).format(value);
        return formattedValue;
    },

    generatePassword() {
        var password = Math.random().toString(36).slice(-8);
        return bcrypt.hashSync(password, constants.bcryptConfig.round);
    },

    encryptPassword(password) {
        return bcrypt.hashSync(password, constants.bcryptConfig.round);
    },

    throwException(error, res = null) {
        // eslint-disable-next-line no-console
        console.log('ExceptionTime : ' + moment().format());
        // eslint-disable-next-line no-console
        console.log('Exception : ' + error.stack);
        logger.error(`ERR - ${error.status || 500} - "${error.message}" at ${errorStackParser.parse(error)[0].toString()}`);
        if (res)
            return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
                data: error.message,
                status: HttpStatusCode.INTERNAL_SERVER_ERROR,
            });
        else return null;
    },

    getKendoObject(req) {
        let page = parseInt(req.body.state.skip);
        let pageSize = parseInt(req.body.state.take);
        let sort = [];
        let filters = {};
        if (req.body.state.filter) {
            var f = new kendoFilterSequelizeConverter();
            filters = f.resolveFilter(req.body.state.filter);
        }
        if (req.body.state.sort)
            req.body.state.sort.forEach((element) => {
                if (element.dir) {
                    sort.push(element.field);
                    sort.push(element.dir.toUpperCase());
                }
            });
        if (sort.length == 0) {
            sort.push('CreatedOn');
            sort.push('DESC');
        }
        return { filters, sort, page, pageSize };
    },

    async getKendoCustomFilter(filterObj, fieldName) {
        filterObj.filters.forEach((data) => {
            data.field = fieldName;
        });
        let customFilters = [];
        var f = new kendoFilterSequelizeConverter();
        customFilters = await f.resolveFilter({
            filters: [filterObj],
            logic: 'and',
        });
        return customFilters;
    },

    // filter match equal toValues or fromValues
    getRangeFilter(fromColumn, toColumn, fromValue, toValue = null) {
        if (!toValue) toValue = fromValue;
        return [
            {
                $or: [
                    {
                        $and: [
                            {
                                [fromColumn]: {
                                    $lte: fromValue,
                                },
                                [toColumn]: {
                                    $gte: fromValue,
                                },
                            },
                        ],
                    },
                    {
                        $and: [
                            {
                                [fromColumn]: {
                                    $lte: toValue,
                                },
                                [toColumn]: {
                                    $gte: fromValue,
                                },
                            },
                        ],
                    },
                    {
                        $and: [
                            {
                                [fromColumn]: {
                                    $gt: fromValue,
                                },
                                [toColumn]: {
                                    $lt: toValue,
                                },
                            },
                        ],
                    },
                ],
            },
        ];
    },

    // filter do not match equal toValues or fromValues
    getRangeFilterType2(fromColumn, toColumn, fromValue, toValue) {
        return [
            {
                $or: [
                    {
                        $and: [
                            {
                                [fromColumn]: {
                                    $lt: fromValue,
                                },
                                [toColumn]: {
                                    $gt: fromValue,
                                },
                            },
                        ],
                    },
                    {
                        $and: [
                            {
                                [fromColumn]: {
                                    $lt: toValue,
                                },
                                [toColumn]: {
                                    $gt: fromValue,
                                },
                            },
                        ],
                    },
                    {
                        $and: [
                            {
                                [fromColumn]: {
                                    $gt: fromValue,
                                },
                                [toColumn]: {
                                    $lt: toValue,
                                },
                            },
                        ],
                    },
                ],
            },
        ];
    },

    async apiRequest(options) {
        return new Promise((resolve, reject) => {
            request(options, (error, response, body) => {
                if (response) {
                    return resolve(response.toJSON());
                }
                if (error) {
                    return reject(error);
                }
            });
        });
    },

    async insertSpaces(string) {
        string = string.replace(/([a-z])([A-Z])/g, '$1 $2');
        string = string.replace(/([A-Z])([A-Z][a-z])/g, '$1 $2');
        return string;
    },

    async getPercentage(partialValue, totalValue) {
        if (!totalValue || totalValue == 0) return 0;
        return (partialValue / 100) * totalValue;
    },

    async getPercentageType2(partialValue, totalValue, totalPercentage = 100) {
        if (!totalValue || totalValue == 0) return 0;
        return (partialValue * totalPercentage) / totalValue;
    },

    async checkUniqueFields(input, transaction = null, andCondition = false) {
        try {
            // const sampleInput = {
            //     model: db.User,
            //     id: null,
            //     fields: [
            //         {
            //             field: 'email',
            //             value: 'jay@gmail.com',
            //             name: 'Email',
            //         },
            //         {
            //             field: 'mobile',
            //             value: '4',
            //             name: 'Mobile',
            //         },
            //         {
            //             field: 'aadhaarCard',
            //             value: '4',
            //             name: 'Aadhaar Card',
            //         },
            //     ],
            // };

            let whereCondition = {};

            const fieldObj = {};

            input.fields.forEach((m1) => {
                fieldObj[m1.field] = m1.value;
            });

            if (andCondition) {
                whereCondition = {
                    [Op.and]: fieldObj,
                };
            } else {
                whereCondition = {
                    [Op.or]: fieldObj,
                };
            }

            if (input.whereCondition && input.whereCondition.length > 0) {
                input.whereCondition.forEach((m1) => {
                    whereCondition[m1.field] = m1.value;
                });
            }

            if (input.condition && Object.keys(input.condition).length > 0) {
                whereCondition = {
                    ...whereCondition,
                    ...input.condition,
                };
            }

            if (input?.exclude) {
                whereCondition.Id = {
                    [Op.notIn]: input.exclude,
                };
            }

            const response = await db[input.model].findOne({
                where: {
                    IsDeleted: false,
                    ...whereCondition,
                },
                transaction,
                raw: true,
            });

            if (response) {
                let notUnique = [];
                let errorFields = [];
                input.fields.forEach((m1) => {
                    if (m1.value == response[m1.field]?.toLowerCase()) {
                        if (m1?.showField == false) {
                            return true;
                        } else {
                            notUnique.push(m1.name);
                            errorFields.push({
                                type: 'field',
                                value: m1.value,
                                msg: m1.name + ' already in use.',
                                path: m1.field,
                                location: 'body',
                            });
                        }
                    }
                });

                return new Object({
                    status: HttpStatusCode.BAD_REQUEST,
                    message: `${notUnique.join(', ')} already in use.`,
                    fields: errorFields,
                });
            }
            return new Object({
                status: HttpStatusCode.OK,
            });
        } catch (err) {
            this.throwException(err);
            return {
                status: HttpStatusCode.BAD_REQUEST,
                message: err?.message || 'Something went wrong.',
            };
        }
    },

    async hideConfidentialData(userAccess, data = []) {
        let isArray = Array.isArray(data);
        if (!isArray) data = [data];
        if (
            userAccess &&
            userAccess.length != 0 &&
            userAccess.find((e) => e.label == constants.PER_CAN_VIEW_CONFIDENTIAL_USER_DETAILS && e.access != constants.PER_ACCESS_READ)
        ) {
            data = JSON.parse(JSON.stringify(data));
            for (let i = 0; i < data.length; i++) {
                if (data[i].Email) data[i].Email = protectEmail(data[i].Email);
                if (data[i].ContactNumber) data[i].ContactNumber = protectFiled(data[i].ContactNumber);
                if (data[i].Username) data[i].Username = protectFiled(data[i].Username);
            }
        }
        return isArray ? data : data[0];
    },
    // ======================================================================================================//
    // ============================== Date & Time Related Common Functions START ============================//
    // ======================================================================================================//

    dateRangeOverlaps(a_start, a_end, b_start, b_end) {
        if (a_start <= b_start && b_start <= a_end) return true; // b starts in a
        if (a_start <= b_end && b_end <= a_end) return true; // b ends in a
        if (b_start < a_start && a_end < b_end) return true; // a in b
        return false;
    },

    multipleDateRangeOverlaps(dateArray) {
        let i = 0,
            j = 0;
        let dateIntervals = dateArray.filter((entry) => entry.from != null && entry.to != null);
        let errorsArray = [];
        if (dateIntervals != null && dateIntervals.length > 1)
            for (i = 0; i < dateIntervals.length - 1; i += 1) {
                if (dateIntervals[i].srNo == 'DB') continue;
                let a_start = new Date(dateIntervals[i].from.split('T')[0]);
                let a_end = new Date(dateIntervals[i].to.split('T')[0]);
                let errors = [];
                for (j = i + 1; j < dateIntervals.length; j += 1) {
                    let b_start, b_end;
                    if (dateIntervals[j].srNo != 'DB') {
                        b_start = new Date(dateIntervals[j].from.split('T')[0]);
                        b_end = new Date(dateIntervals[j].to.split('T')[0]);
                    } else {
                        b_start = new Date(moment.utc(dateIntervals[j].from).format().split('T')[0]);
                        b_end = new Date(moment.utc(dateIntervals[j].to).format().split('T')[0]);
                    }
                    a_start.setHours(0, 0, 0, 0);
                    a_end.setHours(0, 0, 0, 0);
                    b_start.setHours(0, 0, 0, 0);
                    b_end.setHours(0, 0, 0, 0);
                    if (
                        (a_start <= b_start && b_start <= a_end) ||
                        (a_start <= b_end && b_end <= a_end) ||
                        (b_start < a_start && a_end < b_end)
                    ) {
                        if (dateIntervals[j].srNo == 'DB') errors.push(constants.ERR_DATES_CONFLICTED_WITH_DATABASE);
                        else errors.push('Date range conflicting with row number ' + dateIntervals[j].srNo);
                    }
                }
                if (errors.length != 0) errorsArray.push({ srNo: dateIntervals[i].srNo, error: errors });
            }
        for (let k = 0; k < dateIntervals.length; k += 1) {
            if (dateIntervals[k].srNo == 'DB') continue;
            let errors = [];
            let a_start = new Date(dateIntervals[k].from.split('T')[0]);
            let a_end = new Date(dateIntervals[k].to.split('T')[0]);
            if (a_start == 'Invalid Date') errors.push('Invalid Start date!');
            if (a_end == 'Invalid Date') errors.push('Invalid End date!');
            if (a_start > a_end) errors.push(constants.ERR_START_DATE_END_DATE);
            if (errors.length != 0) {
                let isSrNoIndex = errorsArray.findIndex((ele) => ele.srNo == dateIntervals[k].srNo);
                if (isSrNoIndex != -1) {
                    errors.push(errorsArray[isSrNoIndex].errors[0]);
                    errorsArray.splice(isSrNoIndex, 1);
                }
                errorsArray.push({ srNo: dateIntervals[k].srNo, error: errors });
            }
        }
        return errorsArray;
    },

    multipleTimeRangeOverlaps(timeArray) {
        let i = 0,
            j = 0;
        let timeIntervals = timeArray.filter((entry) => entry.from != null && entry.to != null);
        let errorsArray = [];
        if (timeIntervals != null && timeIntervals.length > 1)
            for (i = 0; i < timeIntervals.length - 1; i += 1) {
                if (timeIntervals[i].srNo == 'DB') continue;
                let a_examDate = new Date(timeIntervals[i].examDate.split('T')[0]);
                let a_start = timeIntervals[i].from;
                let a_end = timeIntervals[i].to;
                let a_classId = timeIntervals[i].classId;
                let a_sectionId = timeIntervals[i].sectionId;
                let errors = [];
                for (j = i + 1; j < timeIntervals.length; j += 1) {
                    let b_start, b_end, b_examDate, b_sectionId, b_classId;
                    if (timeIntervals[j].srNo != 'DB') {
                        b_examDate = new Date(timeIntervals[j].examDate.split('T')[0]);
                    } else {
                        b_examDate = new Date(moment.utc(timeIntervals[j].from).format().split('T')[0]);
                    }
                    a_examDate.setHours(0, 0, 0, 0);
                    b_examDate.setHours(0, 0, 0, 0);
                    b_classId = timeIntervals[j].classId;
                    b_sectionId = timeIntervals[j].sectionId;
                    if (
                        a_examDate != b_examDate ||
                        a_classId != b_classId ||
                        (a_sectionId != null && b_sectionId != null && a_sectionId != b_sectionId)
                    )
                        continue; // no conflict
                    b_start = timeIntervals[j].from;
                    b_end = timeIntervals[j].to;
                    if (
                        (a_start <= b_start && b_start <= a_end) ||
                        (a_start <= b_end && b_end <= a_end) ||
                        (b_start < a_start && a_end < b_end)
                    ) {
                        if (timeIntervals[j].srNo == 'DB') errors.push(constants.ERR_TIMES_CONFLICTED_WITH_DATABASE);
                        else errors.push('Time range conflicting with row number ' + timeIntervals[j].srNo);
                    }
                }
                if (errors.length != 0) errorsArray.push({ srNo: timeIntervals[i].srNo, errors: errors });
            }
        for (let k = 0; k < timeIntervals.length; k += 1) {
            if (timeIntervals[k].srNo == 'DB') continue;
            let errors = [];
            let a_start = timeIntervals[k].from;
            let a_end = timeIntervals[k].to;
            if (a_start == '') errors.push('Invalid Start time!');
            if (a_end == '') errors.push('Invalid End time!');
            if (a_start > a_end) errors.push(constants.ERR_START_TIME_END_TIME);
            if (errors.length != 0) {
                let isSrNoIndex = errorsArray.findIndex((ele) => ele.srNo == timeIntervals[k].srNo);
                if (isSrNoIndex != -1) {
                    errors.push(errorsArray[isSrNoIndex].errors[0]);
                    errorsArray.splice(isSrNoIndex, 1);
                }
                errorsArray.push({ srNo: timeIntervals[k].srNo, error: errors });
            }
        }
        return errorsArray;
    },

    async addDaysSetHours(days, date = new Date(), hours = null, minutes = null, seconds = null) {
        var result = new Date(date);
        result.setDate(result.getDate() + days);
        if (hours != null) result.setHours(hours);
        if (minutes != null) result.setHours(hours, minutes);
        if (seconds != null) result.setHours(hours, minutes, seconds);
        return result;
    },

    toDate(dStr, format) {
        var now = new Date();
        if (format == 'h:m') {
            now.setHours(dStr.substr(0, dStr.indexOf(':')));
            now.setMinutes(dStr.substr(dStr.indexOf(':') + 1));
            now.setSeconds(0);
            return now;
        } else return 'Invalid Format';
    },

    async getDate() {
        let d = new Date();
        d.setHours(d.getHours() + 5);
        d.setMinutes(d.getMinutes() + 30);
        return d;

        // return new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '')
    },

    async getFromFormat(date, format) {
        if (typeof date == 'string') date = new Date(date);
        var yyyy = date.getFullYear().toString();
        format = format.replace(/yyyy/g, yyyy);
        format = format.replace(/mmmm/g, date.toLocaleString('default', { month: 'long' }));
        format = format.replace(/mmm/g, date.toLocaleString('default', { month: 'short' }));
        var mm = (date.getMonth() + 1).toString();
        format = format.replace(/mm/g, mm[1] ? mm : '0' + mm[0]);
        var dd = date.getDate().toString();
        format = format.replace(/dd/g, dd[1] ? dd : '0' + dd[0]);
        var hh = date.getHours().toString();
        format = format.replace(/hh/g, hh[1] ? hh : '0' + hh[0]);
        var ii = date.getMinutes().toString();
        format = format.replace(/ii/g, ii[1] ? ii : '0' + ii[0]);
        var ss = date.getSeconds().toString();
        format = format.replace(/ss/g, ss[1] ? ss : '0' + ss[0]);
        let day = date.toLocaleDateString('en-IN', { weekday: 'short' });
        format = format.replace(/day/g, day);
        return format;
    },

    async inWords(num) {
        if (!num) return 'Zero Only';
        if ((num = num.toString()).length > 9) return 'overflow';
        let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
        if (!n) return;
        var str = '';
        str += n[1] != 0 ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'crore ' : '';
        str += n[2] != 0 ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'lakh ' : '';
        str += n[3] != 0 ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'thousand ' : '';
        str += n[4] != 0 ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'hundred ' : '';
        if (n[5] != 0) {
            str += str != '' ? 'and ' : '';
            str += a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]];
        }
        str += ' only';
        return str.toUpperCase();
    },

    async getDates(startDate, stopDate, fromFormat) {
        for (var arr = [], dt = new Date(startDate); dt <= new Date(stopDate); dt.setDate(dt.getDate() + 1)) {
            let format = fromFormat;
            let date = new Date(dt);
            if (typeof date == 'string') date = new Date(date);
            let yyyy = date.getFullYear().toString();
            format = format.replace(/yyyy/g, yyyy);
            let mm = (date.getMonth() + 1).toString();
            format = format.replace(/mm/g, mm[1] ? mm : '0' + mm[0]);
            let dd = date.getDate().toString();
            format = format.replace(/dd/g, dd[1] ? dd : '0' + dd[0]);
            let hh = date.getHours().toString();
            format = format.replace(/hh/g, hh[1] ? hh : '0' + hh[0]);
            let ii = date.getMinutes().toString();
            format = format.replace(/ii/g, ii[1] ? ii : '0' + ii[0]);
            let ss = date.getSeconds().toString();
            format = format.replace(/ss/g, ss[1] ? ss : '0' + ss[0]);
            let day = date.toLocaleDateString('en-IN', { weekday: 'short' });
            format = format.replace(/day/g, day);
            arr.push(format);
        }
        return arr;
    },

    async convertTimFormatFrom24To12(time) {
        // Check correct time format and split into components
        time = time.toString().match(/^([01]\d|2[0-3])(:)([0-5]\d)?$/) || [time];
        if (time.length > 1) {
            // If time format correct
            time = time.slice(1); // Remove full string match value
            time[5] = +time[0] < 12 ? ' AM' : ' PM'; // Set AM/PM
            time[0] = +time[0] % 12 || 12; // Adjust hours
        }
        return time.join(''); // return adjusted time or original string
    },

    // ======================================================================================================//
    // ============================== Date & Time Related Common Functions END ============================//
    // ======================================================================================================//

    // ======================================================================================================//
    // ============================== Database Related Common Functions START ===============================//
    // ======================================================================================================//

    saveGridFilters: async function (filterName, filterData, userId) {
        try {
            // find if record already exist
            let dbFilter = await UserGridFilter.findOne({ UserId: userId });

            // if not, create new record
            if (!dbFilter) {
                let userGridFilter = new UserGridFilter({
                    [filterName]: filterData,
                    UserId: userId,
                });
                await userGridFilter.save();
            }
            // else update existing record
            else {
                await UserGridFilter.updateOne({ UserId: userId }, { [filterName]: filterData });
            }
            return true;
        } catch (error) {
            // eslint-disable-next-line no-console
            console.log(error);
        }
    },

    getFacultyClassIdsByToken: async function (req) {
        // let tokenData = await getDecodedToken(req);
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            let facultyClassIds = (
                await db.FacultyClassMapping.findAll({
                    where: {
                        FacultyId: req.token.FacultyId,
                    },
                    attributes: ['ClassId'],
                })
            ).map((ele) => ele.ClassId);
            return facultyClassIds;
        } else {
            return [];
        }
    },

    getFacultySubjectIdsByToken: async function (req) {
        // let tokenData = await getDecodedToken(req);
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            let facultySubjectIds = (
                await db.FacultySubjectMapping.findAll({
                    where: {
                        FacultyId: req.token.FacultyId,
                    },
                    attributes: ['SubjectId'],
                })
            ).map((ele) => ele.SubjectId);
            return facultySubjectIds;
        } else {
            return null;
        }
    },

    getFacultyLocationIds: async function (facultyId) {
        let facultyLocationIds = (
            await db.FacultyLocationMapping.findAll({
                where: {
                    FacultyId: facultyId,
                },
                attributes: ['LocationId'],
            })
        ).map((ele) => ele.LocationId);
        return facultyLocationIds;
    },

    getFacultyClassIds: async function (facultyId) {
        let facultyClassIds = (
            await db.FacultyClassMapping.findAll({
                where: {
                    FacultyId: facultyId,
                },
                attributes: ['ClassId'],
            })
        ).map((ele) => ele.ClassId);
        return facultyClassIds;
    },

    getFacultySubjectIds: async function (facultyId) {
        let facultySubjectIds = (
            await db.FacultySubjectMapping.findAll({
                where: {
                    FacultyId: facultyId,
                },
                attributes: ['SubjectId'],
            })
        ).map((ele) => ele.SubjectId);
        return facultySubjectIds;
    },

    getAdminLocationIds: async function (adminId) {
        let adminLocationIds = (
            await db.AdminLocationMapping.findAll({
                where: {
                    AdminId: adminId,
                },
                attributes: ['LocationId'],
            })
        ).map((ele) => ele.LocationId);
        return adminLocationIds;
    },

    getStudentLocationId: async function (studentId, academicYearId) {
        return await db.StudentAcademicYearMapping.findOne({
            where: {
                StudentId: studentId,
                AcademicYearId: academicYearId,
            },
            attributes: ['LocationId'],
        }).LocationId;
    },

    getStudentClassId: async function (studentId, academicYearId) {
        const result = await db.StudentAcademicYearMapping.findOne({
            where: {
                StudentId: studentId,
                AcademicYearId: academicYearId,
                IsDeleted: false,
            },
            attributes: ['ClassId'],
            raw: true,
        });
        return result ? result.ClassId : null;
    },

    getStudentSectionIds: async function (StudentAcademicYearMappingId) {
        let studentSections = (
            await db.StudentAcademicYearSectionMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: StudentAcademicYearMappingId,
                },
                attributes: ['SectionId'],
                raw: true,
            })
        ).map((ele) => ele.SectionId);
        return studentSections;
    },

    getStudentSubjectIds: async function (StudentAcademicYearMappingId) {
        let studentSubjects = (
            await db.StudentAcademicYearSubjectMapping.findAll({
                where: {
                    StudentAcademicYearMappingId: StudentAcademicYearMappingId,
                },
                attributes: ['SubjectId'],
                raw: true,
            })
        ).map((ele) => ele.SubjectId);
        return studentSubjects;
    },

    getAllSubjectByClassIds: async function (classIds) {
        let subjectIdsOfClasses = (
            await db.ClassSubjectMapping.findAll({
                where: {
                    ClassId: { $in: classIds },
                },
                attributes: ['SubjectId'],
            })
        ).map((ele) => ele.SubjectId);
        return subjectIdsOfClasses;
    },

    sendEmail(emailObj, branchId = null) {
        return new Promise((resolve, reject) => {
            const mailServerTransport = {
                host: process.env.MAIL_SERVER_TRANSPORT_HOST,
                port: process.env.MAIL_SERVER_TRANSPORT_PORT,
                auth: {
                    user: process.env.MAIL_SERVER_TRANSPORT_AUTH_USER,
                    pass: process.env.MAIL_SERVER_TRANSPORT_AUTH_PASS,
                },
            };
            var transport = mailer.createTransport(mailServerTransport);
            var template = handlebars.compile(emailObj.EmailTemplate);
            if (!emailObj.Replacements) emailObj.Replacements = {};
            if (!emailObj.Attachment) emailObj.Attachment = [];
            if (!emailObj.from) emailObj.from = process.env.MAIL_SERVER_FROM;
            var htmlToSend = template(emailObj.Replacements);
            var mailOptions = {
                from: `Eduwity Solutions<${emailObj.from}>`,
                to: emailObj.To,
                subject: emailObj.Subject,
                html: htmlToSend,
                attachments: emailObj.Attachment,
            };
            transport.sendMail(mailOptions, function (error, response) {
                let isFail = false;
                let status = enums.EmailLogStatus.Success.key;
                let failReason = '';
                if (error) {
                    resolve({
                        data: error,
                        status: HttpStatusCode.BAD_REQUEST,
                    });
                    isFail = true;
                    failReason = error.message;
                    status = enums.EmailLogStatus.Failed.key;
                } else {
                    resolve({
                        data: response,
                        status: HttpStatusCode.OK,
                    });
                }
                db.EmailLogs.create({
                    From: emailObj.From,
                    To: emailObj.To,
                    EmailSubject: emailObj.Subject,
                    EmailBody: htmlToSend,
                    Status: status,
                    IsFail: isFail,
                    FailReason: failReason,
                    Date: moment().format(),
                    BranchId: branchId,
                });
            });
        });
    },

    async checkDuplicateName(
        req,
        tableName,
        duplicateFieldNames = ['Name'],
        customCondition = {},
        isDeleteCondition = true,
        isBranchCondition = true
    ) {
        // let tokenData = await getDecodedToken(req);

        let matchId = [];
        let deleteCond = [];
        let branchCond = [];
        let duplicateFieldsCond = [];
        if (req.body.Id)
            matchId = [
                {
                    Id: {
                        $ne: req.body.Id,
                    },
                },
            ];
        if (isDeleteCondition) deleteCond = [{ IsDeleted: false }];
        if (isBranchCondition) branchCond = [{ BranchId: Number(req.token.BranchId) }];
        duplicateFieldNames.forEach((fieldName) => {
            duplicateFieldsCond.push({
                [fieldName]: req.body[fieldName],
            });
        });
        let duplicateRecord = await db[tableName].findOne({
            where: {
                $and: [
                    deleteCond,
                    matchId,
                    branchCond,
                    {
                        $or: duplicateFieldsCond,
                    },
                    customCondition,
                ],
            },
        });
        return duplicateRecord ? true : false;
    },

    async getNewNumberBasedOnDbRecords(tableName, fieldName, branchId = 0, customCondition = {}) {
        let matchQuery = {};
        if (branchId != 0) {
            matchQuery.BranchId = branchId;
        }
        let latestDbRecord = await db[tableName].findAll({
            where: {
                $and: [matchQuery, customCondition, { [fieldName]: { $ne: null } }],
            },
            limit: 1,
            order: [['Id', 'DESC']],
        });
        if (latestDbRecord.length == 0 || !latestDbRecord[0][fieldName]) return null;
        let latestNumberFromDB = latestDbRecord[0][fieldName];
        let numbArray = latestNumberFromDB.match(/\d+/g);
        if (!numbArray) return latestNumberFromDB + '-1';
        return latestNumberFromDB.replace(numbArray[numbArray.length - 1], (Number(numbArray[numbArray.length - 1]) + 1).toString());
    },

    // Update Setup Assistant Data
    async updateSetupAssistantData(branchId, title, transaction = null) {
        try {
            let dbBranch = await db.Branch.findOne({
                where: {
                    Id: branchId,
                },
                attributes: ['Id', 'SetupAssistantJson'],
                transaction,
            });
            if (dbBranch) {
                let dataToUpdate;
                if (dbBranch.SetupAssistantJson == null) dataToUpdate = constants.SETUP_ASSISTANT_INIT_DATA;
                else dataToUpdate = JSON.parse(dbBranch.dataValues.SetupAssistantJson);

                dataToUpdate.forEach((data) => {
                    if (data.Title == title) {
                        data.IsVisited = true;
                        data.IsCreated = true;
                    }
                });
                dataToUpdate = JSON.stringify(dataToUpdate);

                await db.Branch.update({ SetupAssistantJson: dataToUpdate }, { where: { Id: branchId }, transaction });

                return true;
            }
        } catch (error) {
            this.throwException(error);
            return false;
        }
    },

    /**
     *
     * @param {*} str string to replace from
     * @param {*} data data to replace { key: value }
     */
    replaceString(str, data = {}) {
        var re = new RegExp(Object.keys(data).join('|'), 'gi');

        return str.replace(re, function (matched) {
            return data[matched];
        });
    },

    // Create Notification
    /**
     *
     * @param {*} req request object
     * @param {*} notification notification data { Title, Description, Module, EntityId(FK for respective table) }
     * @param {*} permissionNames Permission[] the users must have to receive this notification
     * @param {*} eventName EntityValue for ReferenceData Table
     * @param {*} userRoleIds UserRoles[] to include - empty for all
     * @param {*} userIds Specific UserIds[] - empty for all
     * @param {*} boardIds BoardIds[]
     * @param {*} locationIds LocationIds[]
     * @param {*} classIds ClassIds[]
     * @param {*} sectionIds SectionIds[]
     * @param {*} subjectIds SubjectIds[]
     * @param {*} studentAcademicYearMappingIds StudentAcademicYearMappingIds[]
     * @param {*} CustomNotifications Pass CustomMessage for Users [{ UserId, Title, Body }]
     * @returns Sends notification(System, Email, Whatsapp) to user if applicable.
     */
    async createNotification(
        req,
        notification,
        permissionNames,
        eventName,
        userRoleIds = [],
        userIds = [],
        boardIds = [],
        locationIds = [],
        classIds = [],
        sectionIds = [],
        subjectIds = [],
        studentAcademicYearMappingIds = [],
        CustomNotifications = []
    ) {
        try {
            if (typeof permissionNames === 'string') {
                permissionNames = [permissionNames];
            }
            // remove null or undefined
            userRoleIds = userRoleIds.filter((e) => e);
            userIds = userIds.filter((e) => e);
            boardIds = boardIds.filter((e) => e);
            locationIds = locationIds.filter((e) => e);
            classIds = classIds.filter((e) => e);
            sectionIds = sectionIds.filter((e) => e);
            subjectIds = subjectIds.filter((e) => e);

            // call stored procedure to get users which need to notify
            let spResponse = await db.sequelize.query(
                'Exec SP_GetUsersByPermission :PermissionNames, :EventName, :UserIds, :StudentAcademicYearMappingIds, :UserRoleIds, :BoardIds, :LocationIds, :ClassIds, :SectionIds, :SubjectIds, :BranchId, :AcademicYearId',
                {
                    replacements: {
                        PermissionNames: permissionNames.length > 0 ? permissionNames.join(',') : '',
                        EventName: eventName,
                        UserIds: userIds.length > 0 ? userIds.join(',') : '',
                        StudentAcademicYearMappingIds:
                            studentAcademicYearMappingIds.length > 0 ? studentAcademicYearMappingIds.join(',') : '',
                        UserRoleIds: userRoleIds.length > 0 ? userRoleIds.join(',') : '',
                        BoardIds: boardIds.length > 0 ? boardIds.join(',') : '',
                        LocationIds: locationIds.length > 0 ? locationIds.join(',') : '',
                        ClassIds: classIds.length > 0 ? classIds.join(',') : '',
                        SectionIds: sectionIds.length > 0 ? sectionIds.join(',') : '',
                        SubjectIds: subjectIds.length > 0 ? subjectIds.join(',') : '',
                        BranchId: Number(req.token.BranchId),
                        AcademicYearId: req?.body?.AcademicYearId ? req?.body?.AcademicYearId : Number(req.token.AcademicYearId),
                    },
                    type: Sequelize.QueryTypes.SELECT,
                }
            );

            // format response data
            spResponse = _.mapValues(_.groupBy(spResponse, 'TableModule'), (clist) => clist.map((ele) => _.omit(ele, 'TableModule')));

            // Check Notification Configuration
            let notificationConf = spResponse.NotificationConfiguration[0];
            if (notificationConf && !notificationConf.IsSystem && !notificationConf.IsEmail && !notificationConf.IsWhatsApp) {
                return true;
            }
            const StudentUserIds = [];
            let UserIds = [];

            if (spResponse?.UserData)
                UserIds = spResponse.UserData.map((e) => {
                    if (e.UserRoleId == enums.UserRole.Student.value) StudentUserIds.push(e.UserId);
                    return e.UserId;
                }).filter((n) => n);

            if (StudentUserIds.length > 0) {
                const dbParent = await db.Parent.findAll({
                    attributes: [
                        [db.Sequelize.col('User.FirebaseToken'), 'FirebaseToken'],
                        [db.Sequelize.col('Parent.UserId'), 'ParentUserId'],
                        [db.Sequelize.col('User.Username'), 'Username'],
                        [db.Sequelize.col('UserProfile.Email'), 'Email'],
                        [db.Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
                        [db.Sequelize.col('Students.UserId'), 'UserId'],
                    ],
                    where: {
                        IsDeleted: false,
                    },
                    include: [
                        {
                            model: db.User,
                            as: 'User',
                            attributes: [],
                        },
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                        },
                        {
                            model: db.Student,
                            as: 'Students',
                            attributes: [],
                            where: {
                                IsDeleted: false,
                                UserId: { [Op.in]: StudentUserIds },
                            },
                        },
                    ],
                    group: [
                        'Parent.UserId',
                        'User.FirebaseToken',
                        'User.Username',
                        'UserProfile.ContactNumber',
                        'UserProfile.Email',
                        'Students.UserId',
                    ],
                    raw: true,
                });
                if (dbParent.length > 0) {
                    dbParent.forEach((parent) => {
                        spResponse.UserData.push(parent);
                        UserIds.push(parent.ParentUserId);
                    });
                }
            }

            const oneMonthAgo = new Date();
            oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
            const dbUserSession = await UserSession.find(
                {
                    UserId: { $in: UserIds },
                    FcmToken: { $ne: null },
                    ActiveDate: { $gte: oneMonthAgo },
                    LogoutTime: null,
                },
                {
                    UserId: 1,
                    FcmToken: 1,
                    _id: 1,
                }
            ).sort({ CreatedOn: -1 });
            const dbUserSessionGrouped = _.groupBy(dbUserSession, 'UserId');
            // if system notification
            if (notificationConf.IsSystem) {
                let currentDate = new Date();

                if (CustomNotifications.length > 0) {
                    var dataToCreate = [];
                    CustomNotifications.forEach((i) => {
                        let dataToSave = {
                            Title: i?.Title || notification.Title,
                            Description: i.Body,
                            Module: notification.Module,
                            EntityId: i?.EntityId || notification.EntityId,
                            Payload: i?.Payload || null,
                            CreatedOn: currentDate,
                            CreatedTime: currentDate.getHours() + ':' + currentDate.getMinutes(),
                            UserIds: [i.UserId],
                            ReadByUserIds: [],
                            OpenByUserIds: [],
                            BranchId: Number(req.token.BranchId),
                            AcademicYearId: Number(req.token.AcademicYearId),
                        };
                        dataToCreate.push(dataToSave);
                    });

                    var allNotifications = await Notification.insertMany(dataToCreate);
                    allNotifications = JSON.parse(JSON.stringify(allNotifications));

                    // Socket IO notification
                    allNotifications.forEach((nt) => {
                        // find all connected session for current user.
                        const receiverSocketUser = global.users.filter((e) => nt.UserIds.include(e.UserId));
                        if (receiverSocketUser.length > 0) {
                            // Send IO notification for all sessions
                            receiverSocketUser.forEach((user) => {
                                global.io.to(user.SocketId).emit('new-notification', nt);
                            });
                        }
                    });

                    // Notification Objects for Firebase
                    const notificationData = [];
                    if (dbUserSession?.length && dbUserSession?.length > 0) {
                        spResponse.UserData.forEach((i) => {
                            let notificationRow = CustomNotifications.find((u) => u.UserId == i.UserId);
                            const userSessions = dbUserSessionGrouped[i.UserId] || [];
                            const fcmTokens = userSessions.map((session) => session.FcmToken);
                            //todo: filter all token for current user from dbUserSessionGrouped;
                            if (notificationRow && fcmTokens.length > 0) {
                                notificationData.push({
                                    Tokens: fcmTokens,
                                    Title: notificationRow.Title,
                                    Body: notificationRow.Body,
                                    Payload: notificationRow.Payload,
                                });
                            }
                        });
                        // Firebase Push notification
                        this.sendPushNotification(notificationData);
                    }
                } else {
                    let dataToSave = {
                        Title: notification.Title,
                        Description: notification.Description,
                        Module: notification.Module,
                        Payload: notification.Payload || null,
                        EntityId: notification.EntityId,
                        CreatedOn: currentDate,
                        CreatedTime: currentDate.getHours() + ':' + currentDate.getMinutes(),
                        UserIds: UserIds,
                        ReadByUserIds: [],
                        OpenByUserIds: [],
                        BranchId: Number(req.token.BranchId),
                        AcademicYearId: Number(req.token.AcademicYearId),
                    };
                    // const newNotification = await Notification.insertMany(dataToSave)
                    const newNotification = await Notification.create(dataToSave);

                    // Socket IO Notification
                    const receiverSocketUser = global.users.filter((e) => UserIds.includes(e.UserId));
                    if (receiverSocketUser.length > 0) {
                        receiverSocketUser.forEach((user) => {
                            global.io.to(user.SocketId).emit('new-notification', newNotification);
                        });
                    }

                    // Notification Objects for Firebase
                    let notificationData = [];
                    if (dbUserSession?.length && dbUserSession?.length > 0) {
                        dbUserSession.forEach((i) => {
                            notificationData.push({
                                Tokens: [i.FcmToken],
                                Title: newNotification.Title,
                                Body: newNotification.Description,
                                Payload: newNotification.Payload,
                            });
                        });
                    }

                    // Firebase Push notification
                    this.sendPushNotification(notificationData);
                }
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
                        attributes: [],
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

            // if email notification
            if (notificationConf.IsEmail) {
                let dataToSave = {
                    FromEmailId: process.env.MAIL_SERVER_FROM,
                    ToEmailIds: spResponse.UserData.map((e) => e.Email).filter((n) => n),
                    EmailTemplate: constants.EMAIL_TEMP_NOTIFICATION,
                    Replacements: {
                        UserData: spResponse.UserData,
                        NotificationTitle: notification.Title,
                        NotificationDescription: notification.Description,
                    },
                    Subject: notification.Title,
                };
                await EmailQueue.create(dataToSave);

                var emailTemplate = await db.EmailTemplate.findOne({
                    where: {
                        Name: constants.EMAIL_TEMP_NOTIFICATION,
                        IsDeleted: false,
                        $or: [{ InstituteId: Number(req.token.InstituteId) }, { InstituteId: null }],
                    },
                    attribute: ['Id', 'Html', 'EmailSubject'],
                    order: [['CreatedOn', 'DESC']],
                    raw: true,
                });

                const emailObj = {
                    To: dataToSave.ToEmailIds,
                    EmailTemplate: emailTemplate.Html,
                    Replacements: {
                        InstituteName: dbBranch.InstituteName,
                        NotificationTitle: notification.Title,
                        NotificationDescription: notification.Description,
                        FrontendLink: process.env.WEB_URL,
                    },
                    Subject: notification.Title,
                };
                const mailResponse = await this.sendEmail(emailObj, Number(req.token.BranchId));

                // update message status
                EmailQueue.updateOne(
                    {
                        Status:
                            mailResponse.status != HttpStatusCode.OK
                                ? enums.EmailLogStatus.Success.value
                                : enums.EmailLogStatus.Failed.value,
                    },
                    {
                        where: {
                            _id: mailResponse._id,
                        },
                    }
                );
            }

            // if whatsapp notification
            if (notificationConf.IsWhatsApp) {
                let dataToSave = {
                    ToWhatsAppNumbers: spResponse.UserData.map((e) => e.ContactNumber).filter((n) => n),
                    Body: `*Title:* ${notification.Title}\n *Description:* ${notification.Description}`,
                };
                // insert in logs
                await WhatsAppQueue.create(dataToSave);

                // Message suffix for Institute
                const footerMsg = `\n\n*${dbBranch.InstituteName}*\n${dbBranch.InstituteEmail ? `*Email:* ${dbBranch.InstituteEmail}` : ''
                    }\n${dbBranch.InstituteContactNumber ? `*Contact:* ${dbBranch.InstituteContactNumber}` : ''}`;

                let dataToSend = { EntityId: req.token.InstituteId };

                dataToSend.WhatsAppMessageToSend = spResponse.UserData.map(
                    (i) =>
                        new Object({
                            Number: i.ContactNumber,
                            Message: notification.Description + footerMsg,
                        })
                );

                dataToSend.WhatsAppMessageToSend = [...new Set(dataToSend.WhatsAppMessageToSend.filter((e) => e.Number != null))];

                this.apiRequest({
                    method: 'POST',
                    url: config.whatsAppWebApiEndpoint + 'sendWhatsAppMessage',
                    headers: { 'content-type': 'application/json', eduwityApiKey: config.eduwityApiKey },
                    body: dataToSend,
                    json: true,
                });
            }

            return true;
        } catch (error) {
            this.throwException(error);
        }
    },

    transformFCMData(payload) {
        if (!payload || typeof payload !== 'object') {
            return {};
        }
        Object.keys(payload).forEach((key) => {
            if (!payload[key]) {
                payload[key] = '';
            } else if (typeof payload[key] != 'string') {
                payload[key] = String(payload[key]);
            }
        });
        return payload;
    },

    /**
     *
     * @param {*} data accepts array of object with properties [{ Tokens, Title, Body }].
     * @returns Send Firebase Push notification
     */
    sendPushNotification: async function (data) {
        try {
            for (const i of data) {
                let messages = {
                    tokens: i.Tokens,
                    notification: {
                        title: i.Title,
                        body: i.Body,
                    },
                    data: this.transformFCMData(i.Payload),
                };
                if (messages?.tokens?.length > 0) {
                    await admin.messaging().sendEachForMulticast(messages);
                }
            }
            return true;
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('Error Sending Notification:', err.message);
            return true;
        }
    },

    async getSubjectName(subjectId) {
        let dbSubjectName = await db.Subject.findOne({
            where: {
                Id: subjectId,
                IsDeleted: false,
            },
            attributes: ['Name'],
        });
        return dbSubjectName.Name;
    },

    async getStudentUserIds(studentIds) {
        let dbStudentUserIds = (
            await db.Student.findAll({
                where: {
                    Id: {
                        $in: studentIds,
                    },
                    IsDeleted: false,
                    IsStudentLeft: false,
                },
                attributes: ['UserId'],
            })
        ).map((e) => e.UserId);
        return dbStudentUserIds;
    },

    async getClassName(classIds) {
        let dbClassName = (
            await db.Class.findAll({
                where: {
                    Id: {
                        $in: classIds,
                    },
                    IsDeleted: false,
                },
                order: [['Name', 'ASC']],
                attributes: ['Name'],
            })
        ).map((e) => e.Name);
        return dbClassName;
    },

    async getUserName(userId) {
        let dbUserName = await db.User.findOne({
            where: {
                Id: userId,
                IsDeleted: false,
            },
            attributes: ['FirstName', 'LastName'],
        });
        return dbUserName.FirstName + ' ' + dbUserName.LastName;
    },

    async generateUsername(dbUserProfile) {
        let username;
        username = dbUserProfile.FirstName.substring(0, 1).toUpperCase();
        if (dbUserProfile.LastName && dbUserProfile.LastName.substring(0, 1).toUpperCase() != '')
            username += dbUserProfile.LastName.substring(0, 1).toUpperCase();
        else username += dbUserProfile.FirstName.substring(1, 2).toUpperCase();
        username += Math.floor(100000 + Math.random() * 900000).toString();
        return username;
    },

    async getAgeFromBithdate(dateOfBirth) {
        var today = new Date();
        var birthDate = new Date(dateOfBirth);
        var age = today.getFullYear() - birthDate.getFullYear();
        var m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    },

    async getAssociatedData(tableName, conditions = {}, branchId = 0, isDeleteCondition = true) {
        let branchCond = {};
        let deleteCond = {};
        if (branchId != 0) {
            branchCond.BranchId = branchId;
        }
        if (isDeleteCondition) deleteCond = { IsDeleted: false };
        let dbData = await db[tableName].findAll({
            where: {
                $and: [conditions, branchCond, deleteCond],
            },
        });
        return dbData;
    },

    async getWorkFlowStatusByEntityName(entityName) {
        let workFlowEntity = await db.WorkFlowEntity.findOne({
            where: {
                Name: entityName,
            },
        });
        if (!workFlowEntity) return [];

        return await db.WorkFlowEntityStatusMapping.findAll({
            where: {
                EntityId: workFlowEntity.Id,
            },
            include: [
                {
                    model: db.WorkFlowStatus,
                    as: 'StatusIdData',
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('StatusIdData.Name'), 'Status']],
            },
        });
    },

    async deleteAllBranchRelatedData(branchId, transaction) {
        // delete users
        await db.User.update(
            { IsDeleted: true },
            {
                where: { BranchId: branchId, IsDeleted: false },
                transaction,
            }
        );
        await db.UserProfile.update(
            { IsDeleted: true },
            {
                where: { BranchId: branchId, IsDeleted: false },
                transaction,
            }
        );
        await db.Branch.update(
            { IsDeleted: true },
            {
                where: { BranchId: branchId, IsDeleted: false },
                transaction,
            }
        );
        await db.Principal.update(
            { IsDeleted: true },
            {
                where: { BranchId: branchId, IsDeleted: false },
                transaction,
            }
        );
        await db.Admin.update(
            { IsDeleted: true },
            {
                where: { BranchId: branchId, IsDeleted: false },
                transaction,
            }
        );
        await db.Faculty.update(
            { IsDeleted: true },
            {
                where: { BranchId: branchId, IsDeleted: false },
                transaction,
            }
        );
        await db.Student.update(
            { IsDeleted: true },
            {
                where: { BranchId: branchId, IsDeleted: false },
                transaction,
            }
        );
        await db.StudentAcademicYearMapping.update(
            { IsDeleted: true },
            {
                where: { BranchId: branchId, IsDeleted: false },
                transaction,
            }
        );

        return true;
    },

    async manageCronConfig(req) {
        const transaction = await db.sequelize.transaction();
        try {
            // create object from request data
            let objToManage = new Object({
                BranchId: Number(req.token.BranchId),
                Duration: req.body.Duration,
                Date: await this.getDate(),
                Module: req.body.Module,
                DocumentType: req.body.DocumentType,
                ReportStatus: req.body.ReportStatus,
            });

            let resMes, auditAction;

            const dbBranchCronConfig = await db.BranchCronConfig.findOne({
                where: {
                    IsDeleted: false,
                    BranchId: Number(req.token.BranchId),
                    Module: req.body.Module,
                },
                order: [['CreatedOn', 'DESC']],
            });

            if (dbBranchCronConfig) {
                objToManage.UpdatedBy = req.token.UserId;
                objToManage.UpdatedOn = await this.getDate();
                dbBranchCronConfig.set(objToManage);
                await dbBranchCronConfig.save({ transaction });

                // delete location mapping
                await db.CronLocationMapping.destroy({
                    where: {
                        BranchCronConfigId: dbBranchCronConfig.Id,
                    },
                    transaction,
                });
                // delete Board mapping
                await db.CronBoardMapping.destroy({
                    where: {
                        BranchCronConfigId: dbBranchCronConfig.Id,
                    },
                    transaction,
                });
                // delete class mapping
                await db.CronClassMapping.destroy({
                    where: {
                        BranchCronConfigId: dbBranchCronConfig.Id,
                    },
                    transaction,
                });

                // bulk create cron location
                let cronLocationMappingData = [];
                req.body.LocationIds.forEach((loc) => {
                    cronLocationMappingData.push({
                        LocationId: loc,
                        BranchCronConfigId: dbBranchCronConfig.Id,
                    });
                });
                await db.CronLocationMapping.bulkCreate(cronLocationMappingData, { transaction });

                // bulk create cronBoards
                let cronBoardMappingData = [];
                req.body.BoardIds.forEach((bor) => {
                    cronBoardMappingData.push({
                        BoardId: bor,
                        BranchCronConfigId: dbBranchCronConfig.Id,
                    });
                });
                await db.CronBoardMapping.bulkCreate(cronBoardMappingData, { transaction });

                // bulk create cronClass
                let cronClassMappingData = [];
                req.body.ClassIds.forEach((cla) => {
                    cronClassMappingData.push({
                        ClassId: cla,
                        BranchCronConfigId: dbBranchCronConfig.Id,
                    });
                });
                await db.CronClassMapping.bulkCreate(cronClassMappingData, { transaction });

                auditAction = enums.AuditAction.Updated.key;
            } else {
                objToManage.CreatedBy = req.token.UserId;
                objToManage.CreatedOn = await this.getDate();
                var dbBranchCronConfigCreate = await db.BranchCronConfig.create(objToManage, { transaction });

                // bulk create cronlocation
                let cronLocationMappingData = [];
                req.body.LocationIds.forEach((loc) => {
                    cronLocationMappingData.push({
                        LocationId: loc,
                        BranchCronConfigId: dbBranchCronConfigCreate.Id,
                    });
                });
                await db.CronLocationMapping.bulkCreate(cronLocationMappingData, { transaction });

                // bulk create cronBoards
                let cronBoardMappingData = [];
                req.body.BoardIds.forEach((bor) => {
                    cronBoardMappingData.push({
                        BoardId: bor,
                        BranchCronConfigId: dbBranchCronConfigCreate.Id,
                    });
                });
                await db.CronBoardMapping.bulkCreate(cronBoardMappingData, { transaction });

                // bulk create cronClass
                let cronClassMappingData = [];
                req.body.ClassIds.forEach((cla) => {
                    cronClassMappingData.push({
                        ClassId: cla,
                        BranchCronConfigId: dbBranchCronConfigCreate.Id,
                    });
                });
                await db.CronClassMapping.bulkCreate(cronClassMappingData, { transaction });
                // eslint-disable-next-line no-unused-vars
                auditAction = enums.AuditAction.Created.key;
            }

            // eslint-disable-next-line no-unused-vars
            resMes = con.BRANCH_CRON_CONFIG_UPDATED;

            // auditLog.addAuditLogs(
            //     con.AUDIT_MODULE_BRANCH_CRON_CONFIG,
            //     auditAction,
            //     req.token.UserId,
            //     req.token.FirstName + ' ' + req.token.LastName,
            //     objToManage,
            //     objToManage.Name
            // );

            await transaction.commit();
            return true;
        } catch (err) {
            await transaction.rollback().catch();
            console.log(err);
            throw err;
        }
    },

    async getCronConfig(req) {
        var dbBranchCronConfig = await db.BranchCronConfig.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                Module: req.body.Module,
            },
            include: [
                {
                    model: db.CronLocationMapping,
                    attributes: ['LocationId'],
                },
                {
                    model: db.CronBoardMapping,
                    attributes: ['BoardId'],
                },
                {
                    model: db.CronClassMapping,
                    attributes: ['ClassId'],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        dbBranchCronConfig = JSON.parse(JSON.stringify(dbBranchCronConfig));

        if (dbBranchCronConfig) {
            dbBranchCronConfig.LocationIds = dbBranchCronConfig.CronLocationMappings.map((i) => i.LocationId);
            dbBranchCronConfig.BoardIds = dbBranchCronConfig.CronBoardMappings.map((i) => i.BoardId);
            dbBranchCronConfig.ClassIds = dbBranchCronConfig.CronClassMappings.map((i) => i.ClassId);

            delete dbBranchCronConfig.CronLocationMappings;
            delete dbBranchCronConfig.CronBoardMappings;
            delete dbBranchCronConfig.CronClassMappings;
        }
        // auditLog.addAuditLogs(
        //     con.AUDIT_MODULE_BRANCH_CRON_CONFIG,
        //     enums.AuditAction.Visited.key,
        //     req.token.UserId,
        //     req.token.FirstName + ' ' + req.token.LastName,
        //     null,
        //     null,
        //     false
        // );
        return dbBranchCronConfig;
    },

    async getStoreName(StoreId) {
        let storeName = '';
        const dbStore = await db.InventoryStore.findOne({
            where: {
                Id: StoreId,
                IsDeleted: false,
            },
            raw: true,
        });
        storeName = dbStore.Name;
        return storeName;
    },

    async getCourseSubtopicCount(req, CourseIds) {
        var filters = {};
        if (CourseIds.length > 0) {
            filters = {
                Id: { $in: CourseIds },
            };
        }
        const CourseSubtopicCounts = await db.CourseSubtopic.findAll({
            attributes: [
                [Sequelize.fn('COUNT', 'Id'), 'SubtopicCount'],
                [Sequelize.col('CourseTopic.CourseId'), 'CourseId'],
            ],
            include: [
                {
                    model: db.CourseTopic,
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.Course,
                            attributes: [],
                            required: true,
                            where: { BranchId: req.token.BranchId, ...filters },
                        },
                    ],
                },
            ],
            group: ['CourseId'],
            raw: true,
        });
        return CourseSubtopicCounts;
    },

    /**
     *
     * @param {*} req
     * @param {*} CourseIds
     * @param {*} type: 1 for count, 2 for course wise subtopic Ids array. 1 Default
     * @returns
     */
    async getCourseProgressCount(req, CourseIds, type = 1) {
        var filters = {};
        if (CourseIds.length > 0) {
            filters = {
                Id: { $in: CourseIds },
            };
        }

        var options = {};

        if (type == 1) {
            options = { group: ['CourseId'] };
        }
        var CourseProgresses = await db.CourseStudentProgress.findAll({
            where: {
                StudentAcademicYearMappingId: req.token.StudentAcademicYearMappingId,
            },
            attributes: [
                type == 1 ? [Sequelize.fn('COUNT', 'CourseSubtopicId'), 'SubtopicCount'] : 'CourseSubtopicId',
                [Sequelize.col('CourseSubtopic.CourseTopic.CourseId'), 'CourseId'],
            ],
            include: [
                {
                    model: db.CourseSubtopic,
                    required: true,
                    attributes: [],
                    include: [
                        {
                            model: db.CourseTopic,
                            attributes: [],
                            required: true,
                            include: [
                                {
                                    model: db.Course,
                                    attributes: [],
                                    required: true,
                                    where: { BranchId: req.token.BranchId, ...filters },
                                },
                            ],
                        },
                    ],
                },
            ],
            ...options,
            raw: true,
        });

        if (type == 2) {
            const groupedData = _.groupBy(CourseProgresses, 'CourseId');
            return groupedData;
        }
        return CourseProgresses;
    },

    async getRazorPayCredentials(InstituteId, CustomFilter = {}) {
        return await db.RazorPayCredentials.findOne({
            attributes: {
                exclude: ['CreatedBy', 'UpdatedBy', 'CreatedOn', 'UpdatedOn'],
            },
            where: {
                IsDeleted: false,
                InstituteId: InstituteId,

                // $or: [
                //     {
                //     },
                //     // {
                //     //     IsDefault: true,
                //     // },
                // ],
                ...CustomFilter,
            },
            raw: true,
            order: [['InstituteId', 'DESC']],
        });
    },

    /**
     *
     * @description return date&Time in UTC format as per required with addon/deduction as param.
     */
    async getUTCDateComponents({ dateObj, addMinutes = 0, subtractMinutes = 0, addHours = 0, addDays = 0 }) {
        if (!(dateObj instanceof Date) || isNaN(dateObj)) {
            throw new Error('Invalid Date object');
        }
        // Apply the time adjustments
        dateObj.setUTCMinutes(dateObj.getUTCMinutes() + addMinutes);
        dateObj.setUTCHours(dateObj.getUTCHours() + addHours);
        dateObj.setUTCDate(dateObj.getUTCDate() + addDays);
        dateObj.setUTCMinutes(dateObj.getUTCMinutes() - subtractMinutes);

        const pad = (number) => number.toString().padStart(2, '0');

        const year = dateObj.getUTCFullYear();
        const month = pad(dateObj.getUTCMonth() + 1); // Months are zero-indexed
        const date = pad(dateObj.getUTCDate());
        const hours = pad(dateObj.getUTCHours());
        const minutes = pad(dateObj.getUTCMinutes());
        const seconds = pad(dateObj.getUTCSeconds());

        const utcDate = `${year}-${month}-${date}`;
        const utcTime = `${hours}:${minutes}:${seconds}`;
        const utcDateTime = `${utcDate}T${utcTime}Z`;

        return {
            utcDate,
            utcTime,
            utcDateTime,
        };
    },

    getUserIP(req) {
        var clientIP = req.ip || req.socket.remoteAddress;
        return clientIP.includes('::ffff:') ? clientIP.split('::ffff:')[1] : clientIP;
    },

    getParsedUA(ua) {
        // UA parser
        let parser = new UAParser(ua);
        let parserResult = parser.getResult();

        const userAgent = parserResult.ua || null;

        // Client OS
        const os = parserResult.os.name && parserResult.os.version ? parserResult.os.name + ' ' + parserResult.os.version : null;

        // Client Browser
        const browser =
            parserResult.browser.name && parserResult.browser.version
                ? parserResult.browser.name + '/' + parserResult.browser.version
                : null;

        return { os, browser, userAgent };
    },
    /**
     * Function to generate HMAC Digest
     * @param {*} data - string to generate digest from.
     * @param {*} PrivateKey - Key for encryption
     */
    generateHmacDigest(data, PrivateKey) {
        const hmac = crypto.createHmac('sha256', PrivateKey);
        hmac.update(data);
        return hmac.digest('hex').toString();
    },

    /**
     *
     * @param {*} data - string data to digest
     * @param {*} expectedSignature - req.headers[config.SignatureKey]
     * @param {*} PrivateKey - Shared Key between Eduwity and ThirdParty, config.PrivateKey
     */
    verifyHmacDigest(data, expectedSignature, PrivateKey) {
        // Generate digest using data
        const generatedDigest = this.generateHmacDigest(data, PrivateKey);

        if (expectedSignature === generatedDigest) {
            return true;
        }
        return false;
    },

    async startTransaction() {
        const transaction = await db.sequelize.transaction();
        return { transaction };
    },
    async commitTransaction(transaction) {
        await transaction.commit();
        return true;
    },
    async rollbackTransaction(transaction, session) {
        try {
            await transaction.rollback();

            if (session) {
                await session.abortTransaction();
                session.endSession();
            }
            return true;
        } catch (err) {
            // eslint-disable-next-line no-console
            if (process.env.NODE_ENV !== 'production') console.log('Error In rolling back transaction:', err.message);
            return false;
        }
    },
    getDaysBetweenDates(StartDate, EndDate) {
        // Convert both dates to UTC to avoid timezone issues
        const utcStartDate = new Date(StartDate).setHours(0, 0, 0, 0);
        const utcEndDate = new Date(EndDate).setHours(0, 0, 0, 0);

        // Calculate the difference in milliseconds
        const diffInMs = utcEndDate - utcStartDate;

        // Convert milliseconds to days
        return Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    },
    /**
     * Common function to make API requests using axios.
     * @param {string} url - The API endpoint.
     * @param {string} method - The HTTP method (GET, POST, PUT, DELETE, etc.).
     * @param {Object} [data={}] - Data to be sent with POST/PUT requests.
     * @param {Object} [params={}] - Query parameters for GET requests.
     * @param {Object} [headers={}] - Optional headers for the request.
     * @returns {Object} - The response data or error.
     */
    async axiosRequest({ url, method = 'GET', data = {}, params = {}, headers = {} }) {
        try {
            const response = await axios({
                url,
                method,
                data,
                params,
                headers,
            });

            return { status: HttpStatusCode.OK, data: response.data };
        } catch (error) {
            const defaultMessage = error.message || 'Some error occurred while waiting for response from server.';
            if (error?.response) {
                return {
                    status: HttpStatusCode.BAD_REQUEST,
                    data: error.response.data,
                    message: defaultMessage,
                };
            }
            return {
                status: HttpStatusCode.INTERNAL_SERVER_ERROR,
                message: defaultMessage,
            };
        }
    },
    readFileAsync(filePath) {
        return new Promise((resolve, reject) => {
            fs.readFile(path.resolve(filePath), 'utf8', (error, data) => {
                if (error) return reject(error);
                resolve(data);
            });
        });
    },
    // ======================================================================================================//
    // ============================== Database Related Common Functions END =================================//
    // ======================================================================================================//
};

async function getDecodedToken(req) {
    let tokenData = {};
    var bearerHeader = req.headers['authorization'];
    var bearerToken = bearerHeader?.split(' ')[0];
    if (bearerToken == undefined || bearerToken == '' || bearerToken == 'null' || bearerToken == 'undefined' || !bearerToken) return null;
    tokenData = await jwt.verify(bearerToken, constants.jwtConfig.secretKey, function (err, decoded) {
        if (err) return null;

        if (decoded && decoded.UserRoleId == enums.UserRole.Parent.value) decoded.UserRoleId = enums.UserRole.Student.value;
        return decoded;
    });
    return tokenData;
}

function protectEmail(email) {
    let avg, splitted, part1, part2;
    splitted = email.split('@');
    part1 = splitted[0];
    avg = part1.length / 2;
    part1 = part1.substring(0, part1.length - avg);
    part2 = splitted[1];
    return part1 + '***@' + part2;
}

function protectFiled(field) {
    let avg;
    avg = field.length / 2;
    field = field.substring(0, field.length - avg);
    if (field.length > 3) field = field.substring(0, 2);
    return field + '***';
}
