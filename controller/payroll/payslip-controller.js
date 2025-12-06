var HttpStatusCode = require('http-status-codes');
var moment = require('moment');
const db = require('../../models');
const validator = require('../../utilities/validate-data');
const Sequelize = require('sequelize');
var constants = require('../../constant');
const fs = require('fs');
const config = require('../../config.json');
const handlebars = require('handlebars');
const enums = require('../../enum');
var common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const puppeteer = require('puppeteer');
const awsS3 = require('../../utilities/aws-s3');

const payslipModel = {
    UserId: 'required',
    Title: 'required',
    AdditionDeductionJSON: 'required',
    StartDate: 'required',
    EndDate: 'required',
    TotalAddition: 'required',
    TotalDeduction: 'required',
    NetPay: 'required',
};

//Generate Payslip
exports.GeneratePayslip = async function (req, res) {
    try {
        let { isValidate, validationError } = await validator(req.body, payslipModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        // TO DO
        // Check duplicate name
        // isDuplicate = await common.checkDuplicateName(req, constants.TABLE_Payslip, ['Title', 'UserId', 'MonthYear'], {}, false)
        // if (isDuplicate)
        //     return res.json({
        //         status: 201,
        //         data: constants.ERR_ENTITY_DUPLICATION
        //     })
        let objToManage = new Object({
            UserRoleId: req.body.UserRoleId,
            UserId: req.body.UserId,
            Title: req.body.Title,
            AdditionDeductionJSON: JSON.stringify(req.body.AdditionDeductionJSON),
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            TotalAddition: req.body.TotalAddition,
            TotalDeduction: req.body.TotalDeduction,
            NetPay: req.body.NetPay,
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: moment().format(),
            UpdatedBy: req.token.UserId,
            UpdatedOn: moment().format(),
        });
        let dbPayslip = await db.Payslip.create(objToManage);
        req.body.Id = dbPayslip.Id;

        generatePayslipPdf(req, res);
        auditLog.addAuditLogs(
            AuditModules.Payslip,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Title
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: constants.SUCCESS_GENERATE_PAYSLIP,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function generatePayslipPdf(req, res) {
    let page, browser;
    try {
        let totalAdditionData = req.body.AdditionDeductionJSON.filter((obj) => obj.IsAddition == true);
        let totalDeductionData = req.body.AdditionDeductionJSON.filter((obj) => obj.IsAddition == false);

        let dbUserData = await db.User.findOne({
            where: {
                $and: [{ Id: req.body.UserId }, { IsDeleted: false }],
            },
            attributes: ['FirstName', 'LastName', 'UserProfileId'],
        });

        let dbUserJoiningDate = await db.UserProfile.findOne({
            where: {
                $and: [{ Id: dbUserData.UserProfileId }, { IsDeleted: false }],
            },
            attributes: ['JoiningDate'],
        });

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            attributes: ['Name', 'Address'],
        });

        var html = await common.readFileAsync(__dirname + '/payslip-template.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));
        let dataToReplace = {};

        dataToReplace.InstituteName = dbInstitute.Name;
        dataToReplace.InstituteAddress = dbInstitute.Address;
        dataToReplace.StartDate = moment(req.body.StartDate).format('DD/MM/YYYY');
        dataToReplace.EndDate = moment(req.body.EndDate).format('DD/MM/YYYY');
        dataToReplace.TotalAddition = req.body.TotalAddition;
        dataToReplace.TotalDeduction = req.body.TotalDeduction;
        dataToReplace.NetPay = req.body.NetPay;
        dataToReplace.EmployeeName = dbUserData.FirstName + ' ' + dbUserData.LastName;
        dataToReplace.Designation = common.getRoleNameByValue(req.body.UserRoleId);
        dataToReplace.JoiningDate = moment(dbUserJoiningDate.JoiningDate).format('DD/MM/YYYY');
        dataToReplace.PayDate = moment().format('DD/MM/YYYY');
        dataToReplace.TotalAdditionData = '';
        dataToReplace.TotalDeductionData = '';
        totalAdditionData.forEach((e) => {
            dataToReplace.TotalAdditionData +=
                `<tr>
            <td width="43%">` +
                e.Name +
                `</td>
            <td class="amount-field" width="28%">₹` +
                e.Amount +
                `</td>
        </tr>`;
        });
        totalDeductionData.forEach((e) => {
            dataToReplace.TotalDeductionData +=
                `<tr>
            <td width="43%">` +
                e.Name +
                `</td>
            <td class="amount-field" width="28%">₹` +
                e.Amount +
                `</td>
        </tr>`;
        });
        dataToReplace.ClientLogo = config.clientLogo;
        dataToReplace.ProductLogo = config.productLogo;
        var htmlToSend = template(dataToReplace);
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            executablePath: '/snap/bin/chromium',
        });
        page = await browser.newPage();
        await page.setContent(htmlToSend, { waitUntil: 'load' });

        // Generate PDF buffer
        const buffer = await page.pdf({
            format: 'A4',
            printBackground: true,
        });

        await page.close();
        await browser.close();

        // let path = config.docRootDir + '/payroll';
        // if (!fs.existsSync(path)) {
        //     shell.mkdir('-p', path);
        // }
        // title- filename
        let fileName = req.body.Title + '_' + (new Date().getTime() - 30000).toString() + '.pdf';
        // fs.writeFileSync(path + '/' + fileName, buffer);
        // let url = config.virtualDirBaseUrl + 'payroll' + '/' + fileName;
        let fileUrl = await awsS3.uploadFile('payroll' + '/' + fileName, buffer);

        let payslipDocJSON = {
            FileName: fileName,
            Url: fileUrl,
            FileType: 'pdf',
        };
        await db.Payslip.update(
            {
                PayslipDocJSON: JSON.stringify(payslipDocJSON),
                IsGenerated: true,
            },
            {
                where: {
                    Id: req.body.Id,
                },
            }
        );
        return true;
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
}

//Get All Payslip
exports.GetAllPayslip = async function (req, res) {
    try {
        let { filters, sort, page, pageSize } = common.getKendoObject(req);
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            var customCond = { UserId: req.token.UserId };
        }
        let responseData = await db.Payslip.findAndCountAll({
            where: {
                $and: [{ BranchId: parseInt(req.token.BranchId) }, customCond, filters],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('UserIdData.FirstName'), 'UserFirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'UserLastName'],
                ],
            },
            order: [sort],
            offset: page,
            limit: pageSize,
        });
        responseData.rows.forEach((data) => {
            data.dataValues.AdditionDeductionJSON = JSON.parse(data.dataValues.AdditionDeductionJSON);
        });
        auditLog.addAuditLogs(
            AuditModules.Payslip,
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
