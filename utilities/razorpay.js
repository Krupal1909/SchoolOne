/* eslint-disable no-console */
const config = require('../config.json');
const Razorpay = require('razorpay');

var instance;
try {
    instance = new Razorpay({ key_id: config.RAZORPAY_API_KEY, key_secret: config.RAZORPAY_API_KEY_SECRET });
} catch (err) {
    return console.log('Error initiating RazorPay.', err.message);
}

module.exports = {
    instance,
};
