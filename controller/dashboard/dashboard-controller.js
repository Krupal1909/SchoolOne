var HttpStatusCode = require('http-status-codes');
var _ = require('lodash');
var Sequelize = require('sequelize');
const db = require('../../models');
var constants = require('../../constant');
var enums = require('../../enum');
var common = require('../../utilities/common-function.js');
// const { Op } = require('sequelize');
const { Op } = require('sequelize');

// Get Dashboard Data
exports.GetDashboard = async function (req, res) {
    try {
        // const tokenData = await common.getTokenData(req);         
        var entityId = 0;
        var StudentUserId = null;
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) entityId = req.token.FacultyId;
        else if (req.token.UserRoleId == enums.UserRole.Student.value) {
            entityId = req.token.StudentId;
            StudentUserId = req.token?.StudentUserId ? req.token?.StudentUserId: null
        }
            
        var responseData = await db.sequelize.query('Exec SP_GetDashboardByUser :UserRoleId, :UserId, :EntityId, :BranchId, :AcademicYearId, :UserProfileId, :StudentUserId', {
            replacements: {
                UserRoleId: req.token.UserRoleId,
                UserId: req.token.UserId,
                EntityId: entityId,
                BranchId: Number(req.token.BranchId),
                UserProfileId : req.token.UserProfileId,
                AcademicYearId: Number(req.token.AcademicYearId == null ? 0 : req.token.AcademicYearId),
                StudentUserId: StudentUserId
            },
            type: Sequelize.QueryTypes.SELECT,
        });

        responseData = _.mapValues(_.groupBy(responseData, 'TableModule'), (clist) => clist.map((car) => _.omit(car, 'TableModule')));

        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            responseData.NoticeBoard = await GetNoticeForDashboard(req);
        }

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

const GetNoticeForDashboard = async (req) => {
    var whereCondition = {};

    let sectionIds = [];

    // Where Conditions For Student
    let classFilter = {};
    if (req.token.UserRoleId == enums.UserRole.Student.value) {
        req.token.SectionIds = await common.getStudentSectionIds(req.token.StudentAcademicYearMappingId);
        req.token.ClassId = await common.getStudentClassId(req.token.StudentId, req.token.AcademicYearId);
    }

    if (req.token.ClassId) {
        classFilter = { ClassId: req.token.ClassId };
    }

    if (req.token.SectionIds && req.token.SectionIds.length > 0) {
        sectionIds = req.token.SectionIds;
    }
    const currentDate = new Date();
    const last15Date = new Date();
    last15Date.setDate(currentDate.getDate() - 15);

    if (req.token.UserRoleId == enums.UserRole.Student.value) {
        whereCondition = {
            [Op.and]: [
                { StartDate: { [Op.lte]: currentDate } },
                { EndDate: { [Op.gte]: currentDate } },
            ],
        };
    }

    var dbNoticeBoard = await db.NoticeBoard.findAll({
        where: {
            IsDeleted: false,
            // AcademicYearId: Number(req.token.AcademicYearId),
            [Op.or]: [{ AcademicYearId: Number(req.token.AcademicYearId) }, { AcademicYearId: null }],
            BranchId: Number(req.token.BranchId),
            Status: enums.NoticeBoardStatus.Approved.value,
            $and: [
                {
                    ApprovedOn: { $gte: last15Date },
                },
                {
                    ApprovedOn: { $lte: currentDate },
                },
            ],
            ...whereCondition
        },
        include: [
            {
                model: db.NoticeBoardStudentAcademicYearMapping,
            },
            {
                model: db.NoticeBoardClassMapping,
                as: 'NoticeBoardClassMappings',
                required: Object.keys(classFilter).length > 0 ? true : false,
                where: { ...classFilter },
                include: [
                    {
                        model: db.Class,
                    },
                ],
            },
            {
                model: db.NoticeBoardSectionMapping,
                as: 'NoticeBoardSectionMappings',
                include: [
                    {
                        model: db.Section,
                    },
                ],
            },
        ],
        limit: 25,
        order: [['Id', 'DESC']],
    });

    dbNoticeBoard = JSON.parse(JSON.stringify(dbNoticeBoard));

    dbNoticeBoard.forEach((data) => {
        data.SectionIds = data.NoticeBoardSectionMappings.map((i) => i.SectionId);
        data.ClassIds = data.NoticeBoardClassMappings.map((i) => i.ClassId);
        data.StudentAcademicYearMappingIds = data.NoticeBoardStudentAcademicYearMappings.map((i) => i.StudentAcademicYearMappingId);

        delete data.NoticeBoardClassMappings;
        delete data.NoticeBoardSectionMappings;
        delete data.NoticeBoardStudentAcademicYearMappings;
    });

    dbNoticeBoard = dbNoticeBoard.filter((row) => {
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            if (
                row.StudentAcademicYearMappingIds.length > 0 &&
                !row.StudentAcademicYearMappingIds.includes(req.token.StudentAcademicYearMappingId)
            ) {
                return false;
            }

            if (row.ClassIds.length > 0 && !row.ClassIds.includes(req.token.ClassId)) {
                return false;
            }

            if (row.SectionIds.length > 0) {
                if (sectionIds.length === 0) return false;

                let hasSection = row.SectionIds.find((s) => {
                    let flag = sectionIds.includes(s);
                    if (flag) return s;
                    return null;
                });

                if (!hasSection) return false;
            }
        }
        return row;
    });
    return dbNoticeBoard;
};

// Get dashboard config by user
exports.GetDashboardConfig = async function (req, res) {
    try {
        // Get existing record of specific user
        let responseData = await db.DashboardConfig.findOne({
            where: {
                UserId: req.token.UserId,
            },
        });
        if (!responseData)
            responseData = await db.DashboardConfig.findOne({
                where: {
                    UserId: null,
                    UserRoleId: req.token.UserRoleId,
                },
            });
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Manage Supplier Type
exports.ManageDashboardConfig = async function (req, res) {
    try {
        var resMes = '';
        // let { isValidate, validationError } = await validator(req.body, DashboardConfigModel);
        // if (!isValidate)
        //     return res.json({
        //         status: HttpStatusCode.UNPROCESSABLE_ENTITY,
        //         data: validationError,
        //     });
        let objToManage = new Object({
            UserId: req.token.UserId,
            UserRoleId: req.token.UserRoleId,
            ConfigJson: JSON.stringify(req.body.ConfigJson),
        });
        // let auditAction = '';
        if (req.body.Id) {
            resMes = constants.DASHBOARD_CONFIG_UPDATED;
            await db.DashboardConfig.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });
            // auditAction = 'Update';
        } else {
            resMes = constants.DASHBOARD_CONFIG_CREATED;
            await db.DashboardConfig.create(objToManage);
            // auditAction = enums.AuditAction.Created.key;
        }
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Total Fee for Dashboard Old
// exports.GetTotalFeesDashboard = async function (req, res) {
//     try {
//         // Student Academic Year Condition
//         let StudentAcademicCond = {
//             AcademicYearId: Number(req.token.AcademicYearId),
//             IsActive: true,
//             IsDeleted: false,
//         };
//         // Student Condition
//         let StudentCond = {
//             IsDeleted: false,
//             // IsInActive: false,
//             IsStudentLeft: false,
//             BranchId: Number(req.token.BranchId),
//         };

//         // get find all students
//         let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
//             where: StudentAcademicCond,
//             attributes: ['Id', 'AcademicYearId', 'StudentId', 'ClassId', 'LocationId'],
//             include: [
//                 {
//                     model: db.Student,
//                     required: true,
//                     where: StudentCond,
//                     attributes: [],
//                 },
//             ],
//             order: [[{ model: db.Student }, 'FirstName', 'ASC']],
//         });

//         dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));

//         var dbFeesStudentMapping = await db.FeesStudentMapping.findAll({
//             where: {
//                 IsDeleted: false,
//                 BranchId: Number(req.token.BranchId),
//                 StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.Id) },
//             },
//             attributes: [
//                 'StudentAcademicYearMappingId',
//                 [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayable'],
//                 [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
//                 [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscount'],
//             ],
//             group: ['StudentAcademicYearMappingId'],
//         });
//         dbFeesStudentMapping = JSON.parse(JSON.stringify(dbFeesStudentMapping));

//         let responseData = {
//             TotalFees: 0,
//             TotalFeesStudent: 0,

//             TotalPaid: 0,
//             TotalPaidStudent: 0,

//             TotalDiscount: 0,
//             TotalDiscountStudent: 0,

//             TotalPending: 0,
//             TotalPendingStudent: 0,

//             FullPayment: 0,
//             FullPaymentStudent: 0,

//             FullPaymentDiscount: 0,
//             FullPaymentDiscountStudent: 0,
//         };
//         dbFeesStudentMapping.forEach((row) => {
//             row.TotalPayable = Number(row.TotalPayable);
//             row.TotalAmountPaid = Number(row.TotalAmountPaid);
//             row.TotalDiscount = Number(row.TotalDiscount);

//             // Total Fees
//             responseData.TotalFees = responseData.TotalFees + row.TotalPayable;
//             responseData.TotalFeesStudent = responseData.TotalFeesStudent + 1;

//             // Total Fees Paid
//             responseData.TotalPaid = responseData.TotalPaid + row.TotalAmountPaid;
//             if (row.TotalAmountPaid > 0) {
//                 responseData.TotalPaidStudent += 1;
//             }

//             // Total Discount
//             responseData.TotalDiscount = responseData.TotalDiscount + row.TotalDiscount;
//             if (row.TotalDiscount > 0) {
//                 responseData.TotalDiscountStudent += 1;
//             }

//             // Total Pending
//             responseData.TotalPending = responseData.TotalPending + (row.TotalPayable - row.TotalAmountPaid - row.TotalDiscount);
//             if (row.TotalPayable - row.TotalAmountPaid - row.TotalDiscount > 0) {
//                 responseData.TotalPendingStudent += 1;
//             }

//             // Total Full Paid
//             if (row.TotalAmountPaid + row.TotalDiscount >= row.TotalPayable) {
//                 responseData.FullPayment = responseData.FullPayment + row.TotalAmountPaid;
//                 responseData.FullPaymentStudent += 1;

//                 responseData.FullPaymentDiscount = responseData.FullPaymentDiscount + row.TotalDiscount;
//                 if (row.TotalDiscount) {
//                     responseData.FullPaymentDiscountStudent += 1;
//                 }
//             }
//         });

//         return res.json({
//             data: responseData,
//         });
//     } catch (error) {
//         common.throwException(error, res);
//     }
// };


// get Total Fee for Dashboard
exports.GetTotalFeesDashboard = async function (req, res) {
    try {
        // Student Academic Year Condition
        let StudentAcademicCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            IsActive: true,
            IsDeleted: false,
        };
        // Student Condition
        let StudentCond = {
            IsDeleted: false,
            // IsInActive: false,
            IsStudentLeft: false,
            BranchId: Number(req.token.BranchId),
        };

        // get find all students
        let dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: StudentAcademicCond,
            attributes: ['Id', 'AcademicYearId', 'StudentId', 'ClassId', 'LocationId'],
            include: [
                {
                    model: db.Student,
                    required: true,
                    where: StudentCond,
                    attributes: [],
                },
            ],
            order: [[{ model: db.Student }, 'FirstName', 'ASC']],
        });

        dbStudentAcademicYearMapping = JSON.parse(JSON.stringify(dbStudentAcademicYearMapping));
        
        var dbFeesStudentMapping = await db.FeesStudentMapping.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                StudentAcademicYearMappingId: { $in: dbStudentAcademicYearMapping.map((i) => i.Id) },
            },
            attributes: [
                'StudentAcademicYearMappingId',
                [Sequelize.fn('SUM', Sequelize.col('PayableAmount')), 'TotalPayable'],
                [Sequelize.fn('SUM', Sequelize.col('TotalAmount')), 'TotalAmount'],
                [Sequelize.fn('SUM', Sequelize.col('AmountPaid')), 'TotalAmountPaid'],
                [Sequelize.fn('SUM', Sequelize.col('DiscountAmount')), 'TotalDiscount'],
                [Sequelize.fn('SUM', Sequelize.col('LateFeesCharge')), 'TotalLateFeesCharge'],
            ],
            group: ['StudentAcademicYearMappingId'],
        });
        dbFeesStudentMapping = JSON.parse(JSON.stringify(dbFeesStudentMapping));
        
        let responseData = {
            TotalFees: 0,
            TotalFeesStudent: 0,

            TotalPaid: 0,
            TotalPaidStudent: 0,

            TotalDiscount: 0,
            TotalDiscountStudent: 0,

            TotalPending: 0,
            TotalPendingStudent: 0,

            FullPayment: 0,
            FullPaymentStudent: 0,

            FullPaymentDiscount: 0,
            FullPaymentDiscountStudent: 0,

            TotalLateFees: 0,
            TotalLateFeesStudent: 0,

            FullPaymentLateFees: 0,
            FullPaymentLateFeesStudent: 0,
        };
        dbFeesStudentMapping.forEach((row) => {
            row.TotalAmount = row?.TotalAmount ? Number(row.TotalAmount) : 0;
            row.TotalPayable = row?.TotalPayable ? Number(row.TotalPayable) : 0;
            row.TotalAmountPaid = row?.TotalAmountPaid ? Number(row.TotalAmountPaid) : 0;
            row.TotalDiscount = row?.TotalDiscount ? Number(row.TotalDiscount) : 0;
            row.TotalLateFees = row?.TotalLateFeesCharge ? Number(row.TotalLateFeesCharge) : 0;

            // Total Fees
            responseData.TotalFees = responseData.TotalFees + row.TotalPayable;
            // responseData.TotalFees = responseData.TotalFees + row.TotalAmount;

            responseData.TotalFeesStudent = responseData.TotalFeesStudent + 1;

            // Total Late Fees
            responseData.TotalLateFees = responseData.TotalLateFees + row.TotalLateFees;

            responseData.TotalLateFeesStudent = responseData.TotalLateFeesStudent + 1;

            // Total Fees Paid
            responseData.TotalPaid = responseData.TotalPaid + row.TotalAmountPaid;
            // responseData.TotalPaid = responseData.TotalPaid + row.TotalPayable;

            if (row.TotalAmountPaid > 0) {
                responseData.TotalPaidStudent += 1;
            }
            // if (row.TotalPayable > 0) {
            //     responseData.TotalPaidStudent += 1;
            // }

            // Total Discount
            responseData.TotalDiscount = responseData.TotalDiscount + row?.TotalDiscount;
            if (row.TotalDiscount > 0) {
                responseData.TotalDiscountStudent += 1;
            }

            // Total Pending
            responseData.TotalPending = responseData.TotalPending + (row.TotalPayable - row.TotalAmountPaid - row.TotalDiscount);
            if (row.TotalPayable - row.TotalAmountPaid - row.TotalDiscount > 0) {
                responseData.TotalPendingStudent += 1;
            }
            // responseData.TotalPending = responseData.TotalPending + (row.TotalAmount - row.TotalPayable - row.TotalDiscount);
            // if (row.TotalPayable - row.TotalAmountPaid - row.TotalDiscount > 0) {
            //     responseData.TotalPendingStudent += 1;
            // }

            // Total Full Paid
            if (row.TotalAmountPaid + row.TotalDiscount >= row.TotalPayable) {
                responseData.FullPayment = responseData.FullPayment + row.TotalAmountPaid;
                responseData.FullPaymentStudent += 1;

                // Late Fees for Full Payment Students
                responseData.FullPaymentLateFees = (responseData.FullPaymentLateFees || 0) + row.TotalLateFees;
                if (row.TotalLateFees > 0) {
                    responseData.FullPaymentLateFeesStudent = (responseData.FullPaymentLateFeesStudent || 0) + 1;
                }
                responseData.FullPaymentDiscount = responseData.FullPaymentDiscount + row.TotalDiscount;
                if (row.TotalDiscount) {
                    responseData.FullPaymentDiscountStudent += 1;
                }
            }
            // if (row.TotalPayable + row.TotalDiscount >= row.TotalAmount) {
            //     responseData.FullPayment = responseData.FullPayment + row.TotalPayable;
            //     responseData.FullPaymentStudent += 1;

            //     responseData.FullPaymentDiscount = responseData.FullPaymentDiscount + row.TotalDiscount;
            //     if (row.TotalDiscount) {
            //         responseData.FullPaymentDiscountStudent += 1;
            //     }
            // }
        });

        return res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// old api code
// exports.GetUpcomingBirthdays = async function (req, res) {
//     try {
//         const today = new Date();
//         const oneWeekLater = new Date(today);
//         oneWeekLater.setDate(today.getDate() + 7);

//         const todayMonth = today.getMonth() + 1; // Months are 0-based in JS, so add 1
//         const todayDate = today.getDate();
//         const oneWeekMonth = oneWeekLater.getMonth() + 1;
//         const oneWeekDate = oneWeekLater.getDate();

//         const upcomingBirthdays = await db.UserProfile.findAll({
//             attributes: ['Id', 'FirstName', 'LastName', 'BirthDate', 'Email', 'ContactNumber', 'UserProfileImage'],
//             where: {
//                 IsDeleted: 0,
//                 [Op.or]: [
//                     {
//                         [Op.and]: [
//                             Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('BirthDate')), todayMonth),
//                             Sequelize.where(Sequelize.fn('DAY', Sequelize.col('BirthDate')), {
//                                 [Op.gte]: todayDate,
//                             }),
//                         ],
//                     },
//                     {
//                         [Op.and]: [
//                             Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('BirthDate')), oneWeekMonth),
//                             Sequelize.where(Sequelize.fn('DAY', Sequelize.col('BirthDate')), {
//                                 [Op.lte]: oneWeekDate,
//                             }),
//                         ],
//                     },
//                 ],
//             },
//             include: [
//                 {
//                     model: db.Branch,
//                     as: 'Branch',
//                     attributes: ['Name'],
//                 },
//             ],
//             order: [[Sequelize.literal('MONTH("BirthDate"), DAY("BirthDate")')]],
//         });

//         return res.status(HttpStatusCode.OK).json({
//             data: upcomingBirthdays,
//             total: upcomingBirthdays.length,
//         });
//     } catch (error) {
//         return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
//             message: 'Failed to fetch upcoming birthdays',
//             error: error.message,
//         });
//     }
// };


exports.GetUpcomingBirthdays = async function (req, res) {
    try {
        const today = new Date();
        const oneWeekLater = new Date(today);
        oneWeekLater.setDate(today.getDate() + 7);
 
        const todayMonth = today.getMonth() + 1; // Months are 0-based in JS, so add 1
        const todayDate = today.getDate();
        const oneWeekMonth = oneWeekLater.getMonth() + 1;
        const oneWeekDate = oneWeekLater.getDate();
 
        const upcomingBirthdays = await db.UserProfile.findAll({
            attributes: ['Id', 'FirstName', 'LastName', 'BirthDate', 'Email', 'ContactNumber', 'UserProfileImage', 'UserRoleId'],
            where: {
                IsDeleted: false,
                [Op.or]: [
                    {
                        [Op.and]: [
                            Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('BirthDate')), todayMonth),
                            Sequelize.where(Sequelize.fn('DAY', Sequelize.col('BirthDate')), {
                                [Op.gte]: todayDate,
                            }),
                        ],
                    },
                    {
                        [Op.and]: [
                            Sequelize.where(Sequelize.fn('MONTH', Sequelize.col('BirthDate')), oneWeekMonth),
                            Sequelize.where(Sequelize.fn('DAY', Sequelize.col('BirthDate')), {
                                [Op.lte]: oneWeekDate,
                            }),
                        ],
                    },
                ],
            },
            include: [
                {
                    model: db.Branch,
                    as: 'Branch',
                    attributes: ['Name'],
                },
                {
                    model: db.Student,
                    required: false,
                    attributes: ['Id', 'UserProfileId'],
                    include: [
                        {
                            model: db.StudentAcademicYearMapping,
                            required: false,
                            attributes: ['Id', 'StudentId', 'AcademicYearId', 'ClassId'],
                            include: [
                                {
                                    model: db.Class,
                                    attributes:['Id','Name']
                                }
                            ]
                        }
                    ]
                }  
            ],
            order: [[Sequelize.literal('MONTH("BirthDate"), DAY("BirthDate")')]],
        });
        const filteredBirthdays = upcomingBirthdays.filter(profile => {
            const students = profile.Students || [];
       
            if (students.length > 0) {
                return students.some(student => {
                    const mappings = student.StudentAcademicYearMappings;
       
                    if (!mappings || mappings.length === 0) {
                        return true;
                    }
       
                    return mappings.some(mapping => mapping.AcademicYearId === req.token.AcademicYearId);
                });
            }
       
            return true;
        });        
 
        return res.status(HttpStatusCode.OK).json({
            data: filteredBirthdays,
            total: filteredBirthdays.length,
        });
    } catch (error) {
        return res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({
            message: 'Failed to fetch upcoming birthdays',
            error: error.message,
        });
    }
};
