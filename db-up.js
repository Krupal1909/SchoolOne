/* eslint-disable no-console */
require('dotenv').config();
const db = require('./models');
const fs = require('fs');
const path = require('path');
const sequelizeConnection = db.sequelize;
// make Promise version of fs.readFile()
fs.readFileAsync = function (filename, enc) {
    return new Promise(function (resolve, reject) {
        fs.readFile(filename, enc, function (err, data) {
            if (err) reject(err);
            else resolve(data);
        });
    });
};
// make Promise version of fs.readdir()
fs.readdirAsync = function (dirname) {
    return new Promise(function (resolve, reject) {
        fs.readdir(dirname, function (err, filenames) {
            if (err) reject(err);
            else resolve(filenames);
        });
    });
};
// utility function, return Promise
function getFile(filename) {
    return fs.readFileAsync(path.join(__dirname, 'db_up_scripts/', filename), 'utf8');
}
function isDataFile(filename) {
    return filename.split('.')[1] == 'sql';
}
async function DBup() {
    let scriptFromDbArr = [];
    await sleep(3000);
    let scriptFromDb = await db.DbUpScripts.findAll();
    scriptFromDb.forEach((data) => {
        scriptFromDbArr.push(data.ScriptName);
    });
    let scriptNamesToSaveInDB = [];
    fs.readdirAsync(path.join(__dirname, 'db_up_scripts/'))
        .then(function (filenames) {
            filenames = filenames.filter(isDataFile);
            scriptNamesToSaveInDB = filenames;
            return Promise.all(filenames.map(getFile));
        })
        .then(async function (files) {
            for (var i = 0; i < files.length; i++) {
                if (!scriptFromDbArr.includes(scriptNamesToSaveInDB[i])) {
                    console.log('Running Script ' + scriptNamesToSaveInDB[i]);
                    await sequelizeConnection.query(files[i]).then(async function (result, err) {
                        if (err) {
                            console.log(err);
                            console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
                            console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
                            console.log('ERROR WHEN RUNNING ' + scriptNamesToSaveInDB[i] + '!');
                            console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
                            console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!');
                            return false;
                        } else {
                            await db.DbUpScripts.create({ ScriptName: scriptNamesToSaveInDB[i] });
                            console.log('**********************************');
                            console.log('**********************************');
                            console.log(scriptNamesToSaveInDB[i] + ' RUN SUCCESSFULLY!');
                            console.log('**********************************');
                            console.log('**********************************');
                        }
                    });
                }
            }
            const SequelizeAuto = require('sequelize-auto');
            const auto = new SequelizeAuto(process.env.DB_NAME, process.env.DB_USERNAME, process.env.DB_PASSWORD, {
                host: process.env.DB_HOST,
                port: process.env.DB_PORT,
                dialect: process.env.DB_DIALECT,
                directory: 'models',
                additional: {
                    timestamps: false,
                },
            });
            auto.run().then((data) => {
                console.log(data.tables); // table list
                console.log(data.foreignKeys); // foreign key list
                console.log(data.text); // text of generated files
                fs.unlink('./models/init-models.js', (err) => {
                    if (err) {
                        console.error(err);
                        return;
                    }
                    console.log('Removed init-models.js');
                    process.exit();
                });
            });
            console.log('**********************************');
            console.log('**********************************');
            console.log('DB-UP SCRIPTS RUN SUCCESSFULLY!');
            console.log('**********************************');
            console.log('**********************************');
        });
}
function sleep(ms) {
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}

DBup();
