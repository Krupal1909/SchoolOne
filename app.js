/* eslint-disable no-console */
require('dotenv').config();
var express = require('express');
// require('./utilities/crons');
var app = express();
var http = require('http');
var bodyParser = require('body-parser');
var mongoose = require('mongoose');
var cors = require('cors');
const errorStackParser = require('error-stack-parser');
const logger = require('./utilities/logger');
const config = require('./config.json');
const admin = require('firebase-admin');
const serviceAccount = require('./eduwity-dev-app-firebase.json');
const fs = require('fs');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

app.use(cors({ credentials: true, origin: true }));
app.use(express.urlencoded({ limit: '1000mb', extended: true, parameterLimit: 500000 }));
app.use(bodyParser.json({ limit: '1000mb' }));
app.use(bodyParser.urlencoded({ limit: '1000mb', extended: true, parameterLimit: 500000 }));

//* Static Files route
app.use('/translations', express.static('translations'));

// Define headers
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Expose-Headers', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
        res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH');
        res.header('Access-Control-Expose-Headers', '*');
        return res.status(200).json({});
    }
    res.setHeader('Version-Number', config.versionNumber);
    console.log('>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> Path: ' + req.originalUrl);
    logger.info(`${req.method} - ${req.originalUrl} - ${req.ip}`);
    next();
});

// creating translation folders if not exist.
let folders = ['translations', 'translations/mobile', 'translations/web'];
folders.forEach((f) => {
    if (!fs.existsSync(f)) {
        fs.mkdirSync(f);
    }
});

// activate scheduler
require('./scheduler');

// Define routes
require('./routes')(app);

// Mongo DB connect
mongoose
    .connect(process.env.MONGO_DB_URL, { dbName: process.env.MONGO_DB_NAME })
    .then(() => console.log('MongoDB connected successfully!'))
    .catch((error) => console.log(error.message, 'Mongo connection failed', error));

process.on('uncaughtException', function (error) {
    logger.error(`ERR - ${error.status || 500} - "${error.message}" at ${errorStackParser.parse(error)[0].toString()}`);
});

process.on('unhandledRejection', function (error) {
    logger.error(`ERR - ${error.status || 500} - "${error.message}" at ${errorStackParser.parse(error)[0].toString()}`);
});

// Create server
var server = http.createServer(app);
server.listen(process.env.PORT, () => {
    // console.log(`CURRENT ENVIRONMENT : ${env}`);
    console.log(`LISTENING ON : http://localhost:${process.env.PORT}`);
    logger.info(`Server started and running on http://localhost:${process.env.PORT}`);
});

try {
    // Socket Layer over Http Server
    global.io = require('socket.io')(server, {
        cors: {
            origin: '*',
        },
        pingInterval: 10000,
        pingTimeout: 5000,
    });
} catch (e) {
    console.log(e);
}

const webSocket = require('./utilities/web-sockets');
global.io.on('connection', webSocket);

module.exports = {
    app: app,
};
