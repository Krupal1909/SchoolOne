var HttpStatusCode = require('http-status-codes');
var common = require('../../utilities/common-function.js');
const awsS3 = require('../../utilities/aws-s3');
const sharp = require("sharp");

// exports.FileBulkUpload = async function (req, res) {
//     try {
//         let responseData = [];
//         for (var i = 0; i < req.body.length; i++) {
//             let extension = req.body[i].filename.split('.').pop();
//             let fileName =
//                 req.body[i].filename.split('.')[0] +
//                 '_' +
//                 Math.random().toString(36).slice(-8) +
//                 '-' +
//                 new Date().getTime().toString() +
//                 '.' +
//                 extension;
//             let fileUrl = await awsS3.uploadFile(req.body[i].module + '/' + fileName, new Buffer(req.body[i].content, 'base64'));
//             let objToSend = {};
//             objToSend.index = i;
//             objToSend.encoding = req.body[i].encoding;
//             objToSend.originalFileName = req.body[i].filename;
//             objToSend.fileName = fileName;
//             objToSend.fileUrl = fileUrl;
//             objToSend.fileurl = fileUrl;
//             objToSend.fileKey = req.body[i].module + '/' + fileName;
//             objToSend.extension = extension;
//             responseData.push(objToSend);
//         }
//         res.json({
//             data: responseData,
//             status: HttpStatusCode.OK,
//         });
//     } catch (error) {
//         common.throwException(error, res);
//     }
// };


exports.FileBulkUpload = async function (req, res) {
    try {
        let responseData = [];
        for (var i = 0; i < req.body.length; i++) {
            let extension = req.body[i].filename.split('.').pop();
            let fileName =
                req.body[i].filename.split('.')[0] +
                '_' +
                Math.random().toString(36).slice(-8) +
                '-' +
                new Date().getTime().toString() +
                '.' +
                extension;

                let fileData = req.body[i];
                let buffer = Buffer.from(fileData.content, "base64"); // Convert base64 to buffer

            // If IsOptimize flag is set, apply optimization
            if (fileData.IsOptimize == 1) {

                // Compress image only if it's larger than 3MB
                if (buffer.length > 3 * 1024 * 1024) {
                    buffer = await sharp(buffer)
                    .resize({
                        width: Math.min(1800, Math.floor(buffer.length / 1024)),
                        withoutEnlargement: true 
                    })
                    .jpeg({ quality: 65,  mozjpeg: true  }) // Reduce quality to 65%
                    .toBuffer();
                }
            }

            // Upload file to S3 (optimized or original buffer)
            let fileUrl = await awsS3.uploadFile(fileData.module + '/' + fileName, buffer);

            let objToSend = {};
            objToSend.index = i;
            objToSend.encoding = req.body[i].encoding;
            objToSend.originalFileName = req.body[i].filename;
            objToSend.fileName = fileName;
            objToSend.fileUrl = fileUrl;
            objToSend.fileurl = fileUrl;
            objToSend.fileKey = req.body[i].module + '/' + fileName;
            objToSend.extension = extension;
            responseData.push(objToSend);
        }
        res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.FileBulkDelete = async function (req, res) {
    try {
        awsS3.bulkDeleteFile([req.body.fileKey]);
        res.json({
            data: [],
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
