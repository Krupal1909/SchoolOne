/* eslint-disable no-console */
var fs = require('fs');

module.exports = function (app) {
    try {
        fs.readdirSync(__dirname).forEach(function (file) {
            if (file == 'index.js') return;
            var name = file.substr(0, file.indexOf('.'));
            // console.log(name)
            require('./' + name)(app);
        });
    } catch (err) {
        console.error('===================================================');
        console.error('Route Import Error:', err?.message);
        console.error('===================================================');

        throw err;
    }
};
