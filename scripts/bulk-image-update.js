/* eslint-disable no-console */
const fs = require('fs');
const StreamZip = require('node-stream-zip');
const db = require('../models');
const path = require('path');
const awsS3 = require('../utilities/aws-s3');

const BulkStudentImageUpdate = async function () {
    try {
        // TODO: change BranchId.
        const BranchId = 1;

        // TODO: Change to true if want to use Student EnrollmentNo else RollNo will be used.
        const IsEnrollment = false;

        // TODO: add file name and path.
        //* File must be in .zip format and should contain only .jpg file with name in format "{RollNo}.jpg".
        var filePath = path.join(__dirname, './StudentImages.zip');

        console.log('=====================================================');
        console.log(filePath);
        console.log('=====================================================');

        if (!fs.existsSync(filePath)) {
            console.log('=====================================================');
            console.log('Zip file does not exist at given path');
            console.log('=====================================================');
            return process.exit();
        }

        const zip = new StreamZip({
            file: filePath,
            storeEntries: true,
        });

        zip.on('ready', async () => {
            console.log('Total files in zip:', zip.entriesCount);

            let StudentRollNos = [];
            let StudentEnrollmentNos = [];
            for (const entry of Object.values(zip.entries())) {
                if (IsEnrollment) {
                    let enrollmentNo = entry.name.split('_Photo_1.')[0];
                    if (enrollmentNo) StudentEnrollmentNos.push({ value: enrollmentNo, image: entry.name });
                } else {
                    let rollNo = entry.name.split('_P.')[0];
                    if (rollNo) StudentRollNos.push({ value: rollNo, image: entry.name });
                }
            }

            let studentFilter = {};
            if (IsEnrollment) {
                studentFilter = { EnrolmentNo: { $in: StudentEnrollmentNos.map((i) => i.value) } };
            } else {
                studentFilter = { RollNo: { $in: StudentRollNos.map((i) => i.value) } };
            }
            let dbStudents = await db.Student.findAll({
                where: {
                    ...studentFilter,
                    BranchId: BranchId,
                    IsDeleted: false,
                },
                include: [
                    {
                        model: db.UserProfile,
                        where: {
                            UserProfileImage: null,
                        },
                    },
                ],
            });

            console.log('=====================================================');
            console.log(`Total Students found: ${dbStudents.length}`);
            console.log('=====================================================');

            for (let s of dbStudents) {
                let studentImage = null;
                var obj = null;

                if (IsEnrollment) {
                    obj = StudentEnrollmentNos.find((i) => i.value == s.EnrolmentNo);
                } else {
                    obj = StudentRollNos.find((i) => i.value == s.RollNo);
                }

                if (obj) {
                    studentImage = zip.entryDataSync(`${obj.image}`);
                }

                console.log(`Student ${IsEnrollment ? 'Enrollment No' : 'Class Roll No'} `, obj.value);

                if (studentImage) {
                    let imageUrl = await awsS3.uploadFile(`${Date.now()}-${studentImage.image}`, studentImage);

                    let profile = s.UserProfile;

                    profile.set({
                        UserProfileImage: imageUrl,
                    });
                    await profile.save();
                }
            }

            console.log('=====================================================');
            console.log(`Student Images are updated.`);
            console.log('=====================================================');

            zip.close();
            return process.exit();
        });
    } catch (error) {
        console.log('=====================================================');
        console.log(`Error: ${error.message}`);
        console.log('=====================================================');
        return process.exit();
    }
};

BulkStudentImageUpdate();
