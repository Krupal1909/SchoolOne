const AWS = require('aws-sdk');
const config = require('../config.json');
var common = require('../utilities/common-function.js');

const s3 = new AWS.S3({
    accessKeyId: config.aws_access_key_id,
    secretAccessKey: config.aws_secret_access_key,
});

async function uploadFile(fileName, fileContent , option = {}) {
    try {
        // Setting up S3 upload parameters
        const params = {
            Bucket: config.aws_s3_bucket_name,
            Key: fileName,
            Body: fileContent,
            ...option
        };

        // Uploading files to the bucket
        let response = await s3.upload(params).promise();

        return response ? response.Location : null;
    } catch (error) {
        common.throwException(error);
    }
}

async function bulkDeleteFile(fileKeys) {
    try {
        for (let i = 0; i < fileKeys.length; i++) {
            if (!fileKeys[i]) {
                continue;
            }

            const params = {
                Bucket: config.aws_s3_bucket_name,
                Key: fileKeys[i], // required
            };

            await s3.deleteObject(params).promise();
        }
        return true;
    } catch (error) {
        common.throwException(error);
    }
}

module.exports = { uploadFile, bulkDeleteFile };
