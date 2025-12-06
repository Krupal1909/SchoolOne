const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const excelJS = require('exceljs');
const config = require('../../config.json');
const awsS3 = require('../../utilities/aws-s3');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const notifications = require('../../constants/notifications.js');
const AuditModules = require('../../constants/AuditModules.js');
const devExtremeFilters = require('../../utilities/dev-extreme-filters.js');


// get users for attendance filter
exports.GetUsersForAttendance = async function (req, res) {
    try {
        let facultyData = [];
        let studentData = [];
        let studentMatchCond = {};
        // get user details
        let matchCond = {
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        };
        // set filters
        if (req.body.UserRoleId) matchCond.UserRoleId = req.body.UserRoleId;

        // if faculty selected in UserRole filter
        if (req.body.UserRoleId == enums.UserRole.Faculty.value) {
            // if faculty login
            if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
                matchCond.Id = req.token.UserId;
            }
            // if admin or higher level user
            else {
                // class filter
                let dbFacultyClassMapping, dbFacultySubjectMapping, dbFacultyLocationMapping;
                if (req.body.ClassId) {
                    dbFacultyClassMapping = await db.FacultyClassMapping.findAll({
                        where: { ClassId: req.body.ClassId },
                        include: [
                            {
                                model: db.Faculty,
                                as: 'FacultyIdData',
                                attributes: [],
                            },
                        ],
                        attributes: {
                            include: [[Sequelize.literal('FacultyIdData.UserId'), 'FacultyUserId']],
                        },
                    });
                }
                // location filter
                if (req.body.LocationId) {
                    dbFacultyLocationMapping = await db.FacultyLocationMapping.findAll({
                        where: { LocationId: req.body.LocationId },
                        include: [
                            {
                                model: db.Faculty,
                                as: 'FacultyIdData',
                                attributes: [],
                            },
                        ],
                        attributes: {
                            include: [[Sequelize.literal('FacultyIdData.UserId'), 'FacultyUserId']],
                        },
                    });
                }
                // subject filter
                if (req.body.SubjectId) {
                    dbFacultySubjectMapping = await db.FacultySubjectMapping.findAll({
                        where: { SubjectId: req.body.SubjectId },
                        include: [
                            {
                                model: db.Faculty,
                                as: 'FacultyIdData',
                                attributes: [],
                            },
                        ],
                        attributes: {
                            include: [[Sequelize.literal('FacultyIdData.UserId'), 'FacultyUserId']],
                        },
                    });
                }
                // set faculty's UserId
                let facultyArrays = [];
                if (req.body.ClassId) {
                    facultyArrays.push(dbFacultyClassMapping.map((e) => e.dataValues.FacultyUserId));
                }
                if (req.body.SubjectId) {
                    facultyArrays.push(dbFacultySubjectMapping.map((e) => e.dataValues.FacultyUserId));
                }
                if (req.body.LocationId) {
                    facultyArrays.push(dbFacultyLocationMapping.map((e) => e.dataValues.FacultyUserId));
                }
                let uniqueFacultyUserIds = await common.getSameValuesFromArrays(facultyArrays);
                uniqueFacultyUserIds = [...new Set(uniqueFacultyUserIds)];
                matchCond.Id = { $in: uniqueFacultyUserIds };
            }
        }
        // if student selected in UserRole filter
        else if (req.body.UserRoleId == enums.UserRole.Student.value) {
            // set student filter
            studentMatchCond = {
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
                IsActive: true,
            };
            if (req.body.ClassId) studentMatchCond.ClassId = req.body.ClassId;
            if (req.body.LocationId) studentMatchCond.LocationId = req.body.LocationId;

            // if faculty login
            if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
                // get classes of faculty
                // let dbFacultyClassMapping = await db.FacultyClassMapping.findAll({
                //     where: {
                //         FacultyId: req.token.UserId
                //     }
                // })
                // studentMatchCond.ClassId = req.body.ClassId ?? dbFacultyClassMapping.map(e => e.ClassId);
                // get locations of faculty
                // let dbFacultyLocationMapping = await db.FacultyLocationMapping.findAll({
                //     where: {
                //         FacultyId: req.token.UserId
                //     }
                // })
                // studentMatchCond.LocationId = { $in: dbFacultyLocationMapping.map(e => e.dataValues.LocationId) }
            }

            // board filter
            let studentFilter = {
                // IsInActive: false
            };
            if (req.body.BoardIds) {
                studentFilter.BoardId = { $in: req.body.BoardIds };
            }

            // get students
            let dbStudentYearMapping = await db.StudentAcademicYearMapping.findAll({
                where: studentMatchCond,
                include: [
                    {
                        model: db.Student,
                        as: 'StudentIdData',
                        attributes: ['Id', 'FatherName', 'SchoolSrNo'],
                        required: studentFilter ? true : false,
                        where: studentFilter,
                    },
                ],
                attributes: {
                    include: [[Sequelize.literal('StudentIdData.UserId'), 'StudentUserId']],
                },
            });

            // section filter
            if (req.body.SectionId) {
                let studentSectionMappingData = await db.StudentAcademicYearSectionMapping.findAll({
                    where: {
                        StudentAcademicYearMappingId: { $in: dbStudentYearMapping.map((e) => e.dataValues.Id) },
                        SectionId: req.body.SectionId,
                    },
                });
                dbStudentYearMapping = dbStudentYearMapping.filter((e) =>
                    studentSectionMappingData.map((f) => f.StudentAcademicYearMappingId).includes(e.dataValues.Id)
                );
            }

            // subject filter
            if (req.body.SubjectId) {
                let studentSubjectMappingData = await db.StudentAcademicYearSubjectMapping.findAll({
                    where: {
                        StudentAcademicYearMappingId: { $in: dbStudentYearMapping.map((e) => e.dataValues.Id) },
                        SubjectId: req.body.SubjectId,
                    },
                });
                dbStudentYearMapping = dbStudentYearMapping.filter((e) =>
                    studentSubjectMappingData.map((f) => f.StudentAcademicYearMappingId).includes(e.dataValues.Id)
                );
            }

            // set student's UserId
            let uniqueStudentUserIds = [...new Set(dbStudentYearMapping.map((e) => e.dataValues.StudentUserId))];
            matchCond.Id = { $in: uniqueStudentUserIds };
            studentData = [...studentData, ...dbStudentYearMapping];
        }

        // get user detail
        let responseData = await db.User.findAll({
            where: matchCond,
            include: [
                {
                    model: db.UserProfile,
                    attributes: [],
                },
            ],
            attributes: {
                include: ['Id', 'FirstName', 'LastName', 'UserRoleId', [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber']],
                exclude: ['ModuleTourJson', 'Password', 'VerificationCode', 'IsAgreeToTerms', 'CrmBranchId'],
            },
            // attributes: ['Id', "FirstName", "LastName", "UserRoleId"],
            order: [['FirstName', 'ASC']],
        });

        // set On Leave status for user(s) which is on leave
        let leaveMarkWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_LEAVE);
        let leaveLiveStatusId = leaveMarkWorkFlowStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_APPROVED).StatusId;
        let dbLeaveData = await db.Leave.findAll({
            where: {
                SeekerUserId: { $in: responseData.map((e) => e.dataValues.Id) },
                WorkFlowStatusId: leaveLiveStatusId,
                IsHalfDay: false,
                StartDate: { $lte: req.body.Date },
                EndDate: { $gte: req.body.Date },
            },
        });

        // set entity ids and leave status
        responseData.forEach((user) => {
            if (user.dataValues.UserRoleId == enums.UserRole.Faculty.value) {
                let faculty = facultyData.find((e) => e.dataValues.FacultyUserId == user.dataValues.Id);
                user.dataValues.FacultyId = faculty ? faculty.FacultyId : null;
            } else if (user.dataValues.UserRoleId == enums.UserRole.Student.value) {
                let student = studentData.find((e) => e.dataValues.StudentUserId == user.dataValues.Id);
                user.dataValues.StudentId = student ? student.StudentId : null;
                user.dataValues.FatherName = student ? student?.StudentIdData?.FatherName : null;
                user.dataValues.SchoolSrNo = student ? student?.StudentIdData?.SchoolSrNo : null;
            }

            // set leave status
            let dbLeave = dbLeaveData.find((e) => e.dataValues.SeekerUserId == user.dataValues.Id);
            if (dbLeave) {
                user.dataValues.Status = enums.AttendanceStatus.OnLeave.val;
            }
        });

        // User Condition
        const userCondition = {};
        if (req.body.UserRoleId) userCondition.UserRoleId = req.body.UserRoleId;

        // Attendance Condition
        const attendanceCondition = {
            LocationId: req.body.LocationId,
            ClassId: req.body.ClassId,
            SectionId: req.body.SectionId || null,
            SubjectId: req.body.SubjectId || null,
            // DayCategory: req.body.DayCategory || null,
            Date: req.body.Date,
        };

        if (req.body.DayCategory) {
            attendanceCondition.DayCategory = req.body.DayCategory;
        }

        // const attendanceCondition = {};
        // if (req.body.LocationId) attendanceCondition.LocationId = req.body.LocationId;
        // if (req.body.ClassId) attendanceCondition.ClassId = req.body.ClassId;
        // if (req.body.SectionId) attendanceCondition.SectionId = req.body.SectionId;
        // if (req.body.SubjectId) attendanceCondition.SubjectId = req.body.SubjectId;
        // if (req.body.DayCategory) attendanceCondition.DayCategory = req.body.DayCategory;
        // if (req.body.Date) attendanceCondition.Date = req.body.Date;

        // Board Condition
        const boardCondition = {};
        if (req.body.BoardIds.length > 0) boardCondition.BoardId = { $in: req.body.BoardIds };

        // Find User Attendance
        var UserAttendanceData = await db.AttendanceUserStatusMapping.findAll({
            attributes: ['Id', 'UserId', 'Note', 'Point', 'AttendanceStatusId'],
            where: {
                IsDeleted: false,
                UserId: { $in: responseData.map((i) => i.Id) },
                AcademicYearId: Number(req.token.AcademicYearId),
                BranchId: Number(req.token.BranchId),
            },
            include: [
                {
                    model: db.Attendance,
                    attributes: [],
                    where: {
                        ...attendanceCondition,
                    },
                    include: [
                        {
                            model: db.AttendanceBoardMapping,
                            attributes: [],
                            where: {
                                ...boardCondition,
                            },
                        },
                    ],
                },
            ],
            order: [['CreatedOn', 'DESC']],
        });

        UserAttendanceData = JSON.parse(JSON.stringify(UserAttendanceData));

        responseData.forEach((row) => {
            let studentAttendance = UserAttendanceData.find((i) => i.UserId == row.Id);
            if (studentAttendance) {
                row.dataValues.AttendanceUserStatusMappingId = studentAttendance?.Id;
                row.dataValues.AttendanceStatusId = studentAttendance?.AttendanceStatusId;
                row.dataValues.Point = studentAttendance?.Point;
                row.dataValues.Note = studentAttendance?.Note;
            }
        });

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
            total: responseData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get time-slots for attendance filter
exports.GetTimingSlotsForAttendance = async function (req, res) {
    try {
        let responseData = [];
        // if faculty selected in UserRole filter
        if (req.body.UserRoleId == enums.UserRole.Faculty.value) {
            let timetableCond = {
                FacultyId: req.body.FacultyId,
                WeekDay: new Date(req.body.Date).getDay(),
            };
            let classCond = {};
            if (req.body.SubjectId) timetableCond.SubjectId = req.body.SubjectId;
            if (req.body.ClassId) classCond.ClassId = req.body.ClassId;
            responseData = await db.Timetable.findAll({
                where: timetableCond,
                include: [
                    {
                        model: db.TimingSlot,
                        as: 'TimingSlotIdData',
                        attributes: [],
                    },
                    {
                        model: db.ClassSectionMapping,
                        as: 'ClassSectionMappingIdData',
                        attributes: [],
                        required: req.body.ClassId ? true : false,
                        where: classCond,
                    },
                ],
                attributes: {
                    include: [
                        [Sequelize.literal('TimingSlotIdData.StartTime'), 'StartTime'],
                        [Sequelize.literal('TimingSlotIdData.EndTime'), 'EndTime'],
                        [Sequelize.literal('TimingSlotIdData.IsBreak'), 'IsBreak'],
                    ],
                },
            });
        }
        // if student selected in UserRole filter
        else if (req.body.UserRoleId == enums.UserRole.Student.value) {
            let timetableCond = {
                WeekDay: new Date(req.body.Date).getDay(),
            };
            let classCond = {};
            if (req.body.SubjectId) timetableCond.SubjectId = req.body.SubjectId;
            if (req.body.ClassId) classCond.ClassId = req.body.ClassId;
            if (req.body.SectionId) classCond.SectionId = req.body.SectionId;
            responseData = await db.Timetable.findAll({
                where: timetableCond,
                include: [
                    {
                        model: db.TimingSlot,
                        as: 'TimingSlotIdData',
                        attributes: [],
                    },
                    {
                        model: db.ClassSectionMapping,
                        as: 'ClassSectionMappingIdData',
                        attributes: [],
                        required: req.body.ClassId || req.body.SectionId ? true : false,
                        where: classCond,
                    },
                ],
                attributes: {
                    include: [
                        [Sequelize.literal('TimingSlotIdData.StartTime'), 'StartTime'],
                        [Sequelize.literal('TimingSlotIdData.EndTime'), 'EndTime'],
                        [Sequelize.literal('TimingSlotIdData.IsBreak'), 'IsBreak'],
                    ],
                },
            });
        }

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Insert Attendance
exports.InsertAttendance = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // // check if selected dat is holiday
        // let dateFilter = await common.getRangeFilter('StartDate', 'EndDate', req.body.Date);
        // let dbHoliday = await db.Holiday.findOne({
        //     where: {
        //         $and: [{ IsDeleted: false }, dateFilter],
        //     },
        // });
        // if (dbHoliday && !req.body.IsConfirmed) {
        //     await common.rollbackTransaction(transaction);
        //     return res.status(HttpStatusCode.CONFLICT).json({
        //         status: HttpStatusCode.CONFLICT,
        //         data: con.ERR_SELECTED_DATE_HOLIDAY,
        //     });
        // }
        let currentDate = await common.getDate();

        let AttendanceToCreate = [];
        let AttendanceToUpdate = [];

        req.body.UserAttendance.forEach((row) => {
            if (!row.AttendanceUserStatusMappingId) {
                return AttendanceToCreate.push(row);
            }
            return AttendanceToUpdate.push(row);
        });
        var dbSubject;

        if (req.body.SubjectId) {
            dbSubject = await db.Subject.findOne({
                where: {
                    Id: req.body.SubjectId,
                    IsDeleted: false,
                    BranchId: req.token.BranchId,
                },
                raw: true,
            });

            if (!dbSubject) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.CONFLICT).json({
                    status: HttpStatusCode.CONFLICT,
                    data: con.ERR_SUBJECT_NOT_FOUND,
                });
            }
        }

        if (AttendanceToCreate.length > 0) {
            // save attendance details
            let attendanceCreated = await db.Attendance.create(
                {
                    ClassId: req.body.ClassId,
                    SectionId: req.body.SectionId,
                    SubjectId: req.body.SubjectId,
                    LocationId: req.body.LocationId,
                    Date: req.body.Date,
                    TimeSlotInString: req?.body?.TimeSlotInString ? req?.body?.TimeSlotInString : null,
                    Note: req.body.Note,
                    DayCategory: req.body.DayCategory,
                },
                {
                    transaction,
                }
            );

            // attendance board mapping
            let boardMappingData = [];
            req.body.BoardIds.forEach((id) => {
                boardMappingData.push({
                    AttendanceId: attendanceCreated.Id,
                    BoardId: id,
                });
            });
            await db.AttendanceBoardMapping.bulkCreate(boardMappingData, {
                transaction,
            });

            // attendance user status mapping entries
            let dataToInsert = [];
            // let CustomNotifications = [];
            const UserIds = [];

            AttendanceToCreate.forEach((data) => {
                // const periodMessage = req.body.Date;
                // if (dbSubject) {
                //     periodMessage = `${dbSubject.Name}, ${req.body.Date}`;
                // }
                // CustomNotifications.push({
                //     UserId: data.UserId,
                //     Description: common.replaceString(notifications.AttendanceCreated.Body, { '{{Period}}': periodMessage }),
                // });

                UserIds.push(data.UserId);
                dataToInsert.push({
                    AttendanceId: attendanceCreated.Id,
                    UserId: data.UserId,
                    AttendanceStatusId: data.AttendanceStatusId,
                    Point: data.Point,
                    Note: data.Note,
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                    CreatedBy: req.token.UserId,
                    CreatedOn: currentDate,
                });
            });
            await db.AttendanceUserStatusMapping.bulkCreate(dataToInsert, {
                transaction,
            });

            await SentAttendanceNotification(req, dbSubject, UserIds);
        }

        let attendancePromiseArray = [];
        if (AttendanceToUpdate.length > 0) {
            AttendanceToUpdate.forEach((row) => {
                let attPromise = db.AttendanceUserStatusMapping.update(
                    {
                        AttendanceStatusId: row.AttendanceStatusId,
                        Point: row.Point,
                        Note: row.Note,
                        UpdatedBy: req.token.UserId,
                        UpdatedOn: currentDate,
                    },
                    {
                        where: {
                            Id: row.AttendanceUserStatusMappingId,
                        },
                        transaction,
                    }
                );
                attendancePromiseArray.push(attPromise);
            });
        }

        await Promise.all(attendancePromiseArray);

        // await sendAttendanceMessage(req)

        await transaction.commit();

        auditLog.addAuditLogs(
            AuditModules.Attendance,
            enums.AuditAction.Created.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.ATTENDANCE_INSERTED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function SentAttendanceNotification(req, dbSubject, UserIds) {
    try {
        var periodMessage = req.body.Date;
        if (dbSubject) {
            periodMessage = `${dbSubject.Name}, ${req.body.Date}`;
        }

        let notificationData = {
            Title: notifications.AttendanceCreated.Title,
            Module: notifications.AttendanceCreated.Module,
            Description: common.replaceString(notifications.AttendanceCreated.Body, { '{{Period}}': periodMessage }),
        };

        common.createNotification(
            req,
            notificationData,
            notifications.AttendanceCreated.Permissions,
            notifications.AttendanceCreated.Value,
            notifications.AttendanceCreated.UserRoles,
            UserIds,
            [],
            [],
            [],
            [],
            [],
            [],
            []
        );
    } catch (error) {
        return false;
    }
}

// eslint-disable-next-line no-unused-vars
async function sendAttendanceMessage(req, transaction) {
    // send whatsapp message
    // check if institute has enabled whatsapp web
    let dbAttendanceConfig = await db.AttendanceConfig.findOne({
        where: {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        },
        order: [['CreatedOn', 'DESC']],
        transaction,
        raw: true,
    });

    let dbAbsentStatus = await db.AttendanceStatus.findOne({
        where: {
            IsDeleted: false,
            Name: { $like: '%Absent%' },
            BranchId: Number(req.token.BranchId),
        },
        transaction,
        raw: true,
    });

    let dbInstitute;
    if (req.token.InstituteId) {
        dbInstitute = await db.Institute.findOne({
            where: { Id: Number(req.token.InstituteId) },
            attributes: ['IsWhatsAppNotification'],
            transaction,
        });
    }
    if (dbInstitute && dbAbsentStatus && dbAttendanceConfig && dbAttendanceConfig?.IsWhatsAppMessage == true) {
        let dataToSend = {
            EntityId: req.token.InstituteId,
        };
        dataToSend.WhatsAppMessageToSend = [];
        let date = await common.getFromFormat(req.body.Date, 'dd-mm-yyyy');
        req.body.UserAttendance.forEach((data) => {
            if (data.AttendanceStatusId == dbAbsentStatus?.Id) {
                dataToSend.WhatsAppMessageToSend.push({
                    Number: data.ContactNumber,
                    Message: `आदरणीय अभिभावक गण,
सादर नमस्कार,
आपको सूचित किया जाता है की आपका बालक / बालिका ${data.FirstName ?? ''} ${data.LastName ?? ''
                        } आज दिनांक ${date} को विद्यालय से अनुपस्थित है कृपया सूचित रहे । 

धन्यवाद
${req.token.InstituteName}`,
                });
            }
        });
        if (dataToSend.WhatsAppMessageToSend.length > 0) {
            common.apiRequest({
                method: 'POST',
                url: config.whatsAppWebApiEndpoint + 'sendWhatsAppMessage',
                headers: { 'content-type': 'application/json', eduwityApiKey: config.eduwityApiKey },
                body: dataToSend,
                json: true,
            });
        }
    }
}

// get all Attendance for listing and dropdown
exports.GetAllAttendance = async function (req, res) {
    try {
        // set filters
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };
        let attendanceCond = [];
        let isAttendanceFilter = false;
        let boardCondition = {};
        // if admin login
        if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            isAttendanceFilter = true;
            let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
            attendanceCond.push({ LocationId: { $in: adminLocationIds } });
        }
        // if faculty login
        else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            isAttendanceFilter = true;
            let facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);
            attendanceCond.push({ LocationId: { $in: facultyLocationIds } });
            let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
            let facultySubjectIds = await common.getFacultySubjectIds(req.token.FacultyId);
            attendanceCond.push({
                $or: [
                    {
                        // class and subject assigned
                        $and: [
                            {
                                ClassId: {
                                    $in: facultyClassIds,
                                },
                            },
                            {
                                SubjectId: {
                                    $in: facultySubjectIds,
                                },
                            },
                        ],
                    },
                    // class of class-teacher
                    {
                        ClassId: req.token.ClassTeacherOfClassId,
                    },
                ],
            });
        }
        // if student login
        else if (req.token.UserRoleId == enums.UserRole.Student.value) {
            matchCond.UserId = req.token.ParentId ? req.token.StudentUserId : req.token.UserId;
        }

        // set date filters
        if (req.body.customFilters.DateFilterType == con.DATE_FILTER_TYPE_DATE) {
            isAttendanceFilter = true;
            if (req.body.customFilters.StartDate !== '' && req.body.customFilters.EndDate != '')
                attendanceCond.push({
                    Date: {
                        $and: [{ $gte: req.body.customFilters.StartDate }, { $lte: req.body.customFilters.EndDate }],
                    },
                });
        } else if (req.body.customFilters.DateFilterType == con.DATE_FILTER_TYPE_PERIOD) {
            isAttendanceFilter = true;
            if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_TODAY) {
                attendanceCond.push({
                    Date: await common.getDate(),
                });
            } else if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_LAST_WEEK) {
                let weekStartDate = await common.addDaysSetHours(-7);
                let weekEndDate = await common.addDaysSetHours(-1);
                attendanceCond.push({
                    Date: {
                        $and: [{ $gte: weekStartDate }, { $lte: weekEndDate }],
                    },
                });
            } else if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_LAST_15_DAYS) {
                let weekStartDate = await common.addDaysSetHours(-15);
                let weekEndDate = await common.addDaysSetHours(-1);
                attendanceCond.push({
                    Date: {
                        $and: [{ $gte: weekStartDate }, { $lte: weekEndDate }],
                    },
                });
            } else if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_LAST_MONTH) {
                let weekStartDate = await common.addDaysSetHours(-30);
                let weekEndDate = await common.addDaysSetHours(-1);
                attendanceCond.push({
                    Date: {
                        $and: [{ $gte: weekStartDate }, { $lte: weekEndDate }],
                    },
                });
            }
        }

        let userFilter;

        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'FirstName') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'FirstName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LastName') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'LastName');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        if (req?.body?.state?.sort?.length == 0) {
            req.body.state.sort = [
                {
                    dir: 'DESC',
                    field: 'Date',
                },
            ];
        }

        let { filters, sort, page, pageSize } = common.getKendoObject(req);

        // custom sort
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'FirstName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'FirstName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'LastName') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'LastName', req.body.state.sort[0].dir];
            }
        }

        if (req.body.customFilters.Status) {
            matchCond.Status = { $in: req.body.customFilters.Status };
        }
        if (req.body.customFilters.UserId) {
            matchCond.UserId = req.body.customFilters.UserId;
        }

        if (req.body.customFilters.Date) {
            isAttendanceFilter = true;
            attendanceCond.push({ Date: req.body.customFilters.Date });
        }
        if (req.body.customFilters.ClassId) {
            isAttendanceFilter = true;
            attendanceCond.push({ ClassId: req.body.customFilters.ClassId });
        }
        if (req.body.customFilters.LocationId) {
            isAttendanceFilter = true;
            attendanceCond.push({ LocationId: req.body.customFilters.LocationId });
        }
        if (req.body.customFilters.SectionId) {
            isAttendanceFilter = true;
            attendanceCond.push({ SectionId: req.body.customFilters.SectionId });
        }
        if (req.body.customFilters.SubjectId) {
            isAttendanceFilter = true;
            attendanceCond.push({ SubjectId: req.body.customFilters.SubjectId });
        }
        let boardIds = [];
        if (req.body.customFilters.BoardIds && Array.isArray(req.body.customFilters.BoardIds) && req.body.customFilters.BoardIds > 0) {
            boardIds = req.body.customFilters.BoardIds;
        }

        if (req.body.customFilters.AttendanceStatusId) {
            isAttendanceFilter = true;
            matchCond.AttendanceStatusId = req.body.customFilters.AttendanceStatusId;
        }

        if (boardIds.length > 0) {
            boardCondition.BoardId = { [Sequelize.Op.in]: boardIds };
        }

        let responseData = await db.AttendanceUserStatusMapping.findAndCountAll({
            where: {
                $and: [matchCond, filters],
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'LastName'],
                    [Sequelize.col('AttendanceIdData.Date'), 'Date'],
                    [Sequelize.col('AttendanceIdData.DayCategory'), 'DayCategory'],
                    [Sequelize.col('AttendanceIdData.ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('AttendanceIdData.SectionIdData.Name'), 'SectionName'],
                    [Sequelize.col('AttendanceIdData.SubjectIdData.Name'), 'SubjectName'],
                    [Sequelize.col('AttendanceIdData.Location.Name'), 'LocationName'],
                    [Sequelize.col('AttendanceStatus.Name'), 'AttendanceStatusName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    include: {
                        model: db.Student,
                        as: 'Student',
                        attributes: [],
                        where: {
                            IsDeleted: false,
                            IsStudentLeft: false,
                            ...boardCondition
                        },
                        required: boardCondition ? false : true,
                    },
                    where: userFilter,
                    required: true,
                },
                {
                    model: db.AttendanceStatus,
                    attributes: [],
                },
                {
                    model: db.Attendance,
                    as: 'AttendanceIdData',
                    attributes: [],
                    required: isAttendanceFilter,
                    where: attendanceCond,
                    include: [
                        {
                            model: db.Class,
                            as: 'ClassIdData',
                            attributes: [],
                        },
                        {
                            model: db.Subject,
                            as: 'SubjectIdData',
                            attributes: [],
                        },
                        {
                            model: db.Section,
                            as: 'SectionIdData',
                            attributes: [],
                        },
                        {
                            model: db.Location,
                            attributes: [],
                        },
                    ],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        // get attendacne board mapping data
        let dbAttBoardMappingData = await db.AttendanceBoardMapping.findAll({
            where: {
                AttendanceId: { $in: responseData.rows.map((e) => e.AttendanceId) },
            },
            include: [
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Board.Name'), 'BoardName']],
            },
        });

        // set board data
        responseData.rows.forEach((data) => {
            if (data.dataValues.Date) {
                data.dataValues.Date =
                    data.dataValues.Date.substring(8, 11) +
                    '-' +
                    data.dataValues.Date.substring(5, 8) +
                    data.dataValues.Date.substring(0, 4);
            }
            // if (data.dataValues.Status) {
            //     data.dataValues.StatusName = enums.AttendanceStatus.enums.find(e => e.value == data.dataValues.Status).key.replace(/([A-Z])/g, ' $1').trim()
            // }
            data.dataValues.BoardIds = dbAttBoardMappingData.filter((e) => e.AttendanceId == data.AttendanceId).map((e) => e.BoardId);
            data.dataValues.BoardNames = dbAttBoardMappingData
                .filter((e) => e.AttendanceId == data.AttendanceId)
                .map((e) => e.dataValues.BoardName)
                .join(', ');
        });

        auditLog.addAuditLogs(
            AuditModules.Attendance,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // save grid filters
        common.saveGridFilters(con.GRID_ATTENDANCE, req.body, req.token.UserId);

        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Attendance by Id for edit
exports.GetAttendanceById = async function (req, res) {
    try {
        let responseData = await db.AttendanceUserStatusMapping.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserIdData.FirstName'), 'FirstName'],
                    [Sequelize.literal('UserIdData.LastName'), 'LastName'],
                    [Sequelize.col('AttendanceIdData.DayCategory'), 'DayCategory'],
                    [Sequelize.col('AttendanceIdData.ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('AttendanceIdData.SectionIdData.Name'), 'SectionName'],
                    [Sequelize.col('AttendanceIdData.SubjectIdData.Name'), 'SubjectName'],
                    [Sequelize.col('AttendanceIdData.Location.Name'), 'LocationName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                },
                {
                    model: db.Attendance,
                    as: 'AttendanceIdData',
                    attributes: [],
                    include: [
                        {
                            model: db.Class,
                            as: 'ClassIdData',
                            attributes: [],
                        },
                        {
                            model: db.Subject,
                            as: 'SubjectIdData',
                            attributes: [],
                        },
                        {
                            model: db.Section,
                            as: 'SectionIdData',
                            attributes: [],
                        },
                        {
                            model: db.Location,
                            attributes: [],
                        },
                    ],
                },
            ],
        });
        auditLog.addAuditLogs(
            AuditModules.Attendance,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData.dataValues,
            responseData.dataValues.FirstName + ' ' + responseData.dataValues.LastName,
            false
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk delete - Attendance
exports.BulkDeleteAttendance = async function (req, res) {
    try {
        // delete attendance
        await db.AttendanceUserStatusMapping.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Attendance,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.ATTENDANCE_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// update and delete - Attendance
exports.ManageAttendance = async function (req, res) {
    try {
        // create object from request data
        let objToManage = new Object({
            AttendanceStatusId: req.body.AttendanceStatusId,
            Point: req.body.Point,
            Note: req.body.Note,
        });

        // it will update existing record
        let resMes, auditAction;
        // if (req.body.Id) {
        objToManage.UpdatedBy = req.token.UserId;
        objToManage.UpdatedOn = await common.getDate();
        objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;

        await db.AttendanceUserStatusMapping.update(objToManage, {
            where: {
                Id: req.body.Id,
            },
        });

        auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
        resMes = objToManage.IsDeleted ? con.ATTENDANCE_DELETED : con.ATTENDANCE_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.Attendance,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            null
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelAttendance = async function (req, res) {
    try {
        // generate excel
        generateExcelFile(req);
        return res.json({
            message: con.FILE_GENERATION_IN_PROGRESS,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function generateExcelFile(req) {
    let dbReportHistory = {};
    try {
        // get assignment submitted by student
        let dbUserAttendance = await db.AttendanceUserStatusMapping.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            attributes: {
                include: [
                    [Sequelize.col('UserIdData.Username'), 'StudentUsername'],
                    [Sequelize.col('UserIdData.Student.EnrolmentNo'), 'StudentEnrolmentNo'],
                    [Sequelize.col('UserIdData.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('UserIdData.LastName'), 'StudentLastName'],
                    [Sequelize.col('AttendanceIdData.Date'), 'Date'],
                    [Sequelize.col('AttendanceIdData.DayCategory'), 'DayCategory'],
                    [Sequelize.col('AttendanceIdData.TimeSlotInString'), 'TimeSlotInString'],
                    [Sequelize.col('AttendanceIdData.ClassIdData.Name'), 'ClassName'],
                    [Sequelize.col('AttendanceIdData.SectionIdData.Name'), 'SectionName'],
                    [Sequelize.col('AttendanceIdData.SubjectIdData.Name'), 'SubjectName'],
                    [Sequelize.col('AttendanceIdData.Location.Name'), 'LocationName'],
                    [Sequelize.col('AttendanceStatus.Name'), 'AttendanceStatusName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    required: true,
                    include: [
                        {
                            model: db.Student,
                            as: 'Student',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.AttendanceStatus,
                    attributes: [],
                },
                {
                    model: db.Attendance,
                    as: 'AttendanceIdData',
                    attributes: [],
                    required: true,
                    where: {
                        Date: { $gte: req.body.StartDate, $lte: req.body.EndDate },
                    },
                    include: [
                        {
                            model: db.Class,
                            as: 'ClassIdData',
                            attributes: [],
                        },
                        {
                            model: db.Subject,
                            as: 'SubjectIdData',
                            attributes: [],
                        },
                        {
                            model: db.Section,
                            as: 'SectionIdData',
                            attributes: [],
                        },
                        {
                            model: db.Location,
                            attributes: [],
                        },
                    ],
                },
            ],
            order: [[{ model: db.Attendance, as: 'AttendanceIdData' }, 'Date', 'ASC']],
            raw: true,
        });

        const UserIds = [0];
        const AttendanceIds = [0];

        dbUserAttendance.forEach((row) => {
            UserIds.push(row.UserId);
            AttendanceIds.push(row.AttendanceId);
        });

        // // get students
        // let dbStudents = await db.Student.findAll({
        //     where: {
        //         // UserId: { $in: dbUserAttendance.map(e => e.UserId) }
        //         UserId: { $in: UserIds }
        //     },
        //     raw: true
        // })

        // get attendance Board mapping data
        let dbAttBoardMappingData = await db.AttendanceBoardMapping.findAll({
            where: {
                // AttendanceId: { $in: dbUserAttendance.map(e => e.AttendanceId) }
                AttendanceId: { $in: AttendanceIds },
            },
            attributes: {
                include: [[Sequelize.col('Board.Name'), 'BoardName']],
            },
            include: [
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
            raw: true,
        });

        // set section and board data into attendance submissions
        // dbUserAttendance.forEach(data => {
        // for (let i = 0; i < dbUserAttendance.length; i++) {
        //     // set enrolment number
        //     let student = dbStudents.find(e => e.UserId == dbUserAttendance[i].UserId)
        //     if (student) {
        //         dbUserAttendance[i].dataValues.StudentEnrolmentNo = student.EnrolmentNo
        //     }
        //     // add board data
        //     dbUserAttendance[i].dataValues.BoardNames = [...new Set(dbAttBoardMappingData.filter(e => e.AttendanceId == dbUserAttendance[i].AttendanceId).map(e => e.dataValues.BoardName))].join(', ')
        // }

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Locations'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            // { header: "Sr No", key: "SrNo" },
            { header: 'Location', key: 'Location' },
            { header: 'Board(s)', key: 'BoardNames' },
            { header: 'Class', key: 'Class' },
            { header: 'Section', key: 'Section' },
            { header: 'Subject', key: 'Subject' },
            { header: 'Date', key: 'Date' },
            { header: 'Username', key: 'Username' },
            { header: 'Student Enrolment No', key: 'StudentEnrolmentNo' },
            { header: 'Student Name', key: 'StudentName' },
            { header: 'Status', key: 'Status' },

            // { header: "Time Slot", key: "TimeSlotInString" },
            // { header: "Note", key: "Note" },
            // { header: "Point", key: "Point" },
        ];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.header.length < 12 ? 12 : column.header.length;
        });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(1).font = { bold: true };

        // Dump all the data into Excel
        for (let i = 0; i < dbUserAttendance.length; i++) {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.

            // let student = dbStudents.find(e => e.UserId == dbUserAttendance[i].UserId)
            // if (student) {
            //     dbUserAttendance[i].StudentEnrolmentNo = student.EnrolmentNo
            // }
            dbUserAttendance[i].BoardNames = [
                ...new Set(dbAttBoardMappingData.filter((e) => e.AttendanceId == dbUserAttendance[i].AttendanceId).map((e) => e.BoardName)),
            ].join(', ');

            worksheet.addRow({
                // SrNo: counter,
                Location: dbUserAttendance[i].LocationName,
                BoardNames: dbUserAttendance[i].BoardNames,
                Class: dbUserAttendance[i].ClassName,
                Section: dbUserAttendance[i].SectionName,
                Subject: dbUserAttendance[i].SubjectName,
                Date: await common.getFromFormat(dbUserAttendance[i].Date, 'dd/mm/yyyy'),
                Username: dbUserAttendance[i].StudentUsername,
                StudentEnrolmentNo: dbUserAttendance[i].StudentEnrolmentNo,
                StudentName: (dbUserAttendance[i].StudentFirstName ?? '') + ' ' + (dbUserAttendance[i].StudentLastName ?? ''),
                Status: dbUserAttendance[i].AttendanceStatusName ? dbUserAttendance[i].AttendanceStatusName : '-',
                // TimeSlotInString: dbUserAttendance[i].dataValues.TimeSlotInString ?? '-',
                // Note: dbUserAttendance[i].dataValues.Note ?? '-',
                // Point: dbUserAttendance[i].dataValues.Point,
            });
        }
        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_hh:ii');
        let fileName = 'Attendance_Exported_On' + currentDate + '_' + Math.random().toString(36).slice(-8) + '.xlsx';
        let extension = fileName.split('.').pop();

        // report history entry
        dbReportHistory = await db.ReportHistory.create({
            ReportName: 'Attendance Export',
            StartDate: req.body.StartDate,
            EndDate: req.body.EndDate,
            TotalDownload: 0,
            FileName: fileName,
            FileExtension: extension,
            ValidUpTo: await common.addDaysSetHours(7),
            Status: enums.ReportStatus.Pending.value,
            BranchId: Number(req.token.BranchId),
            CreatedBy: req.token.UserId,
            CreatedOn: await common.getDate(),
        });

        auditLog.addAuditLogs(
            AuditModules.Attendance,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        const buffer = await workbook.xlsx.writeBuffer();
        let fileUrl = await awsS3.uploadFile('report' + '/' + fileName, buffer);

        // report history entry
        await db.ReportHistory.update(
            {
                DownloadUrl: fileUrl,
                Status: enums.ReportStatus.Generated.value,
                UpdatedBy: req.token.UserId,
                UpdatedOn: await common.getDate(),
            },
            {
                where: { Id: dbReportHistory.Id },
            }
        );

        return true;
    } catch (error) {
        await db.ReportHistory.update(
            {
                Status: enums.ReportStatus.Failed.value,
            },
            {
                where: { Id: dbReportHistory.Id },
            }
        );
        common.throwException(error);
    }
}

// create, update - Attendance Config
exports.ManageAttendanceConfig = async function (req, res) {
    try {
        // create object from request data
        let objToManage = new Object({
            IsNote: req.body.IsNote == true ? true : false,
            IsPoints: req.body.IsPoints == true ? true : false,
            IsWhatsAppMessage: req.body.IsWhatsAppMessage == true ? true : false,
            BranchId: Number(req.token.BranchId),
        });

        let resMes, auditAction;

        const dbAttendanceConfig = await db.AttendanceConfig.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        if (dbAttendanceConfig) {
            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            dbAttendanceConfig.set({
                IsNote: objToManage.IsNote,
                IsPoints: objToManage.IsPoints,
                IsWhatsAppMessage: objToManage.IsWhatsAppMessage,
            });
            await dbAttendanceConfig.save();

            auditAction = enums.AuditAction.Updated.key;
        } else {
            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            await db.AttendanceConfig.create(objToManage);

            auditAction = enums.AuditAction.Created.key;
        }
        resMes = con.ATTENDANCE_CONFIG_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.AttendanceConfig,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.Name
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetAttendanceConfig = async function (req, res) {
    try {
        const dbAttendanceConfig = await db.AttendanceConfig.findOne({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            order: [['CreatedOn', 'DESC']],
        });

        auditLog.addAuditLogs(
            AuditModules.AttendanceConfig,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.status(HttpStatusCode.OK).json({
            data: dbAttendanceConfig,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};



// get all Attendance for DevExtreme

exports.GetAllAttendanceByDevExtreme = async function (req, res) {
    try {
        // set filters
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            AcademicYearId: Number(req.token.AcademicYearId),
        };

        let attendanceCond = [];
        let isAttendanceFilter = false;

        // if admin login
        if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            isAttendanceFilter = true;
            let adminLocationIds = await common.getAdminLocationIds(req.token.AdminId);
            attendanceCond.push({ LocationId: { $in: adminLocationIds } });
        }
        // if faculty login
        else if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            isAttendanceFilter = true;
            let facultyLocationIds = await common.getFacultyLocationIds(req.token.FacultyId);
            attendanceCond.push({ LocationId: { $in: facultyLocationIds } });
            let facultyClassIds = await common.getFacultyClassIds(req.token.FacultyId);
            let facultySubjectIds = await common.getFacultySubjectIds(req.token.FacultyId);
            attendanceCond.push({
                $or: [
                    {
                        // class and subject assigned
                        $and: [
                            {
                                ClassId: {
                                    $in: facultyClassIds,
                                },
                            },
                            {
                                SubjectId: {
                                    $in: facultySubjectIds,
                                },
                            },
                        ],
                    },
                    // class of class-teacher
                    {
                        ClassId: req.token.ClassTeacherOfClassId,
                    },
                ],
            });
        }
        // if student login
        else if (req.token.UserRoleId == enums.UserRole.Student.value) {
            matchCond.UserId = req.token.ParentId ? req.token.StudentUserId : req.token.UserId;
        }

        // set date filters
        if (req.body.customFilters.DateFilterType == con.DATE_FILTER_TYPE_DATE) {
            isAttendanceFilter = true;
            attendanceCond.push({
                Date: {
                    $and: [{ $gte: req.body.customFilters.StartDate }, { $lte: req.body.customFilters.EndDate }],
                },
            });
        } else if (req.body.customFilters.DateFilterType == con.DATE_FILTER_TYPE_PERIOD) {
            isAttendanceFilter = true;
            if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_TODAY) {
                attendanceCond.push({
                    Date: await common.getDate(),
                });
            } else if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_LAST_WEEK) {
                let weekStartDate = await common.addDaysSetHours(-7);
                let weekEndDate = await common.addDaysSetHours(-1);
                attendanceCond.push({
                    Date: {
                        $and: [{ $gte: weekStartDate }, { $lte: weekEndDate }],
                    },
                });
            } else if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_LAST_15_DAYS) {
                let weekStartDate = await common.addDaysSetHours(-15);
                let weekEndDate = await common.addDaysSetHours(-1);
                attendanceCond.push({
                    Date: {
                        $and: [{ $gte: weekStartDate }, { $lte: weekEndDate }],
                    },
                });
            } else if (req.body.customFilters.DatePeriod == con.DATE_PERIOD_LAST_MONTH) {
                let weekStartDate = await common.addDaysSetHours(-30);
                let weekEndDate = await common.addDaysSetHours(-1);
                attendanceCond.push({
                    Date: {
                        $and: [{ $gte: weekStartDate }, { $lte: weekEndDate }],
                    },
                });
            }
        }

        if (req.body.customFilters.Status) {
            matchCond.Status = { $in: req.body.customFilters.Status };
        }
        if (req.body.customFilters.UserId) {
            matchCond.UserId = req.body.customFilters.UserId;
        }

        if (req.body.customFilters.Date) {
            isAttendanceFilter = true;
            attendanceCond.push({ Date: req.body.customFilters.Date });
        }
        if (req.body.customFilters.ClassId) {
            isAttendanceFilter = true;
            attendanceCond.push({ ClassId: req.body.customFilters.ClassId });
        }
        if (req.body.customFilters.LocationId) {
            isAttendanceFilter = true;
            attendanceCond.push({ LocationId: req.body.customFilters.LocationId });
        }
        if (req.body.customFilters.SectionId) {
            isAttendanceFilter = true;
            attendanceCond.push({ SectionId: req.body.customFilters.SectionId });
        }
        if (req.body.customFilters.SubjectId) {
            isAttendanceFilter = true;
            attendanceCond.push({ SubjectId: req.body.customFilters.SubjectId });
        }
        if (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds > 0) {
            let dbBoardStudents = await db.Student.findAll({
                where: {
                    IsDeleted: false,
                    IsStudentLeft: false,
                    BoardId: { $in: req.body.customFilters.BoardIds },
                },
                attributes: ['UserId'],
            });
            matchCond.UserId = { $in: dbBoardStudents.map((e) => e.UserId) };
        }

        if (req.body.customFilters.AttendanceStatusId) {
            isAttendanceFilter = true;
            matchCond.AttendanceStatusId = req.body.customFilters.AttendanceStatusId;
        }



        const modelIncludes = [
            {
                model: db.User,
                as: 'UserIdData',
                attributes: [
                    'Id',
                    'FirstName',
                    'LastName',
                ],
            },
            {
                model: db.AttendanceStatus,
                attributes: [
                    'Id',
                    'Name'
                ],
            },
            {
                model: db.Attendance,
                as: 'AttendanceIdData',
                attributes: [
                    'Id',
                    'Date',
                    'DayCategory'
                ],
                required: isAttendanceFilter,
                where: attendanceCond,
                include: [
                    {
                        model: db.Class,
                        as: 'ClassIdData',
                        attributes: [
                            'Id',
                            'Name'
                        ],
                    },
                    {
                        model: db.Subject,
                        as: 'SubjectIdData',
                        attributes: [
                            'Id',
                            'Name'
                        ],
                    },
                    {
                        model: db.Section,
                        as: 'SectionIdData',
                        attributes: [
                            'Id',
                            'Name'
                        ],
                    },
                    {
                        model: db.Location,
                        attributes: [
                            'Id',
                            'Name'
                        ],
                    },
                ],
            },
        ];

        const columnOptions = {};

        // Custom attributes from associations
        const attributes = {
            // 'AttendanceId',

            // include: [
            // [Sequelize.literal('UserIdData.FirstName'), 'FirstName'],
            // [Sequelize.literal('UserIdData.LastName'), 'LastName'],
            // [Sequelize.col('AttendanceIdData.Date'), 'Date'],
            // [Sequelize.col('AttendanceIdData.DayCategory'), 'DayCategory'],
            // [Sequelize.col('AttendanceIdData.ClassIdData.Name'), 'ClassName'],
            // [Sequelize.col('AttendanceIdData.SectionIdData.Name'), 'SectionName'],
            // [Sequelize.col('AttendanceIdData.SubjectIdData.Name'), 'SubjectName'],
            // [Sequelize.col('AttendanceIdData.Location.Name'), 'LocationName'],
            // [Sequelize.col('AttendanceStatus.Name'), 'AttendanceStatusName'],
            // ],
        };

        // set sort filters

        if (req.body?.sort?.length == 0) {
            req.body.state.sort = [
                {
                    dir: "DESC",
                    field: "Date"
                }
            ]
        }

        // Generate devExtremeFilters response
        const responseObj = await devExtremeFilters.devExtremeFilters(
            req.body,
            db.AttendanceUserStatusMapping.name,
            modelIncludes,
            columnOptions,
            attributes,
            null,
            null
        );

        let dbAttendance = await db.AttendanceUserStatusMapping.findAll({
            where: {
                $and: [matchCond],
                ...responseObj.dxCondition,
            },
            include: responseObj.include,
            attributes: responseObj.attributes,
            order: responseObj.order,
            group: responseObj.group,
            offset: responseObj.offset,
            limit: responseObj.limit,
            subQuery: false
        });


        let attendanceCount = await db.AttendanceUserStatusMapping.count({
            where: {
                $and: [matchCond],
                ...responseObj.dxCondition,

            },
            include: responseObj.includeWithoutAttributes,

        });

        // get attendacne board mapping data
        let dbAttBoardMappingData = await db.AttendanceBoardMapping.findAll({
            where: {
                AttendanceId: { $in: dbAttendance.map((e) => e.AttendanceId) },
            },
            include: [
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Board.Name'), 'BoardName']],
            },
        });

        // set board data
        dbAttendance.forEach((data) => {
            if (data.dataValues.Date) {
                data.dataValues.Date =
                    data.dataValues.Date.substring(8, 11) +
                    '-' +
                    data.dataValues.Date.substring(5, 8) +
                    data.dataValues.Date.substring(0, 4);
            }
            // if (data.dataValues.Status) {
            //     data.dataValues.StatusName = enums.AttendanceStatus.enums.find(e => e.value == data.dataValues.Status).key.replace(/([A-Z])/g, ' $1').trim()
            // }
            data.dataValues.BoardIds = dbAttBoardMappingData.filter((e) => e.AttendanceId == data.AttendanceId).map((e) => e.BoardId);
            data.dataValues.BoardNames = dbAttBoardMappingData
                .filter((e) => e.AttendanceId == data.AttendanceId)
                .map((e) => e.dataValues.BoardName)
                .join(', ');
        });

        if (req.body.group) {
            dbAttendance = await devExtremeFilters.formattingGroupedData(req.body.group, dbAttendance);
        }

        auditLog.addAuditLogs(
            AuditModules.Attendance,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // save grid filters
        common.saveGridFilters(con.GRID_ATTENDANCE, req.body, req.token.UserId);

        return res.json({
            data: dbAttendance,
            total: attendanceCount,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};