/* eslint-disable no-console */
var HttpStatusCode = require('http-status-codes');
var common = require('../../utilities/common-function.js');
const validator = require('../../utilities/validate-data');
const AdmZip = require('adm-zip');
const enums = require('../../enum');
const db = require('../../models/index.js');
const awsS3 = require('../../utilities/aws-s3');
const auditLog = require('../audit-logs/audit-log-controller.js');
const AuditModules = require('../../constants/AuditModules.js');
const sharp = require("sharp");

const discountModel = {
    FileNameFormat: 'required',
    // ZipFile: 'required',
};
// with multer
exports.StudentProfileUpdate = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, discountModel);
        if (!isValidate) {
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // // multer attaches the file to req.file
        if (!req.file || !req.file.buffer) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                data: 'ZIP file is missing.',
            });
        }
        const zip = new AdmZip(req.file.buffer);

        BulkStudentImageUpdate(req, zip);
        return res.json({
            data: 'Profile Images will be updated soon.',
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};


// old code
// exports.StudentProfileUpdate = async function (req, res) {
//     try {
//         // validate request data
//         let { isValidate, validationError } = await validator(req.body, discountModel);
//         if (!isValidate) {
//             return res.json({
//                 status: HttpStatusCode.UNPROCESSABLE_ENTITY,
//                 data: validationError,
//             });
//         }

//         const zipBuffer = new Buffer.from(req.body.ZipFile.content, 'base64');

//         var zip = new AdmZip(zipBuffer);

//         BulkStudentImageUpdate(req, zip);
//         return res.json({
//             data: 'Profile Images will be updated soon.',
//             status: HttpStatusCode.OK,
//         });
//     } catch (error) {
//         common.throwException(error, res);
//     }
// };

// const BulkStudentImageUpdate = async function (req, zip) {
//     try {
//         const entries = zip.getEntries();

//         console.log('=====================================================');
//         console.log('Total files in zip:', entries.length);
//         console.log('=====================================================');

//         const BranchId = Number(req.token.BranchId);
//         const fileFormat = req.body.FileNameFormat;

//         let StudentRollNos = [];
//         let StudentEnrollmentNos = [];
//         let StudentMobileFirstNames = [];
//         for (const entry of entries) {
//             let filename = entry.name.split('.')[0]; // Extract filename without extension

//             filename = filename.replace(req.body.Prefix, '').replace(req.body.Suffix, '');

//             if (fileFormat == enums.FileNameFormat.EnrolmentNo) {
//                 StudentEnrollmentNos.push({ value: filename, image: entry.name, entry: entry });
//             } else if (fileFormat == enums.FileNameFormat.RollNo) {
//                 StudentRollNos.push({ value: filename, image: entry.name, entry: entry });
//             } else if (fileFormat == enums.FileNameFormat.MobileFirstName) {
//                 // Extract Mobile Number and First Name
//                 const match = filename.match(/^(\+\d+)_([a-zA-Z]+)$/);
//                 if (match) {
//                     let mobileNo = match[1]; // Extract Mobile Number
//                     let firstName = match[2]; // Extract First Name
//                     StudentMobileFirstNames.push({ mobileNo, firstName, image: entry.name, entry: entry });
//                 }
//             }
//         }

//         let studentFilter = {};
//         if (fileFormat == enums.FileNameFormat.EnrolmentNo) {
//             studentFilter = { EnrolmentNo: { $in: StudentEnrollmentNos.map((i) => i.value) } };
//         } else if (fileFormat == enums.FileNameFormat.RollNo) {
//             studentFilter = { RollNo: { $in: StudentRollNos.map((i) => i.value) } };
//         }

//         let dbStudents = await db.Student.findAll({
//             where: {
//                 BranchId: BranchId,
//                 IsDeleted: false,
//                 ...(fileFormat !== enums.FileNameFormat.MobileFirstName ? studentFilter : {}), // Apply filter only if not MobileFirstName
//             },
//             include: [
//                 {
//                     model: db.UserProfile,
//                     required: true, // Ensure students have a profile
//                     where: fileFormat === enums.FileNameFormat.MobileFirstName
//                         ? { ContactNumber: { $in: StudentMobileFirstNames.map((i) => i.mobileNo) } }
//                         : { UserProfileImage: null },
//                 },
//             ],
//         });

//         // Filter again to match FirstName in Student
//         if (fileFormat === enums.FileNameFormat.MobileFirstName) {
//             dbStudents = dbStudents.filter((s) =>
//                 StudentMobileFirstNames.some(
//                     (i) => i.mobileNo === s.UserProfile.ContactNumber && i.firstName.toLowerCase() === s.FirstName.toLowerCase()
//                 )
//             );
//         }

//         console.log('=====================================================');
//         console.log(`Total Students found: ${dbStudents.length}`);
//         console.log('=====================================================');

//         let PromiseArray = [];
//         for (let s of dbStudents) {
//             let studentImage = null;
//             let obj = null;

//             if (fileFormat == enums.FileNameFormat.EnrolmentNo) {
//                 obj = StudentEnrollmentNos.find((i) => i.value == s.EnrolmentNo);
//             } else if (fileFormat == enums.FileNameFormat.RollNo) {
//                 obj = StudentRollNos.find((i) => i.value == s.RollNo);
//             } else if (fileFormat == enums.FileNameFormat.MobileFirstName) {
//                 obj = StudentMobileFirstNames.find((i) => i.mobileNo === s.UserProfile.ContactNumber && i.firstName.toLowerCase() === s.FirstName.toLowerCase());
//             }

//             if (obj) {
//                 studentImage = zip.readFile(obj.entry);
//             }

//             console.log(`Student ${fileFormat}:`, obj ? obj.mobileNo + ' - ' + obj.firstName : 'Not Found');

//             if (studentImage) {
//                 let imageUrl = await awsS3.uploadFile(`${Date.now()}-${obj.image}`, studentImage);

//                 let profile = s.UserProfile;

//                 profile.set({
//                     UserProfileImage: imageUrl,
//                 });
//                 await profile.save();
//             }
//         }

//         await Promise.all(PromiseArray);

//         console.log('=====================================================');
//         console.log(`Student Images are updated.`);
//         console.log('=====================================================');
//         auditLog.addAuditLogs(
//             AuditModules.StudentBulkProfileUpdate,
//             enums.AuditAction.Updated.key,
//             req.token.UserId,
//             req.token.BranchId,
//             req.token.FirstName + ' ' + req.token.LastName,
//             null,
//             null,
//             false
//         );
//         return true;
//     } catch (error) {
//         console.log('=====================================================');
//         console.log(`Error: ${error.message}`);
//         console.log('=====================================================');
//         return false;
//     }
// };

const BulkStudentImageUpdate = async function (req, zip) {
    try {
        const entries = zip.getEntries();

        console.log('=====================================================');
        console.log('Total files in zip:', entries.length);
        console.log('=====================================================');

        const BranchId = Number(req.token.BranchId);
        const fileFormat = req.body.FileNameFormat;

        let StudentRollNos = [];
        let StudentEnrollmentNos = [];
        let StudentMobileFirstNames = [];
        for (const entry of entries) {
            let filename = entry.name.split('.')[0]; // Extract filename without extension

            filename = filename.replace(req.body.Prefix, '').replace(req.body.Suffix, '');

            if (fileFormat == enums.FileNameFormat.EnrolmentNo) {
                StudentEnrollmentNos.push({ value: filename, image: entry.name, entry: entry });
            } else if (fileFormat == enums.FileNameFormat.RollNo) {
                StudentRollNos.push({ value: filename, image: entry.name, entry: entry });
            } else if (fileFormat == enums.FileNameFormat.MobileFirstName) {
                // Extract Mobile Number and First Name
                const match = filename.match(/^(\+\d+)_([a-zA-Z]+)$/);
                if (match) {
                    let mobileNo = match[1]; // Extract Mobile Number
                    let firstName = match[2]; // Extract First Name
                    StudentMobileFirstNames.push({ mobileNo, firstName, image: entry.name, entry: entry });
                }
            }
        }

        let studentFilter = {};
        if (fileFormat == enums.FileNameFormat.EnrolmentNo) {
            studentFilter = { EnrolmentNo: { $in: StudentEnrollmentNos.map((i) => i.value) } };
        } else if (fileFormat == enums.FileNameFormat.RollNo) {
            studentFilter = { RollNo: { $in: StudentRollNos.map((i) => i.value) } };
        }

        let dbStudents = await db.Student.findAll({
            where: {
                BranchId: BranchId,
                IsDeleted: false,
                ...(fileFormat !== enums.FileNameFormat.MobileFirstName ? studentFilter : {}), // Apply filter only if not MobileFirstName
            },
            include: [
                {
                    model: db.UserProfile,
                    required: true, // Ensure students have a profile
                    where: fileFormat === enums.FileNameFormat.MobileFirstName
                        ? { ContactNumber: { $in: StudentMobileFirstNames.map((i) => i.mobileNo) } }
                        : {},
                },
            ],
        });

        // Filter again to match FirstName in Student
        if (fileFormat === enums.FileNameFormat.MobileFirstName) {
            dbStudents = dbStudents.filter((s) =>
                StudentMobileFirstNames.some(
                    (i) => i.mobileNo === s.UserProfile.ContactNumber && i.firstName.toLowerCase() === s.FirstName.toLowerCase()
                )
            );
        }

        console.log('=====================================================');
        console.log(`Total Students found: ${dbStudents.length}`);
        console.log('=====================================================');

        let PromiseArray = [];
        for (let s of dbStudents) {
            let studentImage = null;
            let obj = null;

            if (fileFormat == enums.FileNameFormat.EnrolmentNo) {
                obj = StudentEnrollmentNos.find((i) => i.value == s.EnrolmentNo);
            } else if (fileFormat == enums.FileNameFormat.RollNo) {
                obj = StudentRollNos.find((i) => i.value == s.RollNo);
            } else if (fileFormat == enums.FileNameFormat.MobileFirstName) {
                obj = StudentMobileFirstNames.find((i) => i.mobileNo === s.UserProfile.ContactNumber && i.firstName.toLowerCase() === s.FirstName.toLowerCase());
            }

            if (obj) {
                studentImage = zip.readFile(obj.entry);
            }

            console.log(`Student ${fileFormat}:`, obj ? obj.mobileNo + ' - ' + obj.firstName : 'Not Found');

            if (studentImage) {
                let optimizedImageBuffer = studentImage;
                let imageSizeMB = studentImage.length / (1024 * 1024); // Convert bytes to MB

                //image size is greater than 3MB
                if (imageSizeMB > 3) {
                    try {
                        optimizedImageBuffer = await sharp(studentImage)
                        .resize({
                            width: Math.min(1800, Math.floor(studentImage.length / 1024)),
                            withoutEnlargement: true 
                        })
                        .jpeg({ quality: 65,  mozjpeg: true  }) // Compress to 65% quality
                        .toBuffer();
                    } catch (err) {
                        console.error(`Error optimizing image ${obj.image}: ${err.message}`);
                        continue; // Skip uploading this image if compression fails
                    }
                }
                let imageUrl = await awsS3.uploadFile(`${Date.now()}-${obj.image}`, optimizedImageBuffer);

                let profile = s.UserProfile;

                profile.set({
                    UserProfileImage: imageUrl,
                });
                await profile.save();
            }
        }

        await Promise.all(PromiseArray);

        console.log('=====================================================');
        console.log(`Student Images are updated.`);
        console.log('=====================================================');
        auditLog.addAuditLogs(
            AuditModules.StudentBulkProfileUpdate,
            enums.AuditAction.Updated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return true;
    } catch (error) {
        console.log('=====================================================');
        console.log(`Error: ${error.message}`);
        console.log('=====================================================');
        return false;
    }
};


// Old Code for RollNo and EnrolmentNo

// const BulkStudentImageUpdate = async function (req, zip) {
//     try {
//         const entries = zip.getEntries();

//         console.log('=====================================================');
//         console.log('Total files in zip:', entries.length);
//         console.log('=====================================================');

//         const BranchId = Number(req.token.BranchId);

//         const IsEnrollment = req.body.FileNameFormat == enums.FileNameFormat.EnrolmentNo ? true : false;

//         let StudentRollNos = [];
//         let StudentEnrollmentNos = [];
//         for (const entry of entries) {
//             var filename = entry.name.split('.')[0];

//             filename = filename.replace(req.body.Prefix, '');
//             filename = filename.replace(req.body.Suffix, '');

//             if (filename) {
//                 if (IsEnrollment) {
//                     StudentEnrollmentNos.push({ value: filename, image: entry.name, entry: entry });
//                 } else {
//                     StudentRollNos.push({ value: filename, image: entry.name, entry: entry });
//                 }
//             }
//         }

//         let studentFilter = {};
//         if (IsEnrollment) {
//             studentFilter = { EnrolmentNo: { $in: StudentEnrollmentNos.map((i) => i.value) } };
//         } else {
//             studentFilter = { RollNo: { $in: StudentRollNos.map((i) => i.value) } };
//         }
//         let dbStudents = await db.Student.findAll({
//             where: {
//                 ...studentFilter,
//                 BranchId: BranchId,
//                 IsDeleted: false,
//             },
//             include: [
//                 {
//                     model: db.UserProfile,
//                     where: {
//                         UserProfileImage: null,
//                     },
//                 },
//             ],
//         });

//         console.log('=====================================================');
//         console.log(`Total Students found: ${dbStudents.length}`);
//         console.log('=====================================================');

//         var PromiseArray = [];
//         for (let s of dbStudents) {
//             let studentImage = null;
//             var obj = null;

//             if (IsEnrollment) {
//                 obj = StudentEnrollmentNos.find((i) => i.value == s.EnrolmentNo);
//             } else {
//                 obj = StudentRollNos.find((i) => i.value == s.RollNo);
//             }

//             if (obj) {
//                 studentImage = zip.readFile(obj.entry);
//             }

//             console.log(`Student ${IsEnrollment ? 'Enrollment No' : 'Class Roll No'}:`, obj.value);

//             if (studentImage) {
//                 let imageUrl = await awsS3.uploadFile(`${Date.now()}-${studentImage.image}`, studentImage);

//                 let profile = s.UserProfile;

//                 profile.set({
//                     UserProfileImage: imageUrl,
//                 });
//                 await profile.save();
//             }
//         }

//         await Promise.all(PromiseArray);

//         console.log('=====================================================');
//         console.log(`Student Images are updated.`);
//         console.log('=====================================================');
//         auditLog.addAuditLogs(
//             AuditModules.StudentBulkProfileUpdate,
//             enums.AuditAction.Updated.key,
//             req.token.UserId,
//             req.token,
//             BranchId,
//             req.token.FirstName + ' ' + req.token.LastName,
//             null,
//             null,
//             false
//         );
//         return true;
//     } catch (error) {
//         console.log('=====================================================');
//         console.log(`Error: ${error.message}`);
//         console.log('=====================================================');
//         return false;
//     }
// };