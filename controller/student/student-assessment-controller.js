const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const _ = require('lodash');
const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller');
const AuditModules = require('../../constants/AuditModules.js');

// get all student assessment filter wise
exports.GetAllStudentAssessment = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let currentPeriodData = [];
        let previousPeriodData = [];

        // if assessment type is overall, then set start date doesn't matter
        if (req.body.Type == enums.StudentAssessmentType.Overall.value) {
            req.body.CurrentPeriodFrom = await common.addDaysSetHours(-1000);
            req.body.PreviousPeriodFrom = await common.addDaysSetHours(-1000);
        }

        let responseData = await db.sequelize.query(
            'Exec SP_GetStudentAssessment :BranchId, :AcademicYearId, :CurrentPeriodFrom, :CurrentPeriodTo, :PreviousPeriodFrom, :PreviousPeriodTo, :LocationIds, :BoardIds, :ClassId, :SectionIds, :SubjectIds',
            {
                replacements: {
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                    CurrentPeriodFrom: req.body.CurrentPeriodFrom,
                    CurrentPeriodTo: req.body.CurrentPeriodTo,
                    PreviousPeriodFrom: req.body.PreviousPeriodFrom,
                    PreviousPeriodTo: req.body.PreviousPeriodTo,
                    LocationIds: req.body.LocationIds.length > 0 ? req.body.LocationIds.join(',') : null,
                    BoardIds: req.body.BoardIds.length > 0 ? req.body.BoardIds.join(',') : null,
                    ClassId: req.body.ClassId,
                    SectionIds: req.body.SectionIds.length > 0 ? req.body.SectionIds.join(',') : null,
                    SubjectIds: req.body.SubjectIds.length > 0 ? req.body.SubjectIds.join(',') : null,
                },
                type: Sequelize.QueryTypes.SELECT,
            }
        );

        responseData.forEach((data) => {
            if (['Attendance', 'Assignment', 'ExamMark'].includes(data.TableModule)) {
                let date = new Date(data.Date);
                if (date >= new Date(req.body.CurrentPeriodFrom) && date <= new Date(req.body.CurrentPeriodTo))
                    currentPeriodData.push(data);
                if (date >= new Date(req.body.PreviousPeriodFrom) && date <= new Date(req.body.PreviousPeriodTo))
                    previousPeriodData.push(data);
            }
        });

        currentPeriodData = await getAssessmentByPeriod(currentPeriodData);
        previousPeriodData = await getAssessmentByPeriod(previousPeriodData);

        // get section and subjects of student
        let dbStudentSubject = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: currentPeriodData.map((e) => e.StudentAcademicYearMappingId) },
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
            },
        });
        let dbStudentSection = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: currentPeriodData.map((e) => e.StudentAcademicYearMappingId) },
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'SectionName']],
            },
        });

        let dbStudentAcademicYearData = await db.StudentAcademicYearMapping.findAll({
            where: {
                Id: { $in: currentPeriodData.map((e) => e.StudentAcademicYearMappingId) },
            },
            include: [
                {
                    model: db.Class,
                    attributes: [],
                },
                {
                    model: db.Location,
                    attributes: [],
                },
                {
                    model: db.Student,
                    attributes: [],
                    include: [
                        {
                            model: db.Board,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.literal('Class.Name'), 'ClassName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                    [Sequelize.col('Student.Board.Name'), 'BoardName'],
                ],
            },
        });

        // calculate delta
        currentPeriodData.forEach((data, ind) => {
            let stuSubjectNames = dbStudentSubject
                .filter((e) => e.StudentAcademicYearMappingId == data.StudentAcademicYearMappingId)
                .map((e) => e.dataValues.SubjectName)
                .filter((e) => e)
                .join(', ');
            let stuSectionNames = dbStudentSection
                .filter((e) => e.StudentAcademicYearMappingId == data.StudentAcademicYearMappingId)
                .map((e) => e.dataValues.SectionName)
                .filter((e) => e)
                .join(', ');
            let className = dbStudentAcademicYearData.find((e) => e.Id == data.StudentAcademicYearMappingId).dataValues.ClassName;
            let locationName = dbStudentAcademicYearData.find((e) => e.Id == data.StudentAcademicYearMappingId).dataValues.LocationName;
            let boardName = dbStudentAcademicYearData.find((e) => e.Id == data.StudentAcademicYearMappingId).dataValues.BoardName;
            let previousAssessment = previousPeriodData.find((e) => e.StudentAcademicYearMappingId == data.StudentAcademicYearMappingId);
            currentPeriodData[ind] = {
                Delta: previousAssessment && data.Rank ? previousAssessment.Rank - data.Rank : null,
                'CP Rank': data.Rank,
                'PP Rank': previousAssessment ? previousAssessment['Rank'] : null,
                'Student Name': data['Student Name'],
                'Enrolment No': data['Enrolment No'],
                Class: className,
                Location: locationName,
                Board: boardName,
                'Subject(s)': stuSubjectNames,
                'Section(s)': stuSectionNames,
                School: data['School'],
                'CP AllScore': parseFloat(data['AllScore']).toFixed(1),
                'PP AllScore': previousAssessment ? parseFloat(previousAssessment['AllScore']).toFixed(1) : null,
            };
            // Object.keys(data)
            //     .filter(
            //         (e) =>
            //             !['Delta', 'Rank', 'Student Name', 'Enrolment No', 'School', 'AllScore', 'StudentAcademicYearMappingId'].includes(e)
            //     )
            //     .forEach((field) => {
            //         currentPeriodData[ind][field + ' CP'] = parseFloat(data[field]).toFixed(1);
            //         currentPeriodData[ind][field + ' PP'] =
            //             previousAssessment && previousAssessment[field] ? parseFloat(previousAssessment[field]).toFixed(1) : null;
            //     });
            Object.keys(data)
                .filter(
                    (e) =>
                        !['Delta', 'Rank', 'Student Name', 'Enrolment No', 'School', 'AllScore', 'StudentAcademicYearMappingId'].includes(e)
                )
                .forEach((field) => {
                    let cpValue = data[field] !== undefined && data[field] !== null ? data[field] : null;
                    let ppValue =
                        previousAssessment && previousAssessment[field] !== undefined && previousAssessment[field] !== null
                            ? previousAssessment[field]
                            : null;

                    // Check if value is a valid number (excluding strings)
                    if (typeof cpValue === 'number' && !isNaN(cpValue)) {
                        cpValue = parseFloat(cpValue).toFixed(1);
                    }

                    if (typeof ppValue === 'number' && !isNaN(ppValue)) {
                        ppValue = parseFloat(ppValue).toFixed(1);
                    }

                    // Assign values correctly, preserving date format
                    currentPeriodData[ind][field + ' CP'] = cpValue;
                    currentPeriodData[ind][field + ' PP'] = ppValue;
                });
        });

        // sort by rank
        currentPeriodData = currentPeriodData.sort((a, b) => {
            if (a['CP Rank'] === null) {
                return 1;
            }
            if (b['CP Rank'] === null) {
                return -1;
            }
            if (a['CP Rank'] === b['CP Rank']) {
                return 0;
            }
            return a['CP Rank'] < b['CP Rank'] ? -1 : 1;
        });

        auditLog.addAuditLogs(
            AuditModules.StudentAssessment,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body,
            null,
            false
        );
        return res.json({
            data: currentPeriodData,
        });

        async function getAssessmentByPeriod(data) {
            let assessmentData = [];

            // get setting data
            let dbSetting = await db.Setting.findAll();
            // differentiate tables return from Stored Procedure
            data = _.mapValues(_.groupBy(data, 'TableModule'), (obj) => obj.map((ele) => _.omit(ele, 'TableModule')));

            data.ExamMark = data.ExamMark ?? [];
            data.Assignment = data.Assignment ?? [];
            data.Attendance = data.Attendance ?? [];

            // get assignment status
            let assignmentStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_ASSIGNMENT);

            // calculate percentage in each entity
            data.ExamMark.forEach(async (examMark) => {
                examMark.AssessmentInPercentage =
                    examMark.AchievedMarks || examMark.AchievedMarks == 0 ? (100 * examMark.AchievedMarks) / examMark.TotalMarks : null;
            });
            data.Assignment.forEach(async (assignment) => {
                if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_SUBMITTED).StatusId
                )
                    assignment.AssessmentInPercentage = 100;
                else if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_IMPROPER).StatusId
                )
                    assignment.AssessmentInPercentage = 75;
                else if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_SUBMITTED_BUT_NOT_COMPLETE).StatusId
                )
                    assignment.AssessmentInPercentage = 50;
                else if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_SUBMITTED_WITH_DOUBTS).StatusId
                )
                    assignment.AssessmentInPercentage = 50;
                else if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_NOT_SUBMITTED).StatusId
                )
                    assignment.AssessmentInPercentage = 0;
                else assignment.AssessmentInPercentage = 0;
            });
            data.Attendance.forEach(async (attendance) => {
                if (attendance.Status == enums.AttendanceStatus.Present.value) attendance.AssessmentInPercentage = 100;
                else if (attendance.Status == enums.AttendanceStatus.PresentButNotAttentive.value) attendance.AssessmentInPercentage = 75;
                else if (attendance.Status == enums.AttendanceStatus.VideoOff.value) attendance.AssessmentInPercentage = 50;
                else if (attendance.Status == enums.AttendanceStatus.Absent.value) attendance.AssessmentInPercentage = 0;
                else attendance.AssessmentInPercentage = 0;
            });

            // group by with student and subject
            data.ExamMark = groupBy(
                data.ExamMark,
                function (item) {
                    return [
                        item.StudentAcademicYearMappingId,
                        item.SubjectId,
                        item.StudentName,
                        item.EnrolmentNo,
                        item.StudentCreatedOn,
                        item.SchoolName,
                        item.SubjectName,
                    ];
                },
                'ExamAssessment'
            );
            data.Assignment = groupBy(
                data.Assignment,
                function (item) {
                    return [
                        item.StudentAcademicYearMappingId,
                        item.SubjectId,
                        item.StudentName,
                        item.EnrolmentNo,
                        item.StudentCreatedOn,
                        item.SchoolName,
                        item.SubjectName,
                    ];
                },
                'AssignmentAssessment'
            );
            data.Attendance = groupBy(
                data.Attendance,
                function (item) {
                    return [
                        item.StudentAcademicYearMappingId,
                        item.SubjectId,
                        item.StudentName,
                        item.EnrolmentNo,
                        item.StudentCreatedOn,
                        item.SchoolName,
                        item.SubjectName,
                    ];
                },
                'AttendanceAssessment'
            );

            // group by with student
            let tempAssessmentData = [...data.ExamMark, ...data.Assignment, ...data.Attendance];
            tempAssessmentData = _.groupBy(tempAssessmentData, 'StudentAcademicYearMappingId');

            // foreach on group by data
            for (let j = 0; j < Object.keys(tempAssessmentData).length; j++) {
                let subjectAssessment = [];

                // group by subject
                let subjectGroupByData = _.groupBy(tempAssessmentData[Object.keys(tempAssessmentData)[j]], 'SubjectId');

                // for loop on group by data
                for (let i = 0; i < Object.keys(subjectGroupByData).length; i++) {
                    let assList = {
                        ExamAssessment: [],
                        AssignmentAssessment: [],
                        AttendanceAssessment: [],
                    };

                    // foreach on each subject's assessment data, merge same type of assessments
                    subjectGroupByData[Object.keys(subjectGroupByData)[i]].forEach((assessment) => {
                        assessment.ExamAssessment = assessment.ExamAssessment ?? [];
                        assessment.AssignmentAssessment = assessment.AssignmentAssessment ?? [];
                        assessment.AttendanceAssessment = assessment.AttendanceAssessment ?? [];
                        assList.ExamAssessment = [...assList.ExamAssessment, ...assessment.ExamAssessment];
                        assList.AssignmentAssessment = [...assList.AssignmentAssessment, ...assessment.AssignmentAssessment];
                        assList.AttendanceAssessment = [...assList.AttendanceAssessment, ...assessment.AttendanceAssessment];
                    });

                    // creating subject('s all assessment) wise object to set it under specific student
                    let subAssignmentObj = {
                        SubjectId: subjectGroupByData[Object.keys(subjectGroupByData)[i]][0]['SubjectId'],
                        SubjectName: subjectGroupByData[Object.keys(subjectGroupByData)[i]][0]['SubjectName'],
                        // AssessmentData: assList,
                        ExamAssessmentInPercentage:
                            assList.ExamAssessment.filter((e) => e.AssessmentInPercentage != null).length > 0
                                ? assList.ExamAssessment.filter((e) => e.AssessmentInPercentage != null).reduce(
                                      (total, next) => total + next.AssessmentInPercentage,
                                      0
                                  ) / assList.ExamAssessment.filter((e) => e.AssessmentInPercentage != null).length
                                : 100,
                        AssignmentAssessmentInPercentage:
                            assList.AssignmentAssessment.filter((e) => e.AssessmentInPercentage != null).length > 0
                                ? assList.AssignmentAssessment.filter((e) => e.AssessmentInPercentage != null).reduce(
                                      (total, next) => total + next.AssessmentInPercentage,
                                      0
                                  ) / assList.AssignmentAssessment.filter((e) => e.AssessmentInPercentage != null).length
                                : 100,
                        AttendanceAssessmentInPercentage:
                            assList.AttendanceAssessment.filter((e) => e.AssessmentInPercentage != null).length > 0
                                ? assList.AttendanceAssessment.filter((e) => e.AssessmentInPercentage != null).reduce(
                                      (total, next) => total + next.AssessmentInPercentage,
                                      0
                                  ) / assList.AttendanceAssessment.filter((e) => e.AssessmentInPercentage != null).length
                                : 100,
                    };

                    // calculate overall subject assessment in percentage
                    let dbExamAssessmentPercentage = await common.getPercentage(
                        Number(dbSetting.find((e) => e.EntityName == con.SETTING_AssessmentExamPercentage).EntityValue),
                        subAssignmentObj.ExamAssessmentInPercentage
                    );
                    let dbAssignmentAssessmentPercentage = await common.getPercentage(
                        Number(dbSetting.find((e) => e.EntityName == con.SETTING_AssessmentAssignmentPercentage).EntityValue),
                        subAssignmentObj.AssignmentAssessmentInPercentage
                    );
                    let dbAttendanceAssessmentPercentage = await common.getPercentage(
                        Number(dbSetting.find((e) => e.EntityName == con.SETTING_AssessmentAttendancePercentage).EntityValue),
                        subAssignmentObj.AttendanceAssessmentInPercentage
                    );

                    subAssignmentObj.SubjectAssessmentInPercentage =
                        dbExamAssessmentPercentage + dbAssignmentAssessmentPercentage + dbAttendanceAssessmentPercentage;
                    subjectAssessment.push(subAssignmentObj);
                }

                // creating root level array object(student wise)
                let stuAssessmentObj = {
                    StudentAcademicYearMappingId: tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['StudentAcademicYearMappingId'],
                    'Student Name': tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['StudentName'],
                    'Enrolment No': tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['EnrolmentNo'],
                    StudentCreatedOn: tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['StudentCreatedOn'],
                    School: tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['SchoolName'],
                    // SubjectAssessment: subjectAssessment,
                    AllScore:
                        subjectAssessment.length > 0
                            ? parseFloat(
                                  subjectAssessment.reduce((total, next) => total + next.SubjectAssessmentInPercentage, 0) /
                                      subjectAssessment.length
                              ).toFixed(1)
                            : 0,
                };
                subjectAssessment.forEach((subData) => {
                    stuAssessmentObj[subData.SubjectName + ' Score'] = subData.SubjectAssessmentInPercentage;
                });
                subjectAssessment.forEach((subData) => {
                    stuAssessmentObj[subData.SubjectName + ' Exam Score'] = subData.ExamAssessmentInPercentage;
                    stuAssessmentObj[subData.SubjectName + ' Assignment Score'] = subData.AssignmentAssessmentInPercentage;
                    stuAssessmentObj[subData.SubjectName + ' Attendance Score'] = subData.AttendanceAssessmentInPercentage;
                });
                assessmentData.push(stuAssessmentObj);
            }

            // sort by Student Assessment Percentage
            assessmentData = _.orderBy(assessmentData, ['AllScore'], ['desc']);

            // assign rank to each student by assessment
            let lastRank = 0;
            let dateToNonCosiderStudent = await common.addDaysSetHours(
                -Number(dbSetting.find((e) => e.EntityName == con.SETTING_StudentNonConsiderationPeriodForReportInDays)?.EntityValue)
            );
            assessmentData.forEach((data, ind) => {
                if (data.StudentCreatedOn >= dateToNonCosiderStudent) {
                    assessmentData[ind] = { Rank: null, ...data };
                } else {
                    if (ind == 0) {
                        lastRank += 1;
                        assessmentData[ind] = { Rank: lastRank, ...data };
                    } else {
                        if (data['AllScore'] < assessmentData[ind - 1]['AllScore']) {
                            lastRank += 1;
                            assessmentData[ind] = { Rank: lastRank, ...data };
                        } else if (data['AllScore'] == assessmentData[ind - 1]['AllScore'])
                            assessmentData[ind] = { Rank: lastRank, ...data };
                    }
                }
            });
            return assessmentData;
        }

        function groupBy(array, f, keyName) {
            let groups = {};
            let groupByKeyArray = [];
            array.forEach(function (o) {
                var group = JSON.stringify(f(o));
                groups[group] = groups[group] || [];
                groups[group].push(o);
            });
            let arrayGrouped = Object.keys(groups).map(function (group) {
                return groups[group];
            });
            arrayGrouped.forEach((data) => {
                let obj = {};
                obj.StudentAcademicYearMappingId = data[0].StudentAcademicYearMappingId;
                obj.SubjectId = data[0].SubjectId;
                obj.StudentName = data[0].StudentName;
                obj.EnrolmentNo = data[0].EnrolmentNo;
                obj.StudentCreatedOn = data[0].StudentCreatedOn;
                obj.SchoolName = data[0].SchoolName;
                obj.SubjectName = data[0].SubjectName;
                obj[keyName] = data;
                // obj.AssessmentData = data
                groupByKeyArray.push(obj);
            });
            return groupByKeyArray;
        }
    } catch (error) {
        common.throwException(error, res);
    }
};

// get individual student assessment filter wise
exports.GetIndividualStudentAssessment = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            raw: true,
        });

        let currentPeriodData = [];
        let previousPeriodData = [];

        // if assessment type is overall, then set start date doesn't matter
        // if (req.body.Type == enums.StudentAssessmentType.Overall.value) {
        // req.body.CurrentPeriodFrom = await common.addDaysSetHours(-1000)
        // req.body.PreviousPeriodFrom = await common.addDaysSetHours(-1000)
        // req.body.CurrentPeriodTo = await common.addDaysSetHours(10000)
        // req.body.PreviousPeriodTo = await common.addDaysSetHours(10000)
        // }

        // set default previous period dates
        if (!req.body.PreviousPeriodFrom) {
            req.body.PreviousPeriodFrom = new Date('01-01-2000');
        }
        if (!req.body.PreviousPeriodTo) {
            req.body.PreviousPeriodTo = new Date('01-01-2000');
        }

        let responseData = await db.sequelize.query(
            'Exec SP_GetStudentIndividualAssessment :BranchId, :AcademicYearId, :CurrentPeriodFrom, :CurrentPeriodTo, :PreviousPeriodFrom, :PreviousPeriodTo, :BoardIds, :ClassId, :SubjectIds, :StudentAcademicYearMappingId',
            {
                replacements: {
                    BranchId: Number(req.token.BranchId),
                    AcademicYearId: Number(req.token.AcademicYearId),
                    CurrentPeriodFrom: req.body.CurrentPeriodFrom,
                    CurrentPeriodTo: req.body.CurrentPeriodTo,
                    PreviousPeriodFrom: req.body.PreviousPeriodFrom,
                    PreviousPeriodTo: req.body.PreviousPeriodTo,
                    // LocationIds: req.body.LocationIds.length > 0 ? req.body.LocationIds.join(',') : null,
                    BoardIds: req.body.BoardIds.length > 0 ? req.body.BoardIds.join(',') : null,
                    ClassId: req.body.ClassId,
                    SubjectIds: req.body.SubjectIds.length > 0 ? req.body.SubjectIds.join(',') : null,
                    StudentAcademicYearMappingId: req.body.StudentAcademicYearMappingId ? req.body.StudentAcademicYearMappingId : null,
                    // SectionIds: req.body.SectionIds.length > 0 ? req.body.SectionIds.join(',') : null,
                    // SubjectIds: req.body.SubjectIds.length > 0 ? req.body.SubjectIds.join(',') : null,
                },
                type: Sequelize.QueryTypes.SELECT,
            }
        );

        responseData.forEach((data) => {
            if (['Attendance', 'Assignment', 'ExamMark'].includes(data.TableModule)) {
                let date = new Date(data.Date);
                if (date >= new Date(req.body.CurrentPeriodFrom) && date <= new Date(req.body.CurrentPeriodTo))
                    currentPeriodData.push(data);
                if (date >= new Date(req.body.PreviousPeriodFrom) && date <= new Date(req.body.PreviousPeriodTo))
                    previousPeriodData.push(data);
            }
        });

        const dbAttendanceStatus = await db.AttendanceStatus.findAll({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            raw: true,
        });

        const presentStatus = dbAttendanceStatus.find((i) => i.Name.toLowerCase() === 'present');
        const absentStatus = dbAttendanceStatus.find((i) => i.Name.toLowerCase() === 'absent');
        const videoOffStatus = dbAttendanceStatus.find((i) => i.Name.toLowerCase() === 'present');
        const onLeaveStatus = dbAttendanceStatus.find((i) => i.Name.toLowerCase() === 'on leave');
        const notAttentiveStatus = dbAttendanceStatus.find((i) => i.Name.toLowerCase() === 'present but no attentive');

        currentPeriodData = await getAssessmentByPeriod(true, currentPeriodData, req.body.StudentAcademicYearMappingId, res);
        previousPeriodData = await getAssessmentByPeriod(false, previousPeriodData, req.body.StudentAcademicYearMappingId, res);

        // calculate delta
        currentPeriodData.forEach((data, ind) => {
            let previousAssessment = previousPeriodData.find((e) => e.StudentAcademicYearMappingId == data.StudentAcademicYearMappingId);
            data.Delta = previousAssessment && data.Rank ? previousAssessment.Rank - data.Rank : null;
            data.SubjectAssessment.forEach((sub) => {
                let prevSub = previousAssessment ? previousAssessment.SubjectAssessment.find((e) => e.SubjectId == sub.SubjectId) : null;
                sub.Delta = prevSub ? prevSub.Rank - sub.Rank : 0;
            });
        });

        // sort by rank
        currentPeriodData = currentPeriodData.sort((a, b) => {
            if (a['Rank'] === null) {
                return 1;
            }
            if (b['Rank'] === null) {
                return -1;
            }
            if (a['Rank'] === b['Rank']) {
                return 0;
            }
            return a['Rank'] < b['Rank'] ? -1 : 1;
        });

        // set reponsedata
        let response = currentPeriodData.find((e) => e.StudentAcademicYearMappingId == req.body.StudentAcademicYearMappingId);
        response.TotalStudent = currentPeriodData.length;
        response.AllScore = parseFloat(response.AllScore).toFixed(1);
        response.SubjectAssessment.forEach((sub) => {
            sub.AssignmentAssessmentInPercentage =
                sub.AssignmentAssessmentInPercentage != null ? parseFloat(sub.AssignmentAssessmentInPercentage).toFixed(1) : '-';
            sub.AttendanceAssessmentInPercentage =
                sub.AttendanceAssessmentInPercentage != null ? parseFloat(sub.AttendanceAssessmentInPercentage).toFixed(1) : '-';
            sub.ExamAssessmentInPercentage =
                sub.ExamAssessmentInPercentage != null ? parseFloat(sub.ExamAssessmentInPercentage).toFixed(1) : '-';
            sub.SubjectAssessmentInPercentage =
                sub.SubjectAssessmentInPercentage != null ? parseFloat(sub.SubjectAssessmentInPercentage).toFixed(1) : '-';
        });

        // get class and board name
        let dbStudentAcademicYearSubjectMapping = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: response.StudentAcademicYearMappingId,
            },
            include: [
                {
                    model: db.Student,
                    attributes: ['Id'],
                    include: [
                        {
                            model: db.Board,
                            attributes: ['Id'],
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: ['Id'],
                },
                {
                    model: db.Location,
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.Board.Name'), 'BoardName'],
                    [Sequelize.col('Location.Name'), 'LocationName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                ],
            },
        });

        response.InstituteLogo = dbInstitute.Logo ?? null;
        response.ClassName = dbStudentAcademicYearSubjectMapping.dataValues.ClassName;
        response.BoardName = dbStudentAcademicYearSubjectMapping.dataValues.BoardName;
        response.LocationName = dbStudentAcademicYearSubjectMapping.dataValues.LocationName;

        auditLog.addAuditLogs(
            AuditModules.StudentAssessment,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body,
            null,
            false
        );
        return res.json({
            data: response,
        });

        async function getAssessmentByPeriod(isCurrentPeriod, data, stuAcaYearMappingId, res) {
            let assessmentData = [];

            // get setting data
            let dbSetting = await db.Setting.findAll();
            let dateToNonCosiderStudent = await common.addDaysSetHours(
                -Number(dbSetting.find((e) => e.EntityName == con.SETTING_StudentNonConsiderationPeriodForReportInDays)?.EntityValue)
            );
            // differentiate tables return from Stored Procedure
            data = _.mapValues(_.groupBy(data, 'TableModule'), (obj) => obj.map((ele) => _.omit(ele, 'TableModule')));

            data.ExamMark = data.ExamMark ?? [];
            data.Assignment = data.Assignment ?? [];
            data.Attendance = data.Attendance ?? [];

            // get assignment status
            let assignmentStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_ASSIGNMENT);

            // calculate percentage in each entity
            data.ExamMark.forEach(async (examMark) => {
                examMark.AssessmentInPercentage =
                    examMark.AchievedMarks || examMark.AchievedMarks == 0 ? (100 * examMark.AchievedMarks) / examMark.TotalMarks : null;
            });
            data.Assignment.forEach(async (assignment) => {
                if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_SUBMITTED).StatusId
                )
                    assignment.AssessmentInPercentage = 100;
                else if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_IMPROPER).StatusId
                )
                    assignment.AssessmentInPercentage = 75;
                else if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_SUBMITTED_BUT_NOT_COMPLETE).StatusId
                )
                    assignment.AssessmentInPercentage = 50;
                else if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_SUBMITTED_WITH_DOUBTS).StatusId
                )
                    assignment.AssessmentInPercentage = 75;
                else if (
                    assignment.WorkFlowStatusId ==
                    assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_NOT_SUBMITTED).StatusId
                )
                    assignment.AssessmentInPercentage = 0;
                else assignment.AssessmentInPercentage = 0;
            });
            // data.Attendance.forEach(async (attendance) => {
            //     if (attendance.Status == enums.AttendanceStatus.Present.value)
            //         attendance.AssessmentInPercentage = 100
            //     else if (attendance.Status == enums.AttendanceStatus.PresentButNotAttentive.value)
            //         attendance.AssessmentInPercentage = 75
            //     else if (attendance.Status == enums.AttendanceStatus.VideoOff.value)
            //         attendance.AssessmentInPercentage = 50
            //     else if (attendance.Status == enums.AttendanceStatus.Absent.value)
            //         attendance.AssessmentInPercentage = 0
            //     else
            //         attendance.AssessmentInPercentage = 0
            // })

            data.Attendance.forEach(async (attendance) => {
                if (attendance.AttendanceStatusId == presentStatus?.Id) attendance.AssessmentInPercentage = 100;
                else if (attendance.AttendanceStatusId == notAttentiveStatus?.Id) attendance.AssessmentInPercentage = 75;
                else if (attendance.AttendanceStatusId == videoOffStatus?.Id) attendance.AssessmentInPercentage = 50;
                else if (attendance.AttendanceStatusId == absentStatus?.Id) attendance.AssessmentInPercentage = 0;
                else attendance.AssessmentInPercentage = 0;
            });

            // group by with student and subject
            data.ExamMark = groupBy(
                data.ExamMark,
                function (item) {
                    return [
                        item.StudentAcademicYearMappingId,
                        item.SubjectId,
                        item.StudentName,
                        item.EnrolmentNo,
                        item.StudentCreatedOn,
                        item.SchoolName,
                        item.SubjectName,
                    ];
                },
                'ExamAssessment'
            );
            data.Assignment = groupBy(
                data.Assignment,
                function (item) {
                    return [
                        item.StudentAcademicYearMappingId,
                        item.SubjectId,
                        item.StudentName,
                        item.EnrolmentNo,
                        item.StudentCreatedOn,
                        item.SchoolName,
                        item.SubjectName,
                    ];
                },
                'AssignmentAssessment'
            );
            data.Attendance = groupBy(
                data.Attendance,
                function (item) {
                    return [
                        item.StudentAcademicYearMappingId,
                        item.SubjectId,
                        item.StudentName,
                        item.EnrolmentNo,
                        item.StudentCreatedOn,
                        item.SchoolName,
                        item.SubjectName,
                    ];
                },
                'AttendanceAssessment'
            );

            // group by with student
            let tempAssessmentData = [...data.ExamMark, ...data.Assignment, ...data.Attendance];
            tempAssessmentData = _.groupBy(tempAssessmentData, 'StudentAcademicYearMappingId');

            // foreach on group by data
            for (let j = 0; j < Object.keys(tempAssessmentData).length; j++) {
                let subjectAssessment = [];

                // group by subject
                let subjectGroupByData = _.groupBy(tempAssessmentData[Object.keys(tempAssessmentData)[j]], 'SubjectId');

                // for loop on group by data
                for (let i = 0; i < Object.keys(subjectGroupByData).length; i++) {
                    let assList = {
                        ExamAssessment: [],
                        AssignmentAssessment: [],
                        AttendanceAssessment: [],
                    };

                    // foreach on each subject's assessment data, merge same type of assessments
                    subjectGroupByData[Object.keys(subjectGroupByData)[i]].forEach((assessment) => {
                        assessment.ExamAssessment = assessment.ExamAssessment ?? [];
                        assessment.AssignmentAssessment = assessment.AssignmentAssessment ?? [];
                        assessment.AttendanceAssessment = assessment.AttendanceAssessment ?? [];
                        assList.ExamAssessment = [...assList.ExamAssessment, ...assessment.ExamAssessment];
                        assList.AssignmentAssessment = [...assList.AssignmentAssessment, ...assessment.AssignmentAssessment];
                        assList.AttendanceAssessment = [...assList.AttendanceAssessment, ...assessment.AttendanceAssessment];
                    });

                    // creating subject('s all assessment) wise object to set it under specific student
                    let subAssignmentObj = {
                        SubjectId: subjectGroupByData[Object.keys(subjectGroupByData)[i]][0]['SubjectId'],
                        SubjectName: subjectGroupByData[Object.keys(subjectGroupByData)[i]][0]['SubjectName'],
                        // AssessmentData: assList,
                        ExamList: assList.ExamAssessment.sort((a, b) => {
                            let c = new Date(a.Date);
                            let d = new Date(b.Date);
                            if (d < c) {
                                return -1;
                            }
                            if (d > c) {
                                return 1;
                            }
                            return 0;
                        }),
                        NotSubmittedAssignmentNames: assList.AssignmentAssessment.filter(
                            (e) =>
                                e.WorkFlowStatusId ==
                                assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_NOT_SUBMITTED).StatusId
                        )
                            .map((e) => e.Title)
                            .join(', '),
                        DatesOfAbsentAttendance: assList.AttendanceAssessment.filter((e) => e.Status == enums.AttendanceStatus.Absent.value)
                            .map((e) => e.Date.substring(8, 10) + '-' + e.Date.substring(5, 7))
                            .join(', '),
                        ExamAssessmentInPercentage:
                            assList.ExamAssessment.filter((e) => e.AssessmentInPercentage != null).length > 0
                                ? assList.ExamAssessment.filter((e) => e.AssessmentInPercentage != null).reduce(
                                      (total, next) => total + next.AssessmentInPercentage,
                                      0
                                  ) / assList.ExamAssessment.filter((e) => e.AssessmentInPercentage != null).length
                                : 100,
                        AssignmentAssessmentInPercentage:
                            assList.AssignmentAssessment.filter((e) => e.AssessmentInPercentage != null).length > 0
                                ? assList.AssignmentAssessment.filter((e) => e.AssessmentInPercentage != null).reduce(
                                      (total, next) => total + next.AssessmentInPercentage,
                                      0
                                  ) / assList.AssignmentAssessment.filter((e) => e.AssessmentInPercentage != null).length
                                : 100,
                        AttendanceAssessmentInPercentage:
                            assList.AttendanceAssessment.filter((e) => e.AssessmentInPercentage != null).length > 0
                                ? assList.AttendanceAssessment.filter((e) => e.AssessmentInPercentage != null).reduce(
                                      (total, next) => total + next.AssessmentInPercentage,
                                      0
                                  ) / assList.AttendanceAssessment.filter((e) => e.AssessmentInPercentage != null).length
                                : 100,

                        // AttendanceStatusCount: {
                        //     PresentCount: assList.AttendanceAssessment.length > 0 ? assList.AttendanceAssessment.filter(e => e.
                        //         Status == enums.AttendanceStatus.Present.value).length : 0,
                        //     PresentButNotAttentiveCount: assList.AttendanceAssessment.length > 0 ? assList.AttendanceAssessment.filter(e => e.
                        //         Status == enums.AttendanceStatus.PresentButNotAttentive.value).length : 0,
                        //     VideoOffCount: assList.AttendanceAssessment.length > 0 ? assList.AttendanceAssessment.filter(e => e.
                        //         Status == enums.AttendanceStatus.VideoOff.value).length : 0,
                        //     AbsentCount: assList.AttendanceAssessment.length > 0 ? assList.AttendanceAssessment.filter(e => e.
                        //         Status == enums.AttendanceStatus.Absent.value).length : 0,
                        //     OnLeaveCount: assList.AttendanceAssessment.length > 0 ? assList.AttendanceAssessment.filter(e => e.
                        //         Status == enums.AttendanceStatus.OnLeave.value).length : 0,
                        // },

                        AttendanceStatusCount: {
                            PresentCount:
                                assList.AttendanceAssessment.length > 0 && presentStatus
                                    ? assList.AttendanceAssessment.filter((e) => e.AttendanceStatusId == presentStatus.Id).length
                                    : 0,
                            PresentButNotAttentiveCount:
                                assList.AttendanceAssessment.length > 0 && notAttentiveStatus
                                    ? assList.AttendanceAssessment.filter((e) => e.AttendanceStatusId == notAttentiveStatus.Id).length
                                    : 0,
                            VideoOffCount:
                                assList.AttendanceAssessment.length > 0 && videoOffStatus
                                    ? assList.AttendanceAssessment.filter((e) => e.AttendanceStatusId == videoOffStatus.Id).length
                                    : 0,
                            AbsentCount:
                                assList.AttendanceAssessment.length > 0 && absentStatus
                                    ? assList.AttendanceAssessment.filter((e) => e.AttendanceStatusId == absentStatus.Id).length
                                    : 0,
                            OnLeaveCount:
                                assList.AttendanceAssessment.length > 0 && onLeaveStatus
                                    ? assList.AttendanceAssessment.filter((e) => e.AttendanceStatusId == onLeaveStatus.Id).length
                                    : 0,
                        },
                        AssignmentStatusCount: {
                            SubmittedCount:
                                assList.AssignmentAssessment.length > 0
                                    ? assList.AssignmentAssessment.filter(
                                          (e) =>
                                              e.WorkFlowStatusId ==
                                              assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_SUBMITTED).StatusId
                                      ).length
                                    : 0,
                            ImproperCount:
                                assList.AssignmentAssessment.length > 0
                                    ? assList.AssignmentAssessment.filter(
                                          (e) =>
                                              e.WorkFlowStatusId ==
                                              assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_IMPROPER).StatusId
                                      ).length
                                    : 0,
                            IncompleteCount:
                                assList.AssignmentAssessment.length > 0
                                    ? assList.AssignmentAssessment.filter(
                                          (e) =>
                                              e.WorkFlowStatusId ==
                                              assignmentStatus.find(
                                                  (e) => e.dataValues.Status == con.WORKFLOW_STATUS_SUBMITTED_BUT_NOT_COMPLETE
                                              )?.StatusId
                                      ).length
                                    : 0,
                            SubmittedLateCount:
                                assList.AssignmentAssessment.length > 0
                                    ? assList.AssignmentAssessment.filter(
                                          (e) =>
                                              e.WorkFlowStatusId ==
                                              assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_SUBMITTED_WITH_DOUBTS)
                                                  ?.StatusId
                                      ).length
                                    : 0,
                            NotSubmittedCount:
                                assList.AssignmentAssessment.length > 0
                                    ? assList.AssignmentAssessment.filter(
                                          (e) =>
                                              e.WorkFlowStatusId ==
                                              assignmentStatus.find((e) => e.dataValues.Status == con.WORKFLOW_STATUS_NOT_SUBMITTED)
                                                  ?.StatusId
                                      ).length
                                    : 0,
                        },
                    };

                    // if Absent in all exams then make his ExamAssessmentInPercentage to 0%
                    if (subAssignmentObj.ExamList.length > 0 && !subAssignmentObj.ExamList.find((e) => e.AssessmentInPercentage != null)) {
                        subAssignmentObj.ExamAssessmentInPercentage = 0;
                    }

                    // calculate overall subject assessment in percentage
                    let dbExamAssessmentPercentage = await common.getPercentage(
                        Number(dbSetting.find((e) => e.EntityName == con.SETTING_AssessmentExamPercentage)?.EntityValue),
                        subAssignmentObj.ExamAssessmentInPercentage
                    );
                    let dbAssignmentAssessmentPercentage = await common.getPercentage(
                        Number(dbSetting.find((e) => e.EntityName == con.SETTING_AssessmentAssignmentPercentage)?.EntityValue),
                        subAssignmentObj.AssignmentAssessmentInPercentage
                    );
                    let dbAttendanceAssessmentPercentage = await common.getPercentage(
                        Number(dbSetting.find((e) => e.EntityName == con.SETTING_AssessmentAttendancePercentage)?.EntityValue),
                        subAssignmentObj.AttendanceAssessmentInPercentage
                    );

                    subAssignmentObj.SubjectAssessmentInPercentage =
                        dbExamAssessmentPercentage + dbAssignmentAssessmentPercentage + dbAttendanceAssessmentPercentage;

                    // set 0% if no data found - just to show in UI
                    if (
                        subAssignmentObj.AssignmentStatusCount.SubmittedCount == 0 &&
                        subAssignmentObj.AssignmentStatusCount.ImproperCount == 0 &&
                        subAssignmentObj.AssignmentStatusCount.IncompleteCount == 0 &&
                        subAssignmentObj.AssignmentStatusCount.SubmittedLateCount == 0 &&
                        subAssignmentObj.AssignmentStatusCount.NotSubmittedCount == 0
                    ) {
                        subAssignmentObj.AssignmentAssessmentInPercentage = null;
                    }
                    if (
                        subAssignmentObj.AttendanceStatusCount.PresentCount == 0 &&
                        subAssignmentObj.AttendanceStatusCount.PresentButNotAttentiveCount == 0 &&
                        subAssignmentObj.AttendanceStatusCount.VideoOffCount == 0 &&
                        subAssignmentObj.AttendanceStatusCount.AbsentCount == 0 &&
                        subAssignmentObj.AttendanceStatusCount.OnLeaveCount == 0
                    ) {
                        subAssignmentObj.AttendanceAssessmentInPercentage = null;
                    }

                    subjectAssessment.push(subAssignmentObj);
                }

                // creating root level array object(student wise)
                let stuAssessmentObj = {
                    StudentAcademicYearMappingId: tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['StudentAcademicYearMappingId'],
                    StudentName: tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['StudentName'],
                    EnrolmentNo: tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['EnrolmentNo'],
                    StudentCreatedOn: tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['StudentCreatedOn'],
                    School: tempAssessmentData[Object.keys(tempAssessmentData)[j]][0]['SchoolName'],
                    SubjectAssessment: subjectAssessment,
                    AllScore:
                        subjectAssessment.length > 0
                            ? parseFloat(
                                  subjectAssessment.reduce((total, next) => total + next.SubjectAssessmentInPercentage, 0) /
                                      subjectAssessment.length
                              ).toFixed(1)
                            : 0,
                    // "AllScore": subjectAssessment.length > 0 ? (subjectAssessment.reduce((total, next) => total + Number(next.SubjectAssessmentInPercentage), 0) / subjectAssessment.length) : 0
                };
                subjectAssessment.forEach((subData) => {
                    // stuAssessmentObj[subData.SubjectName + " Score"] = subData.SubjectAssessmentInPercentage
                });
                subjectAssessment.forEach((subData) => {
                    // stuAssessmentObj[subData.SubjectName + " Exam Score"] = subData.ExamAssessmentInPercentage
                    // stuAssessmentObj[subData.SubjectName + " Assignment Score"] = subData.AssignmentAssessmentInPercentage
                    // stuAssessmentObj[subData.SubjectName + " Attendance Score"] = subData.AttendanceAssessmentInPercentage
                });
                assessmentData.push(stuAssessmentObj);
            }

            // sort by Student Assessment Percentage
            assessmentData = _.orderBy(assessmentData, ['AllScore'], ['desc']);

            // assign rank to each student by assessment
            let lastRank = 0;
            assessmentData.forEach((data, ind) => {
                if (data.StudentCreatedOn >= dateToNonCosiderStudent) {
                    assessmentData[ind] = { Rank: null, ...data };
                } else {
                    if (ind == 0) {
                        lastRank += 1;
                        assessmentData[ind] = { Rank: lastRank, ...data };
                    } else {
                        if (Number(data['AllScore']) < Number(assessmentData[ind - 1]['AllScore'])) {
                            lastRank += 1;
                            assessmentData[ind] = { Rank: lastRank, ...data };
                        } else if (Number(data['AllScore']) == Number(assessmentData[ind - 1]['AllScore']))
                            assessmentData[ind] = { Rank: lastRank, ...data };
                    }
                }
            });

            // set subject wise sort and add rank
            let stuAssessmentData = assessmentData.find((e) => e.StudentAcademicYearMappingId == stuAcaYearMappingId);
            if (!stuAssessmentData && isCurrentPeriod) {
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    data: con.ERR_STUDENT_DATA_NOT_FOUND,
                });
            } else if (!stuAssessmentData) {
                return [];
            }
            let stuSubjectIds = stuAssessmentData.SubjectAssessment.map((e) => e.SubjectId);
            stuSubjectIds.forEach((subId) => {
                // sort by Student subject assessment percentage
                assessmentData = assessmentData.sort((a, b) => {
                    let c = a.SubjectAssessment.find((e) => e.SubjectId == subId)
                        ? a.SubjectAssessment.find((e) => e.SubjectId == subId).SubjectAssessmentInPercentage
                        : 0;
                    let d = b.SubjectAssessment.find((e) => e.SubjectId == subId)
                        ? b.SubjectAssessment.find((e) => e.SubjectId == subId).SubjectAssessmentInPercentage
                        : 0;
                    if (d < c) {
                        return -1;
                    }
                    if (d > c) {
                        return 1;
                    }
                    return 0;
                });
                // assign rank to subject assessment
                let lastSubRank = 0;
                assessmentData.forEach((data, ind) => {
                    let subInd = data.SubjectAssessment.findIndex((x) => x.SubjectId == subId);
                    let prevSubInd = assessmentData[ind - 1]
                        ? assessmentData[ind - 1].SubjectAssessment.findIndex((x) => x.SubjectId == subId)
                        : -1;
                    if (subInd != -1 && !(data.StudentCreatedOn >= dateToNonCosiderStudent)) {
                        // set over all rank
                        if (ind == 0) {
                            lastSubRank += 1;
                            assessmentData[ind].SubjectAssessment[subInd] = {
                                Rank: lastSubRank,
                                ...assessmentData[ind].SubjectAssessment[subInd],
                            };
                        } else if (prevSubInd != -1) {
                            if (
                                assessmentData[ind].SubjectAssessment[subInd].SubjectAssessmentInPercentage <
                                assessmentData[ind - 1].SubjectAssessment[prevSubInd].SubjectAssessmentInPercentage
                            ) {
                                lastSubRank += 1;
                                assessmentData[ind].SubjectAssessment[subInd] = {
                                    Rank: lastSubRank,
                                    ...assessmentData[ind].SubjectAssessment[subInd],
                                };
                            } else if (
                                assessmentData[ind].SubjectAssessment[subInd].SubjectAssessmentInPercentage ==
                                assessmentData[ind - 1].SubjectAssessment[prevSubInd].SubjectAssessmentInPercentage
                            ) {
                                assessmentData[ind].SubjectAssessment[subInd] = {
                                    Rank: lastSubRank,
                                    ...assessmentData[ind].SubjectAssessment[subInd],
                                };
                            } else {
                                assessmentData[ind].SubjectAssessment[subInd] = {
                                    Rank: lastSubRank,
                                    ...assessmentData[ind].SubjectAssessment[subInd],
                                };
                            }
                        }
                    } else {
                        assessmentData[ind].SubjectAssessment[subInd] = { Rank: null, ...assessmentData[ind].SubjectAssessment[subInd] };
                        // subInd = assessmentData[ind - 1].SubjectAssessment.findIndex(x => x.SubjectId == subId);
                        //     if (assessmentData[ind - 1].SubjectAssessment[prevSubInd].SubjectName) {
                        //         assessmentData[ind].SubjectAssessment.push({ Rank: assessmentData[ind - 1].SubjectAssessment[prevSubInd].Rank + 1, SubjectId: assessmentData[ind - 1].SubjectAssessment[prevSubInd].SubjectId })
                        //     } else {
                        //         assessmentData[ind].SubjectAssessment.push({ Rank: assessmentData[ind - 1].SubjectAssessment[prevSubInd].Rank, SubjectId: assessmentData[ind - 1].SubjectAssessment[prevSubInd].SubjectId })
                        //     }
                    }
                });
            });

            return assessmentData;
        }

        function groupBy(array, f, keyName) {
            let groups = {};
            let groupByKeyArray = [];
            array.forEach(function (o) {
                var group = JSON.stringify(f(o));
                groups[group] = groups[group] || [];
                groups[group].push(o);
            });
            let arrayGrouped = Object.keys(groups).map(function (group) {
                return groups[group];
            });
            arrayGrouped.forEach((data) => {
                let obj = {};
                obj.StudentAcademicYearMappingId = data[0].StudentAcademicYearMappingId;
                obj.SubjectId = data[0].SubjectId;
                obj.StudentName = data[0].StudentName;
                obj.EnrolmentNo = data[0].EnrolmentNo;
                obj.StudentCreatedOn = data[0].StudentCreatedOn;
                obj.SchoolName = data[0].SchoolName;
                obj.SubjectName = data[0].SubjectName;
                obj[keyName] = data;
                // obj.AssessmentData = data
                groupByKeyArray.push(obj);
            });
            return groupByKeyArray;
        }
    } catch (error) {
        common.throwException(error, res);
    }
};
