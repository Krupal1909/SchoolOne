/* eslint-disable no-unused-vars */
var CronJob = require('cron').CronJob;
const feesCronController = require('./fees-report-cron');

var feeReportCron = new CronJob('0 0 21,22,23 * * *', feesCronController.FeesReprotCronFunction(), null, true, 'Asia/Kolkata');
