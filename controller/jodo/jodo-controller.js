const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const db = require('../../models');
const moment = require('moment');
const crypto = require('crypto');
const enums = require('../../enum');

// Shared Private Key between Eduwity and Jodo
const PrivateKey = '43d770242f3c779e3a32989076c12692ae35d623b102f3bfa3c66ab99688aada';

// get Student by Id
exports.GetJodoStudentById = async function (req, res) {
    try {
        let headerSignature = req.headers['x-jodo-signature'];

        if (!req.query.identifier) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: 'error',
                data: 'Identifier value is required.',
            });
        }

        let identifier = Number(req.query.identifier);

        let isValidRequest = await verifyRequest(identifier.toString(), headerSignature, PrivateKey);

        if (!isValidRequest) {
            return res.status(HttpStatusCode.UNAUTHORIZED).json({
                status: 'error',
                data: 'Invalid request signature.',
            });
        }

        // get student
        let dbStudent = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: identifier,
            },
            include: [
                {
                    model: db.Student,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                        {
                            model: db.User,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
                {
                    model: db.AcademicYear,
                    as:'AcademicYear',
                    attributes: [],
                },
            ],
            attributes: [
                [Sequelize.col('StudentAcademicYearMapping.Id'), 'identifier'],
                [Sequelize.col('Student.UserProfile.FirstName'), 'firstName'],
                [Sequelize.col('Student.UserProfile.MiddleName'), 'middleName'],
                [Sequelize.col('Student.UserProfile.LastName'), 'lastName'],
                [Sequelize.col('Student.User.UserName'), 'custom_identifier'],
                [Sequelize.col('Class.Id'), 'grade'],
                [Sequelize.col('Student.IsNewStudent'), 'new_admission'],
                [Sequelize.col('AcademicYear.StartDate'), 'academic_year_start'],
                [Sequelize.col('AcademicYear.EndDate'), 'academic_year_end'],
                [Sequelize.col('Student.UserProfile.BirthDate'), 'birthDate'],
                [Sequelize.col('Student.FatherName'), 'primary_contact_name'],
                [Sequelize.col('Student.ParentMobile'), 'primary_contact_number'],
                [Sequelize.col('Student.ParentEmail'), 'primary_contact_email'],
                [Sequelize.col('Student.BranchId'), 'BranchId'],
            ],
            raw: true,
        });

        if (!dbStudent) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: 'error',
                data: 'Requested resource not found.',
            });
        }

        const dbBranch = await db.Branch.findOne({
            where: {
                Id: dbStudent.BranchId,
            },
            include: [
                {
                    model: db.Institute,
                },
            ],
            raw: true,
            nest: true,
        });

        if (dbBranch.Institute.EnableJodo != true) {
            return res.status(HttpStatusCode.CONFLICT).json({
                status: 'error',
                data: 'Jodo is not enabled for this student.',
            });
        }

        const dbFeesStudentMapping = await db.FeesStudentMapping.findAll({
            where: {
                IsDeleted: false,
                StudentAcademicYearMappingId: identifier,
                Status: enums.FeesPaymentStatus.Pending.value,
                FeesType: enums.FeesType.OnlineMode.value,
            },
            raw: true,
        });

        let studentFullName = '';
        if (dbStudent.firstName) {
            studentFullName += dbStudent.firstName;
        }
        if (dbStudent.middleName) {
            studentFullName += ' ' + dbStudent.middleName;
        }
        if (dbStudent.lastName) {
            studentFullName += ' ' + dbStudent.lastName;
        }

        const convertObj = {
            fullname: studentFullName,
            // custom_identifier: dbStudent.custom_identifier,
            identifier: String(dbStudent.identifier),
            collector_code: dbBranch.Institute.CollectorCode,
            grade: dbStudent.grade,
            new_admission: dbStudent.new_admission,
            academic_year_start: moment(new Date(dbStudent.academic_year_start)).format('YYYY'),
            academic_year_end: moment(new Date(dbStudent.academic_year_end)).format('YYYY'),
            date_of_birth: dbStudent.birthDate,
            primary_contact_name: dbStudent.primary_contact_name,
            primary_contact_number: dbStudent.primary_contact_number,
            primary_contact_email: dbStudent.primary_contact_email,
        };
        const feesComponents = dbFeesStudentMapping.map((i) => {
            return {
                component_type: i.Id,
                fee_amount: Number(i.TotalAmount) - Number(i.AmountPaid),
            };
        });
        return res.json({
            status: 'success',
            data: {
                student: convertObj,
                fee_components: feesComponents,
            },
        });
    } catch (error) {
        return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
            status: 'error',
            data: 'Something went wrong please try again.',
        });
    }
};

/**
 *
 * @param {*} data - req.query.identifier : Currently this is being used.
 * @param {*} data - "identifier | jodo_student_id" : if jodo_student_id is null than use null
 * @param {*} expectedSignature - req.headers['x-eduwity-signature']
 * @param {*} PrivateKey - Shared Key between Eduwity and Jodo
 */
function verifyRequest(data, expectedSignature, PrivateKey) {
    return new Promise((resolve, reject) => {
        try {
            // Generate digest using data
            const generatedDigest = generateHmacDigest(data, PrivateKey);

            if (expectedSignature === generatedDigest) {
                return resolve(true);
            }
            return resolve(false);
        } catch (error) {
            return reject(error);
        }
    });
}

/**
 * Function to generate HMAC Digest
 * @param {*} data - string to generate digest from.
 * @param {*} PrivateKey - Key for encryption
 */
function generateHmacDigest(data, PrivateKey) {
    const hmac = crypto.createHmac('sha256', PrivateKey);
    hmac.update(data);
    return hmac.digest('hex').toString();
}

// Generate Random Key
// eslint-disable-next-line no-unused-vars
function generatePrivateKey() {
    // Generate a random 32-byte private key
    const privateKey = crypto.randomBytes(32);

    // Convert the private key to a hexadecimal string
    const privateKeyHex = privateKey.toString('hex');

    return privateKeyHex;
}
