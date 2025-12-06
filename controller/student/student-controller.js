const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');
const fs = require('fs');
const puppeteer = require('puppeteer');
const handlebars = require('handlebars');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const userController = require('../user/user-controller.js');
const excelJS = require('exceljs');
const { Op } = require('sequelize');
const _ = require('lodash');
const { parsePhoneNumberFromString } = require('libphonenumber-js');
const AuditModules = require('../../constants/AuditModules.js');
const generateToken = require('../../utilities/generate-token.js');
const UserSession = require('../../mongoModels/UserSession.js');
const commonFunction = require('../../utilities/common-function.js');
const moment = require('moment');
const devExtremeFilters = require('../../utilities/dev-extreme-filters.js');

const studentModel = {
    FirstName: 'required',
    LastName: 'required',
    // Email: 'required',
    ContactNumber: 'required',
    PermissionSetId: 'required',
    // FatherContactNumberOffice: 'required',
    FatherName: 'required',
};

const attendanceModel = {
    StudentAcademicYearMappingId: 'required',
    TotalDays: 'required',
    PresentDays: 'required',
};

const studentBulkUpdateModel = {
    LocationIds: 'required',
    BoardId: 'required',
    ClassId: 'required',
    DataToUpdate: 'required',
};

const studentExcelUpdateModel = {
    LocationIds: 'required',
    BoardId: 'required',
    ClassId: 'required',
};

// Get New Roll Number
exports.GetNewRollNumber = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let newNumber = await common.getNewNumberBasedOnDbRecords(con.TABLE_Student, 'RollNo', Number(req.token.BranchId));
        if (!newNumber) newNumber = '1';
        return res.json({
            status: HttpStatusCode.OK,
            data: { RollNo: newNumber },
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// create, update and delete - Student
exports.ManageStudent = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, studentModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        const mobileEmailStudentUniqueFields = {
            model: db.UserProfile.name,
            exclude: req?.body?.UserProfileId ? [req?.body?.UserProfileId] : [],
            condition: {
                UserRoleId: { [Op.in]: [enums.UserRole.Student.value] },
                BranchId: Number(req.token.BranchId),
            },
            fields: [
                {
                    field: 'ContactNumber',
                    value: req.body.ContactNumber.toLowerCase(),
                    name: 'ContactNumber',
                },
            ],
        };

        if (req?.body?.Email) {
            {
                mobileEmailStudentUniqueFields.fields.push({
                    field: 'Email',
                    value: req.body?.Email && req.body?.Email?.toLowerCase(),
                    name: 'Email',
                });
            }
        }
        // if (!req.body.IsDeleted) {
        //     const mobileEmailResponse = await common.checkUniqueFields(mobileEmailStudentUniqueFields, transaction);

        //     if (mobileEmailResponse && mobileEmailResponse.status != HttpStatusCode.OK) {
        //         await common.rollbackTransaction(transaction);
        //         return res.json({
        //             status: HttpStatusCode.BAD_REQUEST,
        //             data: mobileEmailResponse?.message || 'Some fields already exists.',
        //             fields: mobileEmailResponse?.fields,
        //         });
        //     }
        // }

        if (!req.body.Id) {
            var nextEntry = await generateSchoolSrNo(req, 0, transaction);
            req.body.SchoolSrNo = nextEntry;
        }

        //Error If IsActivity True without IsRte is True in Any case
        if(req.body.IsActivity == true && req.body.IsRte == false){
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status : HttpStatusCode.BAD_REQUEST,
                data: con.ERR_ISACTIVITY_TRUE_AND_ISRTE_FALSE
            })
        }

        // create object from request data
        req.body.UserRoleId = enums.UserRole.Student.value;
        req.body.BranchId = Number(req.token.BranchId);
        let objToManage = new Object({
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,
            RollNo: req.body.RollNo,
            SchoolSrNo: req.body.SchoolSrNo,
            EnrolmentNo: req.body.EnrolmentNo,
            BeaconId: req.body.BeaconId,
            FatherName: req.body.FatherName,
            FatherOccupation: req.body.FatherOccupation ? req.body.FatherOccupation : null,
            MotherName: req.body.MotherName,
            MotherOccupation: req.body.MotherOccupation ? req.body.MotherOccupation : null,
            ParentEmail: req.body.ParentEmail,
            ParentMobile: req.body.ParentMobile ? req.body.ParentMobile : null,
            PreviousSchool: req.body.PreviousSchool,
            UniqueId: req.body.UniqueId,
            SchoolId: req.body.SchoolId,
            LocationId: req.body.LocationId,
            BoardId: req.body.BoardId,
            PreviousSchoolPercentage: req.body.PreviousSchoolPercentage,
            IsStudentLeft: req.body.IsStudentLeft,
            DateOfAdmission: req.body.DateOfAdmission,
            CasteCategoryId: req.body.CasteCategoryId,
            AcademicBranchId: req.body.AcademicBranchId,
            HouseId: req.body.HouseId,
            RelationId: req.body.RelationId,
            ReligionId: req.body.ReligionId,
            IsRte: req.body.IsRte,
            IsActivity: req.body.IsActivity,
            Documents: req.body.Documents ? JSON.stringify(req.body.Documents) : null,
            BranchId: Number(req.token.BranchId),
            IsInActive: req.body.IsInActive,
            IsNewStudent: req.body.IsNewStudent,
            UIDNumber: req.body.UIDNumber,
            PermanentAddress: req.body.PermanentAddress,
            AlternateContactNumber: req.body.AlternateContactNumber,
            PlaceOfBirth: req.body.PlaceOfBirth,
            GRNumber: req.body.GRNumber,
            FatherContactNumberOffice: req.body.FatherContactNumberOffice,
            MotherContactNumberOffice: req.body.MotherContactNumberOffice,
            FatherPhotograph: req.body.FatherPhotograph ? JSON.stringify(req.body.FatherPhotograph) : null,
            MotherPhotograph: req.body.MotherPhotograph ? JSON.stringify(req.body.MotherPhotograph) : null,
            MotherAadhaarNo: req.body.MotherAadhaarNo ? req.body.MotherAadhaarNo?.toString() : null,
            FatherAadhaarNo: req.body.FatherAadhaarNo ? req.body.FatherAadhaarNo?.toString() : null,
            NameAsPerAdharCard: req.body.NameAsPerAdharCard,
            PENNumber: req.body.PENNumber,
        });

        // it will update existing record
        var resMes, auditAction, dbStudent;
        if (req.body.Id) {
            dbStudent = await db.Student.findOne({
                where: {
                    Id: req.body.Id,
                    IsDeleted: false,
                },
                transaction,
            });

            if (!dbStudent) {
                await common.rollbackTransaction(transaction);
                return res.status(HttpStatusCode.NOT_FOUND).json({
                    status: HttpStatusCode.NOT_FOUND,
                    data: 'Student not found.',
                });
            }

            //update user tables
            let userUpdated = await userController.updateUser(req.body, req.token, transaction);
            if (userUpdated.status != HttpStatusCode.OK) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: userUpdated.status,
                    data: userUpdated.data,
                });
            }

            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = false;

            // // validate data before delete
            // if (objToManage.IsDeleted) {
            //     await userController.deleteUser(req.body, req.token, transaction)
            // }

            await db.Student.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
                transaction,
            });
            req.body.AcademicYearId = Number(req.token.AcademicYearId);
            await updateMappingEntries(req.body, req, transaction);

            req.body.StudentId = req.body.Id;

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.STUDENT_DELETED : con.STUDENT_UPDATED;
        }

        // it will create new record
        else {
            //create user tables
            let userCreated = await userController.createUser(req.body, req.token, transaction);
            if (userCreated.status == HttpStatusCode.OK) {
                objToManage.UserProfileId = userCreated.data.UserProfileId;
                objToManage.UserId = userCreated.data.UserId;
            } else {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: userCreated.status,
                    data: userCreated.data,
                });
            }

            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            dbStudent = await db.Student.create(objToManage, {
                transaction,
            });

            // update mapping entry
            req.body.AcademicYearId = Number(req.token.AcademicYearId);
            req.body.StudentId = dbStudent.Id;

            await updateMappingEntries(req.body, req, transaction);

            // update setup assistant data
            if (req.body.IsUpdateSetupAssistant)
                await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Students', transaction);

            auditAction = enums.AuditAction.Created.key;
            resMes = con.STUDENT_CREATED;
        }

        if (!req.body.IsDeleted) {
            const response = await createUpdateParent(req, dbStudent, transaction);

            if (response.status != HttpStatusCode.OK) {
                await common.rollbackTransaction(transaction);
                return res.json({
                    status: response.status,
                    data: response?.data,
                    fields: response?.fields,
                });
            }
        }

        auditLog.addAuditLogs(
            AuditModules.Student,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.FirstName + ' ' + objToManage.LastName
        );
        await transaction.commit();
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function generateSchoolSrNo(req, sequenceOffset = 0, transaction) {
    let nextEntry = 'BoardName-AcademicYearCode-00001';

    // Fetch Board Name
    const board = await db.Board.findOne({
        where: { Id: req.body.BoardId, IsDeleted: false },
        attributes: ['Name'],
        transaction,
    });

    // Fetch Academic Year Code
    const academicYear = await db.AcademicYear.findOne({
        where: { Id: Number(req.token.AcademicYearId), IsDeleted: false },
        attributes: ['Code'],
        transaction,
    });

    if (!board || !academicYear) {
        throw new Error('Board or Academic Year not found');
    }

    const { Name } = board;
    const { Code } = academicYear;

    // Fetch last serial number for the same Board and Academic Year
    const lastEntry = await db.Student.findOne({
        where: {
            BranchId: Number(req.token.BranchId),
            SchoolSrNo: { [Op.like]: `${Name}-${Code}-%` },
        },
        attributes: ['SchoolSrNo'],
        order: [[Sequelize.literal("TRY_CAST(RIGHT(SchoolSrNo, CHARINDEX('-', REVERSE(SchoolSrNo)) - 1) AS INT)"), 'DESC']],
        transaction,
    });

    let nextSequence = (1 + sequenceOffset).toString().padStart(5, '0');
    if (lastEntry?.SchoolSrNo) {
        const lastSchoolSrNo = lastEntry.SchoolSrNo;
        const currentSequence = lastSchoolSrNo.split('-').pop();
        nextSequence = (parseInt(currentSequence, 10) + 1 + sequenceOffset).toString().padStart(5, '0');
        nextEntry = `${Name}-${Code}-${nextSequence}`;
    } else {
        // If no previous entry exists, start from 00001
        nextEntry = `${Name}-${Code}-${nextSequence}`;
    }

    return nextEntry;
}

function incrementSchoolSr(oldSchoolSr) {
    const parts = oldSchoolSr.split('-'); // Split by '-'
    const lastPart = parts.pop(); // Get the last part (00001)
    const newNumber = String(Number(lastPart) + 1).padStart(lastPart.length, '0'); // Increment and pad with zeros
    return [...parts, newNumber].join('-'); // Reconstruct the string
}

// delete - Student
exports.DeleteStudent = async function (req, res) {
    try {
        const dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            include: [
                {
                    model: db.Student,
                    attributes: ['Id', 'UserId', 'UserProfileId', 'FirstName', 'LastName'],
                    where: {
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });

        if (!dbStudentAcademicYearMapping) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.STUDENT_NOT_FOUND,
            });
        }

        let currentDate = await common.getDate();
        let objToManage = {
            IsDeleted: true,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };

        dbStudentAcademicYearMapping.set(objToManage);
        await dbStudentAcademicYearMapping.save();

        let auditAction = enums.AuditAction.Deleted.key;
        let resMes = con.STUDENT_DELETED;

        auditLog.addAuditLogs(
            AuditModules.Student,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbStudentAcademicYearMapping.Student.FirstName + ' ' + dbStudentAcademicYearMapping.Student.LastName
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// update status
exports.UpdateStatusStudent = async function (req, res) {
    try {
        const dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            include: [
                {
                    model: db.Student,
                    attributes: ['Id', 'UserId', 'UserProfileId', 'FirstName', 'LastName'],
                    where: {
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });

        if (!dbStudentAcademicYearMapping) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.STUDENT_NOT_FOUND,
            });
        }

        let currentDate = await common.getDate();
        let objToManage = {
            IsActive: !dbStudentAcademicYearMapping.IsActive,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };

        dbStudentAcademicYearMapping.set(objToManage);
        await dbStudentAcademicYearMapping.save();

        let auditAction = enums.AuditAction.Updated.key;
        let resMes = con.STUDENT_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.Student,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbStudentAcademicYearMapping.Student.FirstName + ' ' + dbStudentAcademicYearMapping.Student.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// Total Days and Present Days in StudentAcademicYearMapping
exports.ManageAttendance = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, attendanceModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        let resMes, auditAction;
        let objToManage = new Object({
            TotalDays: req.body.TotalDays,
            PresentDays: req.body.PresentDays,
        });
        const dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: req.body.StudentAcademicYearMappingId,
            },
            include: [
                {
                    model: db.Student,
                    as: 'Student',
                    attributes: ['Id', 'FirstName', 'LastName'],
                },
            ],
        });

        if (!dbStudentAcademicYearMapping) {
            return res.status(404).json({
                status: HttpStatusCode.NOT_FOUND,
                data: 'StudentAcademicYearMapping not found.',
            });
        }
        dbStudentAcademicYearMapping.set(objToManage);
        await dbStudentAcademicYearMapping.save();

        auditAction = enums.AuditAction.Updated.key;
        resMes = con.STUDENT_ATTENDANCE_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.Attendance,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbStudentAcademicYearMapping.Student.FirstName + ' ' + dbStudentAcademicYearMapping.Student.LastName
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function createUpdateParent(req, dbStudent, transaction) {
    var dbDefaultPermission = await db.PermissionSet.findOne({
        where: {
            Name: 'Default',
            BranchId: 0,
            RoleId: enums.UserRole.Parent.value,
        },
    });
    var parentId;

    var emailParentCond = {};
    if (req?.body?.ParentEmail) {
        emailParentCond.Email = req?.body?.ParentEmail;
    }
    //update user tables
    const dbParent = await db.Parent.findOne({
        where: {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            [Op.or]: [{ Mobile: req.body.ParentMobile }],
            // ...emailParentCond
        },
        include: [
            {
                model: db.User,
            },
        ],
        // raw: true,
        // nest: true,
        transaction,
    });

    //Todo: find parent with same mobile or email.
    //todo: check if the parent mobile/email is unique excluding the current parentId
    //Todo: if current student has same parentId then update the parent details (first name, last name, email, mobile.)
    //todo: if current student has a parentId different then the searched parent -> take confirmation from the user by modal. and update the new parentId in student.
    //todo: if no parentId found -> create parent.

    const mobileEmailParentUniqueFields = {
        model: db.UserProfile.name,
        exclude: dbParent?.UserProfileId ? [dbParent?.UserProfileId] : [],
        condition: {
            UserRoleId: { [Op.in]: [enums.UserRole.Parent.value] },
            BranchId: Number(req.token.BranchId),
        },
        fields: [
            {
                field: 'ContactNumber',
                value: req.body.ParentMobile.toLowerCase(),
                name: 'Parent Mobile',
            },
        ],
    };

    if (req?.body?.ParentEmail) {
        mobileEmailParentUniqueFields.fields.push({
            field: 'Email',
            value: req.body?.ParentEmail && req.body?.ParentEmail?.toLowerCase(),
            name: 'Parent Email',
        });
    }

    if (!req.body.IsDeleted) {
        const mobileEmailParentResponse = await common.checkUniqueFields(mobileEmailParentUniqueFields, transaction);

        if (mobileEmailParentResponse && mobileEmailParentResponse.status != HttpStatusCode.OK) {
            return {
                status: HttpStatusCode.BAD_REQUEST,
                data: mobileEmailParentResponse?.message || 'Some fields already exists.',
                fields: mobileEmailParentResponse?.fields,
            };
        }
    }

    // If `IsAlreadyConnect` is true, update ParentId for the student
    if (req.body.IsAlreadyConnect === true) {
        if (dbParent?.Id) {
            await db.Student.update(
                { ParentId: dbParent.Id },
                {
                    where: { Id: dbStudent?.Id },
                    transaction,
                }
            );
            return { status: HttpStatusCode.OK, message: 'Parent connected successfully.', parentId: dbParent.Id };
        } else {
            return {
                status: HttpStatusCode.BAD_REQUEST,
                message: 'Parent not found for the provided details.',
            };
        }
    }

    var parentObj = new Object({
        FirstName: req.body.ParentFirstName,
        LastName: req.body.ParentLastName,
        Gender: req.body.ParentGender,
        Email: req.body.ParentEmail,
        Mobile: req.body.ParentMobile,
        AlternateContactNumber: req.body.AlternateContactNumber,
        Image: req.body.Image ? req.body.Image : null,
        UserId: dbParent?.UserId,
        BranchId: Number(req.token.BranchId),
        UserProfileId: dbParent?.UserProfileId,
    });

    if (dbStudent?.ParentId && dbStudent?.ParentId == dbParent?.Id) {
        var updateUserData = {
            UserRoleId: enums.UserRole.Parent.value,
            Username: dbParent?.User?.Username,
            UserProfileId: dbParent?.UserProfileId,
            UserId: dbParent?.UserId,
            ContactNumber: req.body.ParentMobile,
            Gender: req.body.ParentGender,
            Email: req.body.ParentEmail,
            FirstName: req.body.ParentFirstName,
            LastName: req.body.ParentLastName,
            UserProfileImage: req.body.Image ? req.body.Image : null,
            BranchId: dbParent?.User?.BranchId,
            Status: dbParent?.User?.Status,
            PermissionSetId: dbDefaultPermission?.Id ? dbDefaultPermission?.Id : null,
        };

        let userUpdated = await userController.updateUser(updateUserData, req.token, transaction);
        if (userUpdated.status != HttpStatusCode.OK) {
            return {
                status: userUpdated.status,
                data: userUpdated.data,
            };
        }

        dbParent.set(parentObj);
        await dbParent.save({ transaction });

        parentId = dbParent?.Id;
    } else if (dbParent?.Id) {
        var parentObjConvert = {
            ParentFirstName: dbParent.FirstName,
            ParentLastName: dbParent.LastName,
            ParentEmail: dbParent.Email,
            ParentMobile: dbParent.Mobile,
            ParentGender: dbParent.Gender,
            AlternateContactNumber: dbParent.AlternateContactNumber,
            AlreadyExitsProfile: true,
        };
        return {
            status: HttpStatusCode.BAD_REQUEST,
            data: parentObjConvert,
        };
    } else {
        var createUserData = {
            UserRoleId: enums.UserRole.Parent.value,
            ContactNumber: req.body.ParentMobile,
            FirstName: req.body.ParentFirstName,
            LastName: req.body.ParentLastName,
            Gender: req.body.ParentGender,
            Email: req.body.ParentEmail,
            UserProfileImage: req.body.Image ? JSON.stringify(req.body.Image) : null,
            BranchId: req.token.BranchId,
            PermissionSetId: dbDefaultPermission.Id,
        };
        let userCreated = await userController.createUser(createUserData, req.token, transaction);

        if (userCreated.status == HttpStatusCode.OK) {
            parentObj.UserId = userCreated?.data?.UserId;
            parentObj.UserProfileId = userCreated?.data?.UserProfileId;
            const newParent = await db.Parent.create(parentObj, { transaction });
            parentId = newParent?.Id;

            await db.Student.update(
                {
                    ParentId: parentId,
                },
                {
                    where: {
                        Id: dbStudent?.Id,
                    },
                    transaction,
                }
            );
        } else {
            return {
                status: userCreated.status,
                data: userCreated.data,
            };
        }
    }

    return { status: HttpStatusCode.OK, parentId: parentId };
}

async function updateMappingEntries(reqBody, req, transaction) {
    let classFind = await db.Class.findOne({
        where: {
            Id: reqBody.ClassId,
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        },
        raw: true,
    });
    let defaultSection = await db.Section.findOne({
        where: {
            BranchId: Number(req.token.BranchId),
            IsDefault: true,
            IsDeleted: false,
        },
        raw: true,
    });
    // update mapping entries for Academic Year
    let dataObj = new Object({
        StudentId: reqBody.Id ?? reqBody.StudentId,
        AcademicYearId: reqBody.AcademicYearId,
        ClassId: reqBody.ClassId,
        LocationId: reqBody.LocationId,
        IsActive: reqBody.IsActive == false ? false : true,
        IsDeleted: reqBody.IsDeleted == true ? true : false,
    });

    // at student creation
    if (!reqBody.Id) {
        // create new student academic year mapping
        let stuAcaYearMappingCreated = await db.StudentAcademicYearMapping.create(dataObj, { transaction });
        if (reqBody.SectionIds.length == 0 && classFind.IsMultiSection == false) {
            reqBody.SectionIds.push(defaultSection.Id);
        }
        if (reqBody.SectionIds && reqBody.SectionIds.length > 0) {
            // create new student academic year mapping to Section mapping
            let sectionMappingToInsert = reqBody.SectionIds.map(
                (e) =>
                    new Object({
                        SectionId: e,
                        StudentAcademicYearMappingId: stuAcaYearMappingCreated.Id,
                    })
            );
            await db.StudentAcademicYearSectionMapping.bulkCreate(sectionMappingToInsert, { transaction });
        }
        // create new student academic year mapping to Subject mapping
        // let subjectMappingToInsert = reqBody.SubjectIds.map(e => new Object({
        //     SubjectId: e,
        //     StudentAcademicYearMappingId: stuAcaYearMappingCreated.Id
        // }))
        let subjectMappingToImport = [];
        // reqBody.OptionalSubjectIds.filter(e => !reqBody.OldSubjectIds.includes(e)).forEach(e => {
        reqBody.OptionalSubjectIds.forEach((e) => {
            subjectMappingToImport.push({
                SubjectId: e,
                SubjectType: enums.SubjectType.Optional.value,
                StudentAcademicYearMappingId: stuAcaYearMappingCreated.Id,
            });
        });
        // reqBody.CompulsorySubjectIds?.filter(e => !reqBody.OldSubjectIds.includes(e)).forEach(e => {
        reqBody.CompulsorySubjectIds.forEach((e) => {
            subjectMappingToImport.push({
                SubjectId: e,
                SubjectType: enums.SubjectType.Compulsory.value,
                StudentAcademicYearMappingId: stuAcaYearMappingCreated.Id,
            });
        });
        // reqBody.AdditionalSubjectIds?.filter(e => !reqBody.OldSubjectIds.includes(e)).forEach(e => {
        reqBody.AdditionalSubjectIds.forEach((e) => {
            subjectMappingToImport.push({
                SubjectId: e,
                SubjectType: enums.SubjectType.Additional.value,
                StudentAcademicYearMappingId: stuAcaYearMappingCreated.Id,
            });
        });

        reqBody.PracticalSubjectIds.forEach((e) => {
            subjectMappingToImport.push({
                SubjectId: e,
                SubjectType: enums.SubjectType.Practical.value,
                StudentAcademicYearMappingId: stuAcaYearMappingCreated.Id,
            });
        });
        // subjectMappingToImport = _.uniqBy(subjectMappingToImport, 'SubjectId');

        await db.StudentAcademicYearSubjectMapping.bulkCreate(subjectMappingToImport, {
            transaction,
        });

        // add fees for students if available
        await exports.BulkAddStudentFees(
            {
                StudentAcademicYearMappingIds: [
                    {
                        StudentAcademicYearMappingId: stuAcaYearMappingCreated.Id,
                        IsNewStudent: reqBody?.IsNewStudent == true ? true : false,
                        IsRte: reqBody?.IsRte == true ? true : false,
                        IsActivity: reqBody?.IsActivity == true ? true : false
                    },
                ],
                BranchId: Number(req.token.BranchId),
                LocationId: reqBody.LocationId,
                BoardId: reqBody.BoardId,
                ClassId: reqBody.ClassId,
                AcademicYearId: Number(req.token.AcademicYearId),
                UserId: Number(req.token.UserId),
            },
            transaction
        );

        // if student create , create exam marks entries
        reqBody.StudentAcademicYearMappingId = stuAcaYearMappingCreated.Id;
        await createExamMarkEntriesIfAny([reqBody], req, transaction);
    }
    // at updating student
    else {
        // update existing student academic year mapping
        let studentAcaYearMappingUpdated = await db.StudentAcademicYearMapping.update(dataObj, {
            where: {
                StudentId: reqBody.Id,
                AcademicYearId: reqBody.AcademicYearId,
            },
            returning: true,
            plain: true,
            transaction,
        });
        if (reqBody.IsDeleted) {
            const dbStuAcaYearMapping = await db.StudentAcademicYearMapping.findOne({
                where: {
                    StudentId: reqBody.Id,
                    IsDeleted: { [Op.notIn]: false },
                },
                raw: true,
                transaction,
            });
            if (dbStuAcaYearMapping) {
                await db.Student.update(
                    { IsDeleted: true },
                    {
                        where: {
                            Id: reqBody.Id,
                        },
                        transaction,
                    }
                );
                await userController.deleteUser(req.body, req.token, transaction);
            }
        }
        if (reqBody.IsDeleted != true) {
            if ((!reqBody.SectionIds || reqBody.SectionIds.length == 0) && classFind.IsMultiSection == false) {
                reqBody.SectionIds.push(defaultSection.Id);
            }

            let stuAcaYearMappingId = studentAcaYearMappingUpdated[1].dataValues.Id;
            // update existing student academic year mapping to Section
            let sectionIdsToRemove = reqBody.OldSectionIds.filter((e) => !reqBody.SectionIds.includes(e));
            await db.StudentAcademicYearSectionMapping.destroy({
                where: {
                    SectionId: { $in: sectionIdsToRemove },
                    StudentAcademicYearMappingId: reqBody.StudentAcademicYearMappingId,
                },
                transaction,
            });
            // create newly selected sections
            let sectionMappingToImport = [];
            reqBody.SectionIds.filter((e) => !reqBody.OldSectionIds.includes(e)).forEach((e) => {
                sectionMappingToImport.push({
                    SectionId: e,
                    StudentAcademicYearMappingId: stuAcaYearMappingId,
                });
            });
            await db.StudentAcademicYearSectionMapping.bulkCreate(sectionMappingToImport, {
                transaction,
            });

            // update existing student academic year mapping to Subject
            // let subjectIdsToRemove = reqBody.OldSubjectIds.filter(e => !reqBody.OptionalSubjectIds.includes(e) && !reqBody.CompulsorySubjectIds.includes(e) && !reqBody.AdditionalSubjectIds.includes(e))
            await db.StudentAcademicYearSubjectMapping.destroy({
                where: {
                    // SubjectId: { $in: subjectIdsToRemove },
                    StudentAcademicYearMappingId: stuAcaYearMappingId,
                },
                transaction,
            });
            // create newly selected subjects
            let subjectMappingToImport = [];
            // reqBody.OptionalSubjectIds.filter(e => !reqBody.OldSubjectIds.includes(e)).forEach(e => {
            reqBody.OptionalSubjectIds.forEach((e) => {
                subjectMappingToImport.push({
                    SubjectId: e,
                    SubjectType: enums.SubjectType.Optional.value,
                    StudentAcademicYearMappingId: stuAcaYearMappingId,
                });
            });
            // reqBody.CompulsorySubjectIds?.filter(e => !reqBody.OldSubjectIds.includes(e)).forEach(e => {
            reqBody.CompulsorySubjectIds.forEach((e) => {
                subjectMappingToImport.push({
                    SubjectId: e,
                    SubjectType: enums.SubjectType.Compulsory.value,
                    StudentAcademicYearMappingId: stuAcaYearMappingId,
                });
            });
            // reqBody.AdditionalSubjectIds?.filter(e => !reqBody.OldSubjectIds.includes(e)).forEach(e => {
            reqBody.AdditionalSubjectIds.forEach((e) => {
                subjectMappingToImport.push({
                    SubjectId: e,
                    SubjectType: enums.SubjectType.Additional.value,
                    StudentAcademicYearMappingId: stuAcaYearMappingId,
                });
            });

            reqBody.PracticalSubjectIds.forEach((e) => {
                subjectMappingToImport.push({
                    SubjectId: e,
                    SubjectType: enums.SubjectType.Practical.value,
                    StudentAcademicYearMappingId: stuAcaYearMappingId,
                });
            });

            // subjectMappingToImport = _.uniqBy(subjectMappingToImport, 'SubjectId');

            await db.StudentAcademicYearSubjectMapping.bulkCreate(subjectMappingToImport, {
                transaction,
            });
        }
    }

    return true;
}

// exports.BulkAddStudentFees = async function (data, transaction = null) {
//     const currentDate = await common.getDate();

//     var fees = await db.Fees.findAll({
//         where: {
//             LocationId: data?.LocationId,
//             BoardId: data?.BoardId,
//             BranchId: data?.BranchId,
//             AcademicYearId: data?.AcademicYearId,
//             IsDeleted: false,
//         },
//         include: [
//             {
//                 model: db.FeesClassMapping,
//                 as: 'FeesClassMappings',
//                 where: {
//                     ClassId: data?.ClassId,
//                 },
//             },
//             {
//                 model: db.FeesStructure,
//                 as: 'FeesStructures',
//             },
//         ],
//         transaction,
//     });
//     fees = JSON.parse(JSON.stringify(fees));

//     let StudentsFeeData = [];

//     data.StudentAcademicYearMappingIds.forEach((student) => {
//         fees.forEach((fee) => {
//             if (fee.ForNewStudent == true) {
//                 if (student.IsNewStudent == true) {
//                     fee.FeesStructures.forEach((fs) => {
//                         StudentsFeeData.push({
//                             FeesId: fee.Id,
//                             FeesStructureId: fs.Id,
//                             StudentAcademicYearMappingId: student.StudentAcademicYearMappingId,
//                             IsPartPayment: fs.IsPartPayment,
//                             TotalParts: fee.TotalParts,
//                             FeesType: fee.FeesType,
//                             PartNo: fs.PartNo,
//                             TotalAmount: fs.Amount,
//                             PayableAmount: fs.Amount,
//                             AmountPaid: null,
//                             Status: enums.FeesPaymentStatus.Pending.value,
//                             DueDate: fs.DueDate,
//                             BranchId: data.BranchId,
//                             IsDeleted: false,
//                             CreatedOn: currentDate,
//                             CreatedBy: data?.UserId,
//                         });
//                     });
//                 }
//             } else {
//                 fee.FeesStructures.forEach((fs) => {
//                     StudentsFeeData.push({
//                         FeesId: fee.Id,
//                         FeesStructureId: fs.Id,
//                         StudentAcademicYearMappingId: student.StudentAcademicYearMappingId,
//                         IsPartPayment: fs.IsPartPayment,
//                         TotalParts: fee.TotalParts,
//                         PartNo: fs.PartNo,
//                         FeesType: fee.FeesType,
//                         TotalAmount: fs.Amount,
//                         PayableAmount: fs.Amount,
//                         AmountPaid: null,
//                         Status: enums.FeesPaymentStatus.Pending.value,
//                         DueDate: fs.DueDate,
//                         BranchId: data.BranchId,
//                         IsDeleted: false,
//                         CreatedOn: currentDate,
//                         CreatedBy: data?.UserId,
//                     });
//                 });
//             }
//         });
//     });

//     if (StudentsFeeData.length > 0) {
//         await db.FeesStudentMapping.bulkCreate(StudentsFeeData, { transaction });
//     }
//     return true;
// };

exports.BulkAddStudentFees = async function (data, transaction = null) {
    const currentDate = await common.getDate();

    let fees = await db.Fees.findAll({
        where: {
            LocationId: data?.LocationId,
            BoardId: data?.BoardId,
            BranchId: data?.BranchId,
            AcademicYearId: data?.AcademicYearId,
            IsDeleted: false,
        },
        include: [
            {
                model: db.FeesClassMapping,
                as: 'FeesClassMappings',
                where: {
                    ClassId: data?.ClassId,
                },
            },
            {
                model: db.FeesStructure,
                as: 'FeesStructures',
            },
        ],
        transaction,
    });
    fees = JSON.parse(JSON.stringify(fees));

    let StudentsFeeData = [];
    data.StudentAcademicYearMappingIds.forEach((student) => {
        fees.forEach((fee) => {
            const isNew = student.IsNewStudent;
            const isRte = student.IsRte;
            const IsActivity = student.IsActivity;
    
            // for new student
            const forStudentCond =
                (fee.ForStudent == enums.ForStudent.Both.value) ||
                (fee.ForStudent == enums.ForStudent.New.value && isNew) ||
                (fee.ForStudent == enums.ForStudent.Old.value && !isNew);
    
            // const isRteEligible = fee.ForRTEStudent ? isRte : !isRte;

            let matchesRteCriteria = false;

            if (fee.ForRTEStudent) {
                if (isRte) {
                    if (fee.RTEType === enums.RTEType.WithActivity.value) {
                        matchesRteCriteria = IsActivity;
                    } else if (fee.RTEType === enums.RTEType.WithoutActivity.value) {
                        matchesRteCriteria = !IsActivity;
                    } else if (fee.RTEType === enums.RTEType.Both.value) {
                        matchesRteCriteria = true;
                    }
                }
            } else {
                if (!isRte) {
                    matchesRteCriteria = true;
                }
            }
    
            // Final check
            if (forStudentCond && matchesRteCriteria) {
                fee.FeesStructures.forEach((fs) => {
                    StudentsFeeData.push({
                        FeesId: fee.Id,
                        FeesStructureId: fs.Id,
                        StudentAcademicYearMappingId: student.StudentAcademicYearMappingId,
                        IsPartPayment: fs.IsPartPayment,
                        TotalParts: fee.TotalParts,
                        FeesType: fee.FeesType,
                        PartNo: fs.PartNo,
                        TotalAmount: fs.Amount,
                        PayableAmount: fs.Amount,
                        AmountPaid: null,
                        Status: enums.FeesPaymentStatus.Pending.value,
                        DueDate: fs.DueDate,
                        BranchId: data.BranchId,
                        IsDeleted: false,
                        CreatedOn: currentDate,
                        CreatedBy: data?.UserId,
                    });
                });
            }
        });
    });

    if (StudentsFeeData.length > 0) {
        await db.FeesStudentMapping.bulkCreate(StudentsFeeData, { transaction });
    }

    return true;
};

// insert entries in Exam Marks
async function createExamMarkEntriesIfAny(dataCreated, req, transaction = null) {
    let examWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM);
    let examLiveStatusId = examWorkFlowStatus.find((e) => e.dataValues.Status == enums.ExamStatus.Live.key).StatusId;

    // set exam match condition
    let examCond = {
        WorkFlowStatusId: examLiveStatusId,
        BranchId: Number(req.token.BranchId),
        AcademicYearId: Number(req.token.AcademicYearId),
        ClassId: { $in: dataCreated.map((e) => e.ClassId).filter((e) => e) },
        LocationId: { $in: dataCreated.map((e) => e.LocationId).filter((e) => e) },
    };

    // set SubjectIds
    let stuSubjectIds = [];
    let stuSectionIds = [];
    let stuBoardIds = [];
    dataCreated.forEach((data) => {
        stuSubjectIds = [...stuSubjectIds, ...data.SubjectIds];
        stuSectionIds = [...stuSectionIds, ...data.SectionIds];
        stuBoardIds = [...stuBoardIds, data.BoardId];
    });

    // get exams
    let dbExams = await db.Exam.findAll({
        where: examCond,
        transaction,
    });
    // get exam subjects
    let examSubjects = await db.ExamSubjectMapping.findAll({
        where: {
            ExamId: { $in: dbExams.map((e) => e.Id) },
        },
        transaction,
    });
    // get exam sections
    let examSections = await db.ExamSectionMapping.findAll({
        where: {
            ExamId: { $in: dbExams.map((e) => e.Id) },
        },
        transaction,
    });
    // get exam board
    let examBoards = await db.ExamBoardMapping.findAll({
        where: {
            ExamId: { $in: dbExams.map((e) => e.Id) },
        },
        transaction,
    });
    dbExams.forEach((data) => {
        data.dataValues.SubjectData = examSubjects.filter((e) => e.ExamId == data.Id);
        data.dataValues.SectionData = examSections.filter((e) => e.ExamId == data.Id);
        data.dataValues.BoardData = examBoards.filter((e) => e.ExamId == data.Id);
    });

    let examMarkDataToInsert = [];
    let currentDate = await common.getDate();
    // let examMarkWorkFlowStatus = await common.getWorkFlowStatusByEntityName(con.WORKFLOW_ENTITY_EXAM_MARK)
    dataCreated.forEach((data) => {
        let stuExams = dbExams.filter((e) => e.ClassId == data.ClassId && e.LocationId == data.LocationId);
        stuExams.forEach((exam) => {
            let isSubject = exam.dataValues.SubjectData.map((e) => e.SubjectId).some((r) => data.SubjectIds.indexOf(r) >= 0);
            let isSection = exam.dataValues.SectionData.map((e) => e.SectionId).some((r) => data.SectionIds.indexOf(r) >= 0);
            let isBoard = exam.dataValues.BoardData.map((e) => e.BoardId).includes(data.BoardId);
            if (isSubject && isSection && isBoard) {
                examMarkDataToInsert.push({
                    ExamId: exam.dataValues.Id,
                    StudentYearMappingId: data.StudentAcademicYearMappingId,
                    // WorkFlowStatusId: examMarkWorkFlowStatus.find(e => e.dataValues.Status == con.WORKFLOW_STATUS_NOT_ATTEMPTED).StatusId,
                    CreatedOn: currentDate,
                });
            }
        });
    });

    // bulk create exam marks
    let examMarkCreated = await db.ExamMark.bulkCreate(examMarkDataToInsert, {
        returning: true,
        transaction,
    });

    // bulk create exam mark subject mapping
    let examMarkSubjectDataToInsert = [];
    examMarkDataToInsert.forEach((data, index) => {
        let examSubs = examSubjects.filter((e) => e.ExamId == data.ExamId);
        examSubs.forEach((sub) => {
            examMarkSubjectDataToInsert.push({
                ExamSubjectMappingId: sub.Id,
                SubjectId: sub.SubjectId,
                ExamMarkId: examMarkCreated[index].dataValues.Id,
            });
        });
    });
    await db.ExamMarkSubjectMapping.bulkCreate(examMarkSubjectDataToInsert, {
        transaction,
    });
    return true;
}

// get all Student for listing and dropdown
exports.GetAllStudent = async function (req, res) {
    try {
        var whereConditionAcademicBranch = {};

        // grid filters
        let academicYearCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            IsDeleted: false,
            IsActive: true,
        };

        let customFilters = {};

        if (req.body.IsPromoted === true) {
            academicYearCond.PromotedAcademicYearId = null;
        }

        // student status condition
        if (req.body.customFilters.IsActive === false) {
            academicYearCond.IsActive = false;
        }

        if (req.body.customFilters.IsAlumina === true) {
            customFilters.IsAlumina = true;
        }

        if (req.body.customFilters.IsAlumina === false) {
            customFilters.IsAlumina = false;
        }

        // if (req?.query?.AcademicBranchId) {
        //     whereConditionAcademicBranch.AcademicBranchId = req?.query?.AcademicBranchId;
        // }

        // if faculty login
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            // get faculty classes
            let facultyClassIds = (
                await db.FacultyClassMapping.findAll({
                    where: {
                        FacultyId: req.token.FacultyId,
                    },
                    attributes: ['ClassId'],
                })
            ).map((ele) => ele.ClassId);
            academicYearCond.ClassId = {
                $in: facultyClassIds,
            };

            // get faculty locations
            let facultyLocationIds = (
                await db.FacultyLocationMapping.findAll({
                    where: {
                        FacultyId: req.token.FacultyId,
                    },
                    attributes: ['LocationId'],
                })
            ).map((ele) => ele.LocationId);
            academicYearCond.LocationId = {
                $in: facultyLocationIds,
            };
        }
        // if admin login
        else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            // get admin locations
            let adminLocationIds = (
                await db.AdminLocationMapping.findAll({
                    where: {
                        AdminId: req.token.AdminId,
                    },
                    attributes: ['LocationId'],
                })
            ).map((ele) => ele.LocationId);
            academicYearCond.LocationId = {
                $in: adminLocationIds,
            };
        }

        // if (req.body.customFilters.AcademicBranchId) {
        //     whereConditionAcademicBranch.AcademicBranchId = req.body.customFilters.AcademicBranchId;
        // }

        let classCond = {};
        // class custom filter
        if (req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) {
            academicYearCond.ClassId = {
                $in: [...req.body.customFilters.ClassIds],
            };
            classCond.ClassId = {
                $in: [...req.body.customFilters.ClassIds],
            };
        }

        // let dbClassSubjectMapping = await db.ClassSubjectMapping.findAll({
        //     where: classCond,
        //     include: [
        //         {
        //             model: db.Class,
        //             where: {
        //                 IsDeleted: false,
        //             },
        //             attributes: [],
        //         },
        //     ],
        //     raw: true,
        // });

        // location custom filter
        if (req.body.customFilters.LocationId) req.body.customFilters.LocationIds = [req.body.customFilters.LocationId];
        if (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0) {
            academicYearCond.LocationId = {
                $in: [...req.body.customFilters.LocationIds],
            };
        }

        // get student section mapping
        let dbStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: academicYearCond,
                },
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'SectionName']],
            },
        });
        let dbStuAcaYearSectionMappingIds = [];
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
            dbStuAcaYearSectionMapping = dbStuAcaYearSectionMapping.filter((e) => req.body.customFilters.SectionIds.includes(e.SectionId));
            dbStuAcaYearSectionMappingIds = dbStuAcaYearSectionMapping.map((e) => e.StudentAcademicYearMappingId);
            academicYearCond.Id = { $in: dbStuAcaYearSectionMappingIds };
        }

        // get student subject mapping
        let dbStuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    required: true,
                    where: academicYearCond,
                },
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
            },
        });
        let dbStuAcaYearSubjectMappingIds = [];
        if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
            dbStuAcaYearSubjectMapping = dbStuAcaYearSubjectMapping.filter((e) => req.body.customFilters.SubjectIds.includes(e.SubjectId));
            dbStuAcaYearSubjectMappingIds = dbStuAcaYearSubjectMapping.map((e) => e.StudentAcademicYearMappingId);
            academicYearCond.Id = { $in: dbStuAcaYearSubjectMappingIds };
        }

        if (
            req.body.customFilters.SectionIds &&
            req.body.customFilters.SectionIds.length > 0 &&
            req.body.customFilters.SubjectIds &&
            req.body.customFilters.SubjectIds.length > 0
        ) {
            academicYearCond.Id = {
                $in: await common.getSameValuesFromArrays([dbStuAcaYearSectionMappingIds, dbStuAcaYearSubjectMappingIds]),
            };
        }
        // get year mapping data
        let yearStudentData = await db.StudentAcademicYearMapping.findAll({
            where: academicYearCond,
            attributes: {
                include: [
                    [Sequelize.literal('Class.Name'), 'ClassName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                ],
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
            ],
        });
        let yearStudentIds = yearStudentData.map((x) => x.StudentId);

        // get all section related to students
        let dbAllStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: { StudentId: { $in: yearStudentIds } },
                },
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'SectionName']],
            },
        });
        // get all subjects related to students
        let dbAllStuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: { StudentId: { $in: yearStudentIds } },
                },
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
            },
        });

        // custom filters
        let userProfileFilter;
        let userFilter;
        // let locationFilter;
        let boardFilter;

        if (req.body.state.filter) {
            let removeValFromIndex = [];
            for (i = 0; i < req.body.state.filter.filters.length; i++) {
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Email') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Email');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ContactNumber') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'ContactNumber');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'BirthDate') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'BirthDate');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Age') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Age');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'AddressLine1') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'AddressLine1');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'NamePrefix') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'NamePrefix');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'MiddleName') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'MiddleName');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'JoiningDate') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'JoiningDate');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Gender') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Gender');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'AdharcardNumber') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'AdharcardNumber');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Username') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Username');
                    removeValFromIndex.push(i);
                }
                // if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LocationName') {
                //     locationFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], "Name")
                //     removeValFromIndex.push(i)
                // }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'BoardName') {
                    boardFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
                    removeValFromIndex.push(i);
                }
            }
            for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        }

        let { filters, sort, page, pageSize } = await common.getKendoObject(req);

        // custom sort
        if (req.body.state.sort && req.body.state.sort.length > 0 && req.body.state.sort[0].dir) {
            if (req.body.state.sort[0].field == 'Email') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'Email', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'ContactNumber') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'ContactNumber', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'BirthDate') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'BirthDate', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'Age') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'Age', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'AddressLine1') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'AddressLine1', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'NamePrefix') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'NamePrefix', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'MiddleName') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'MiddleName', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'Gender') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'Gender', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'JoiningDate') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'JoiningDate', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'AdharcardNumber') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'AdharcardNumber', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'Username') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'Username', req.body.state.sort[0].dir];
                // } else if (req.body.state.sort[0].field == 'LocationName') {
                //     sort = [{ model: db.Location, as: 'LocationIdData' }, "Name", req.body.state.sort[0].dir]
            } else if (req.body.state.sort[0].field == 'Board') {
                sort = [{ model: db.Board, as: 'BoardIdData' }, 'Name', req.body.state.sort[0].dir];
            }
        }

        // set board custom filter
        // let customFilters = {}
        if (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds.length > 0) {
            customFilters.BoardId = { $in: req.body.customFilters.BoardIds };
        }
        if (req.body.customFilters.Name && req.body.customFilters.Name.length > 0) {
            const name = req.body.customFilters.Name.trim();
            const [first, last] = name.split(' ');

            customFilters = {
                $or: [
                    { FirstName: { $like: `%${name}%` } },
                    { LastName: { $like: `%${name}%` } },
                    {
                        $and: [{ FirstName: { $like: `%${first}%` } }, { LastName: { $like: `%${last ?? ''}%` } }],
                    },
                ],
            };
        }
        if (req.body.customFilters.RollNo && req.body.customFilters.RollNo.length > 0) {
            customFilters.RollNo = req.body.customFilters.RollNo;
        }

        // student status condition
        // let statusCond = {
        //     IsInActive: false
        // }
        // if(req.body.customFilters.IsInActive === true){
        //     statusCond.IsInActive = true;
        // }

        // get students
        let responseData = await db.Student.findAndCountAll({
            where: {
                $and: [
                    { IsDeleted: false, IsStudentLeft: false },
                    { BranchId: Number(req.token.BranchId) },
                    {
                        Id: {
                            $in: yearStudentIds,
                        },
                    },
                    customFilters,
                    filters,
                ],
                ...whereConditionAcademicBranch,
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.NamePrefix'), 'NamePrefix'],
                    [Sequelize.literal('UserProfileIdData.MiddleName'), 'MiddleName'],
                    [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
                    [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
                    [Sequelize.literal('UserProfileIdData.Age'), 'Age'],
                    [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.col('Board.Name'), 'BoardName'],
                    [Sequelize.col('AcademicBranch.Name'), 'AcademicBranchName'],
                    [Sequelize.literal('Parent.FirstName'), 'ParentFirstName'],
                    [Sequelize.literal('Parent.LastName'), 'ParentLastName'],
                    [Sequelize.literal('Parent.Mobile'), 'ParentMobile'],
                    [Sequelize.literal('Parent.Gender'), 'ParentGender'],
                    [Sequelize.literal('Parent.Email'), 'ParentEmail'],
                    [Sequelize.literal('Parent.AlternateContactNumber'), 'AlternateContactNumber'],
                    [Sequelize.literal('House.Name'), 'HouseName'],
                    [Sequelize.literal('School.Name'), 'SchoolName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    where: userFilter,
                    required: userFilter ? true : false,
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                    where: userProfileFilter,
                    required: userProfileFilter ? true : false,
                },
                {
                    model: db.Board,
                    attributes: [],
                    where: boardFilter,
                    required: boardFilter ? true : false,
                },
                {
                    model: db.AcademicBranch,
                    as: 'AcademicBranch',
                    attributes: [],
                },
                {
                    model: db.Parent,
                    as: 'Parent',
                    attributes: [],
                },
                {
                    model: db.Relation,
                    as: 'Relation',
                    attributes: [],
                },
                {
                    model: db.House,
                    as: 'House',
                    attributes: [],
                },
                {
                    model: db.School,
                    as: 'School',
                    attributes: [],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        responseData.rows = JSON.parse(JSON.stringify(responseData.rows));
        responseData.rows.forEach((data) => {
            let stuAcaYearMapping = yearStudentData.filter(({ StudentId }) => StudentId === data.Id).pop();
            let sectionData = dbAllStuAcaYearSectionMapping.filter((e) => e.StudentAcademicYearMappingId == stuAcaYearMapping.Id);
            let subjectData = dbAllStuAcaYearSubjectMapping.filter((e) => e.StudentAcademicYearMappingId == stuAcaYearMapping.Id);

            let CompulsorySubjectIds = [];
            let OptionalSubjectIds = [];
            let AdditionalSubjectIds = [];
            let PracticalSubjectIds = [];
            // dbClassSubjectMapping
            //     .filter((cs) => cs.ClassId == stuAcaYearMapping.dataValues.ClassId)
            //     .forEach((row) => {
            //         if (row?.SubjectType == enums.SubjectType.Compulsory.value) {
            //             CompulsorySubjectIds.push(row.SubjectId);
            //         } else if (row?.SubjectType == enums.SubjectType.Optional.value) {
            //             OptionalSubjectIds.push(row.SubjectId);
            //         } else if (row?.SubjectType == enums.SubjectType.Additional.value) {
            //             AdditionalSubjectIds.push(row.SubjectId);
            //         } else if (row?.SubjectType == enums.SubjectType.Practical.value) {
            //             PracticalSubjectIds.push(row.SubjectId);
            //         }
            //     });

            dbAllStuAcaYearSubjectMapping
                .filter((cs) => cs.StudentAcademicYearMappingId == stuAcaYearMapping.dataValues.Id)
                .forEach((row) => {
                    if (row?.SubjectType == enums.SubjectType.Compulsory.value) {
                        CompulsorySubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Optional.value) {
                        OptionalSubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Additional.value) {
                        AdditionalSubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Practical.value) {
                        PracticalSubjectIds.push(row.SubjectId);
                    }
                });

            data.StudentAcademicYearMappingId = stuAcaYearMapping.dataValues.Id;
            data.IsDeleted = stuAcaYearMapping.IsDeleted;
            data.IsActive = stuAcaYearMapping.IsActive;
            data.TotalDays = stuAcaYearMapping.dataValues.TotalDays;
            data.PresentDays = stuAcaYearMapping.dataValues.PresentDays;
            data.ClassId = stuAcaYearMapping.dataValues.ClassId;
            data.ClassName = stuAcaYearMapping.dataValues.ClassName;
            data.LocationId = stuAcaYearMapping.dataValues.LocationId;
            data.LocationName = stuAcaYearMapping.dataValues.LocationName;
            data.SectionIds = [...new Set(sectionData.filter((e) => e.SectionId).map((e) => e.SectionId))];
            data.OldSectionIds = [...new Set(sectionData.filter((e) => e.SectionId).map((e) => e.SectionId))];
            data.SectionNames = [...new Set(sectionData.filter((e) => e.dataValues.SectionName).map((e) => e.dataValues.SectionName))].join(
                ', '
            );
            data.SubjectIds = [...new Set(subjectData.filter((e) => e.SubjectId).map((e) => e.SubjectId))];
            data.OldSubjectIds = [...new Set(subjectData.filter((e) => e.SubjectId).map((e) => e.SubjectId))];
            data.SubjectNames = [...new Set(subjectData.filter((e) => e.dataValues.SubjectName).map((e) => e.dataValues.SubjectName))].join(
                ', '
            );
            data.CompulsorySubjectIds = subjectData.filter((i) => CompulsorySubjectIds.includes(i.SubjectId)).map((i) => i.SubjectId);
            data.OptionalSubjectIds = subjectData.filter((i) => OptionalSubjectIds.includes(i.SubjectId)).map((i) => i.SubjectId);
            data.AdditionalSubjectIds = subjectData.filter((i) => AdditionalSubjectIds.includes(i.SubjectId)).map((i) => i.SubjectId);
            data.PracticalSubjectIds = subjectData.filter((i) => PracticalSubjectIds.includes(i.SubjectId)).map((i) => i.SubjectId);
            data.CompulsorySubjectNames = [
                ...new Set(subjectData.filter((i) => CompulsorySubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            ].join(', ');
            data.OptionalSubjectNames = [
                ...new Set(subjectData.filter((i) => OptionalSubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            ].join(', ');
            data.AdditionalSubjectNames = [
                ...new Set(subjectData.filter((i) => AdditionalSubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            ].join(', ');

            data.PracticalSubjectNames = [
                ...new Set(subjectData.filter((i) => PracticalSubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            ].join(', ');
        });

        // hide confidential user data
        // responseData.rows = await common.hideConfidentialData(req.userAccess, responseData.rows)

        // audit log
        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // save grid filters
        common.saveGridFilters(con.GRID_STUDENT, req.body, req.token.UserId);

        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Student by Id for edit
exports.GetStudentById = async function (req, res) {
    try {
        var whereCondition = {
            Id: Number(req.params.id),
        };
        if (req.originalUrl.includes('/getStudentByUserId')) {
            whereCondition = {
                UserId: Number(req.params.UserId),
            };
        }
        let responseData = await db.Student.findOne({
            where: {
                IsDeleted: false,
                ...whereCondition,
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.UserRoleId'), 'UserRoleId'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.AddressLine2'), 'AddressLine2'],
                    [Sequelize.literal('UserProfileIdData.City'), 'City'],
                    [Sequelize.literal('UserProfileIdData.State'), 'State'],
                    [Sequelize.literal('UserProfileIdData.Country'), 'Country'],
                    [Sequelize.literal('UserProfileIdData.PinCode'), 'PinCode'],
                    [Sequelize.literal('UserProfileIdData.NamePrefix'), 'NamePrefix'],
                    [Sequelize.literal('UserProfileIdData.MiddleName'), 'MiddleName'],
                    [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
                    [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
                    [Sequelize.literal('UserProfileIdData.Age'), 'Age'],
                    [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.literal('UserProfileIdData.BloodGroup'), 'BloodGroup'],
                    [Sequelize.literal('Parent.FirstName'), 'ParentFirstName'],
                    [Sequelize.literal('Parent.LastName'), 'ParentLastName'],
                    [Sequelize.literal('Parent.Mobile'), 'ParentMobile'],
                    [Sequelize.literal('Parent.Gender'), 'ParentGender'],
                    [Sequelize.literal('Parent.Email'), 'ParentEmail'],
                    [Sequelize.literal('Parent.AlternateContactNumber'), 'AlternateContactNumber'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
                {
                    model: db.Parent,
                    as: 'Parent',
                    attributes: ['Id', 'Image', 'FirstName', 'LastName', 'Mobile', 'Gender', 'Email', 'AlternateContactNumber'],
                },
                {
                    model: db.Relation,
                    as: 'Relation',
                    attributes: ['Id', 'Name'],
                },
                {
                    model: db.School,
                    as: 'School',
                    attributes: ['Id', 'Name'],
                },
            ],
            raw: true,
            nest: true,
        });

        if (!responseData) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.ERR_STUDENT_NOT_FOUND,
            });
        }

        req.params.id = responseData.Id;

        let studentYearMapping = await db.StudentAcademicYearMapping.findOne({
            attributes: {
                include: [
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Location.Name'), 'LocationName'],
                ],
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
            ],
            where: {
                StudentId: Number(req.params.id),
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
            },
            raw: true,
        });

        if (!studentYearMapping) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.ERR_STUDENT_DATA_NOT_FOUND,
            });
        }

        // get student section mapping
        let dbStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            where: {
                StudentAcademicYearMappingId: studentYearMapping.Id,
            },
            raw: true,
        });

        // get student subject mapping
        let dbStuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            attributes: {
                include: [[Sequelize.col('Subject.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            where: {
                StudentAcademicYearMappingId: studentYearMapping.Id,
            },
            raw: true,
        });

        // let dbClassSubjectMapping = await db.ClassSubjectMapping.findAll({
        //     where: {
        //         ClassId: studentYearMapping.ClassId,
        //     },
        //     raw: true,
        // });

        // let CompulsorySubjectIds = [];
        // let OptionalSubjectIds = [];
        // let AdditionalSubjectIds = [];
        // let PracticalSubjectIds = [];

        // dbClassSubjectMapping.forEach((row) => {
        //     if (row?.SubjectType == enums.SubjectType.Compulsory.value) {
        //         CompulsorySubjectIds.push(row.SubjectId);
        //     } else if (row?.SubjectType == enums.SubjectType.Optional.value) {
        //         OptionalSubjectIds.push(row.SubjectId);
        //     } else if (row?.SubjectType == enums.SubjectType.Additional.value) {
        //         AdditionalSubjectIds.push(row.SubjectId);
        //     } else if (row?.SubjectType == enums.SubjectType.Practical.value) {
        //         PracticalSubjectIds.push(row.SubjectId);
        //     }
        // });

        responseData.CompulsorySubjectIds = dbStuAcaYearSubjectMapping
            .filter((i) => i.SubjectType == enums.SubjectType.Compulsory.value)
            .map((i) => i.SubjectId);
        responseData.OptionalSubjectIds = dbStuAcaYearSubjectMapping
            .filter((i) => i.SubjectType == enums.SubjectType.Optional.value)
            .map((i) => i.SubjectId);
        responseData.AdditionalSubjectIds = dbStuAcaYearSubjectMapping
            .filter((i) => i.SubjectType == enums.SubjectType.Additional.value)
            .map((i) => i.SubjectId);
        responseData.PracticalSubjectIds = dbStuAcaYearSubjectMapping
            .filter((i) => i.SubjectType == enums.SubjectType.Practical.value)
            .map((i) => i.SubjectId);

        responseData.CompulsorySubjectNames = dbStuAcaYearSubjectMapping
            .filter((i) => i.SubjectType == enums.SubjectType.Compulsory.value)
            .map((i) => i.Name)
            .join(', ');
        responseData.OptionalSubjectNames = dbStuAcaYearSubjectMapping
            .filter((i) => i.SubjectType == enums.SubjectType.Optional.value)
            .map((i) => i.Name)
            .join(', ');
        responseData.AdditionalSubjectNames = dbStuAcaYearSubjectMapping
            .filter((i) => i.SubjectType == enums.SubjectType.Additional.value)
            .map((i) => i.Name)
            .join(', ');
        responseData.PracticalSubjectNames = dbStuAcaYearSubjectMapping
            .filter((i) => i.SubjectType == enums.SubjectType.Practical.value)
            .map((i) => i.Name)
            .join(', ');

        responseData.StudentAcademicYearMappingId = studentYearMapping.Id;
        responseData.IsDeleted = studentYearMapping.IsDeleted;
        responseData.IsActive = studentYearMapping.IsActive;
        responseData.TotalDays = studentYearMapping.TotalDays;
        responseData.PresentDays = studentYearMapping.PresentDays;
        responseData.LocationId = studentYearMapping.LocationId;
        responseData.LocationName = studentYearMapping.LocationName;
        responseData.ClassId = studentYearMapping.ClassId;
        responseData.ClassName = studentYearMapping.ClassName;
        responseData.SectionIds = dbStuAcaYearSectionMapping.map((e) => e.SectionId);
        responseData.SectionNames = dbStuAcaYearSectionMapping.map((e) => e.Name).join(', ');
        responseData.OldSectionIds = dbStuAcaYearSectionMapping.map((e) => e.SectionId);
        responseData.SubjectIds = dbStuAcaYearSubjectMapping.map((e) => e.SubjectId);
        responseData.OldSubjectIds = dbStuAcaYearSubjectMapping.map((e) => e.SubjectId);
        responseData.Documents = responseData.Documents ? JSON.parse(responseData.Documents) : null;
        responseData.MotherPhotograph = responseData.MotherPhotograph ? JSON.parse(responseData.MotherPhotograph) : null;
        responseData.FatherPhotograph = responseData.FatherPhotograph ? JSON.parse(responseData.FatherPhotograph) : null;
        // responseData.Image = responseData.Parent.Image ? JSON.parse(responseData.Parent.Image) : null;
        responseData.Image = responseData.Parent.Image
            ? typeof responseData.Parent.Image == 'string' && responseData.Parent.Image.startsWith('"')
                ? JSON.parse(responseData.Parent.Image)
                : responseData.Parent.Image
            : null;
        responseData.RelationName = responseData?.Relation?.Name;
        responseData.RelationId = responseData?.Relation?.Id;
        responseData.SchoolName = responseData?.School?.Name;
        responseData.SchoolId = responseData?.School?.Id;

        // hide confidential user data
        // responseData = await common.hideConfidentialData(req.userAccess, responseData)

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        responseData.InstituteName = dbInstitute.Name;

        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.FirstName,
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

//Get Students Academic Year Wise
exports.GetStudentByAcademicYearId = async function (req, res) {
    try {
        var userProfileCondition = {};
        const { academicYearId } = req.query;
        let whereClause = {
            IsDeleted: false,
            IsActive: true,
        };
        var whereConditionAcademicBranch = {
            BranchId: Number(req.token.BranchId),
        };
        if (academicYearId) {
            whereClause.AcademicYearId = academicYearId;
        }
        if (req?.query?.AcademicBranchId) {
            whereConditionAcademicBranch.AcademicBranchId = req?.query?.AcademicBranchId;
        }

        if (req?.query?.BloodGroupType) {
            userProfileCondition.BloodGroup = req?.query?.BloodGroupType;
        }
        let responseData = await db.StudentAcademicYearMapping.findAndCountAll({
            where: whereClause,
            attributes: [
                [Sequelize.col('Student.UserProfile.UserRoleId'), 'UserRoleId'],
                [Sequelize.col('Student.UserProfile.UserProfileImage'), 'UserProfileImage'],
                [Sequelize.col('Student.UserProfile.Email'), 'Email'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UserProfile.AddressLine1'), 'AddressLine1'],
                [Sequelize.col('Student.UserProfile.AddressLine2'), 'AddressLine2'],
                [Sequelize.col('Student.UserProfile.City'), 'City'],
                [Sequelize.col('Student.UserProfile.State'), 'State'],
                [Sequelize.col('Student.UserProfile.Country'), 'Country'],
                [Sequelize.col('Student.UserProfile.PinCode'), 'PinCode'],
                [Sequelize.col('Student.UserProfile.NamePrefix'), 'NamePrefix'],
                [Sequelize.col('Student.UserProfile.BirthDate'), 'BirthDate'],
                [Sequelize.col('Student.UserProfile.Age'), 'Age'],
                [Sequelize.col('Student.UserProfile.Gender'), 'Gender'],
                [Sequelize.col('Student.UserProfile.BloodGroup'), 'BloodGroup'],
                [Sequelize.col('Student.UserProfile.CompanyName'), 'CompanyName'],
                [Sequelize.col('Student.FirstName'), 'FirstName'],
                [Sequelize.col('Student.LastName'), 'LastName'],
                [Sequelize.col('Student.RollNo'), 'RollNo'],
                [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                [Sequelize.col('Student.FatherName'), 'FatherName'],
                [Sequelize.col('Student.FatherOccupation'), 'FatherOccupation'],
                [Sequelize.col('Student.UserId'), 'UserId'],
            ],
            include: [
                {
                    model: db.Student,
                    as: 'Student',
                    where: {
                        UserId: { $ne: req.token.UserId },
                        ...whereConditionAcademicBranch,
                    },
                    required: true,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                            where: {
                                ...userProfileCondition,
                            },
                        },
                    ],
                },
            ],
            raw: true,
            nest: true,
        });

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

//Get Students by filter
exports.GetStudentsByFilter = async function (req, res) {
    try {
        // eslint-disable-next-line no-unused-vars
        let { filters, sort, page, pageSize } = await common.getKendoObject(req);

        var whereCondition = {};
        var studentWhereCondition = {};
        var userProfileCondition = {};

        if (req?.body?.customFilters?.AcademicYearId) {
            whereCondition.AcademicYearId = Number(req?.body?.customFilters?.AcademicYearId);
        }
        if (req?.body?.customFilters?.LocationId) {
            whereCondition.LocationId = req?.body?.customFilters?.LocationId;
        }
        if (req?.body?.customFilters?.AcademicBranchId) {
            studentWhereCondition.AcademicBranchId = req?.body?.customFilters?.AcademicBranchId;
        }
        if (req?.body?.customFilters?.IsAlumina == true) {
            studentWhereCondition.IsAlumina = true;
        }
        if (req?.body?.customFilters?.BloodGroupType) {
            userProfileCondition.BloodGroup = req?.body?.customFilters?.BloodGroupType;
        }
        let responseData = await db.StudentAcademicYearMapping.findAndCountAll({
            where: {
                IsDeleted: false,
                IsActive: true,
                ...whereCondition,
            },
            attributes: [
                [Sequelize.col('Student.UserProfile.UserRoleId'), 'UserRoleId'],
                [Sequelize.col('Student.UserProfile.Email'), 'Email'],
                [Sequelize.col('Student.UserProfile.UserProfileImage'), 'UserProfileImage'],
                [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                [Sequelize.col('Student.UserProfile.BloodGroup'), 'BloodGroup'],
                [Sequelize.col('Student.FirstName'), 'FirstName'],
                [Sequelize.col('Student.LastName'), 'LastName'],
                [Sequelize.col('Student.Id'), 'StudentId'],
                [Sequelize.col('Student.AcademicBranch.Name'), 'AcademicBranchName'],
                [Sequelize.col('Student.UserId'), 'UserId'],
            ],
            include: [
                {
                    model: db.Student,
                    as: 'Student',
                    where: {
                        BranchId: Number(req.token.BranchId),
                        ...studentWhereCondition,
                    },
                    required: true,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfile',
                            attributes: [],
                            where: {
                                ...userProfileCondition,
                            },
                        },
                        {
                            model: db.AcademicBranch,
                            as: 'AcademicBranch',
                            attributes: [],
                        },
                    ],
                },
            ],
            offset: page,
            limit: pageSize,
            raw: true,
            nest: true,
        });

        return res.json({
            status: HttpStatusCode.OK,
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
// student bulk import
exports.BulkImportStudent = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        }
        // set loop_count
        let loop_count = 1;
        if (req.body.DataToImport.length > Number(process.env.IMPORT_FREQUENCY)) {
            loop_count += req.body.DataToImport.length / Number(process.env.IMPORT_FREQUENCY);
        }

        const SchoolSrObj = {};

        for (let i = 1; i <= loop_count; i++) {
            // set data to import
            let dataToImport = req.body.DataToImport.slice(
                i * Number(process.env.IMPORT_FREQUENCY) - Number(process.env.IMPORT_FREQUENCY),
                i * Number(process.env.IMPORT_FREQUENCY)
            );

            if (dataToImport.length > 0) {
                // create bulk user entries and send credential email
                let dbUsersCreated = await userController.bulkCreateUser(dataToImport, req.token, Number(req.token.BranchId), transaction);
                if (dbUsersCreated.status != HttpStatusCode.OK) {
                    await common.rollbackTransaction(transaction);
                    return res.json({
                        status: dbUsersCreated.status,
                        data: dbUsersCreated.data,
                    });
                }

                // Create bulk student entries with additional fields
                const studentData = [];

                for (const [index, user] of dbUsersCreated.data.entries()) {
                    // const originalData = dataToImport.find((d) => (d.Email && d.Email == user.Email) || (d.ContactNumber && d.ContactNumber == user.ContactNumber));

                    const originalData = dataToImport[index]; // Direct index access

                    const CachedSchoolSr = SchoolSrObj[originalData.BoardId];

                    var schoolSrNo;
                    if (CachedSchoolSr) {
                        schoolSrNo = incrementSchoolSr(CachedSchoolSr);
                        SchoolSrObj[originalData.BoardId] = schoolSrNo;
                    } else {
                        // Generate unique SchoolSrNo with sequence offset
                        const newSchoolSrNo = await generateSchoolSrNo(
                            {
                                body: { BoardId: originalData.BoardId },
                                token: {
                                    AcademicYearId: req.token.AcademicYearId,
                                    BranchId: req.token.BranchId,
                                },
                            },
                            0, // Sequence offset for the current student
                            transaction
                        );

                        schoolSrNo = newSchoolSrNo;
                        SchoolSrObj[originalData.BoardId] = newSchoolSrNo;
                    }

                    const userObj = {
                        // ...user,
                        UserId: user.UserId,
                        UserProfileId: user.UserProfileId,
                        FirstName: user.FirstName,
                        LastName: user.LastName,
                        RollNo: user.RollNo,
                        SchoolSrNo: schoolSrNo,
                        EnrolmentNo: user.EnrolmentNo,
                        BeaconId: user.BeaconId,
                        FatherName: user.FatherName,
                        FatherOccupation: user.FatherOccupation || null,
                        MotherName: user.MotherName,
                        MotherOccupation: user.MotherOccupation || null,
                        ParentEmail: user.ParentEmail,
                        ParentMobile: user.ParentMobile || null,
                        LocationId: user.LocationId,
                        BoardId: user.BoardId,
                        DateOfAdmission: user.DateOfAdmission,
                        CasteCategoryId: user?.CasteCategoryId || null,
                        HouseId: originalData.HouseId, // Assign the house with the lowest count
                        ReligionId: user.ReligionId,
                        SchoolId: user.SchoolId,
                        BranchId: Number(req.token.BranchId),
                        UIDNumber: originalData.UIDNumber,
                        PENNumber: originalData.PENNumber,
                        PreviousSchool: originalData.PreviousSchool || null,
                        MotherAadhaarNo: originalData.MotherAadhaarNo ? originalData.MotherAadhaarNo?.toString() : null,
                        FatherAadhaarNo: originalData.FatherAadhaarNo ? originalData.FatherAadhaarNo?.toString() : null,
                        PermanentAddress: originalData.PermanentAddress,
                        PlaceOfBirth: originalData.PlaceOfBirth,
                        GRNumber: originalData.GRNumber,
                        FatherContactNumberOffice: originalData.FatherContactNumberOffice,
                        MotherContactNumberOffice: originalData.MotherContactNumberOffice,
                        NameAsPerAdharCard: originalData?.NameAsPerAdharCard?.trim() || null,
                        Email: originalData?.Email?.trim() || null,
                        IsRte: originalData?.IsRte == 1 ? true : false,
                        IsActivity: originalData?.IsActivity == 1 ? true : false,
                        IsNewStudent: originalData?.IsNewStudent == 1 ? true : false,
                        CreatedBy: req.token.UserId,
                        CreatedOn: await common.getDate(),
                    };
                    studentData.push(userObj);
                }

                // create bulk student entries
                let studentCreated = await db.Student.bulkCreate(studentData, {
                    returning: true,
                    transaction,
                });

                // update mapping entries
                await createMappingEntries(dataToImport, studentCreated, req, transaction);

                await bulkCreateParent(dataToImport, req, transaction);
            }
        }

        // update setup assistant data
        if (req.body.IsUpdateSetupAssistant)
            await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Students', transaction);
        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToImport
        );
        await transaction.commit();
        res.json({
            status: HttpStatusCode.OK,
            data: con.STUDENT_BULK_IMPORTED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

async function bulkCreateParent(dataToImport, req, transaction = null) {
    const parentsToCreate = [];
    const studentUpdates = [];
    const parentLookup = new Set();

    // Fetch existing parents from the database
    const dbParents = await db.Parent.findAll({
        attributes: ['Id', 'FirstName', 'LastName', 'Mobile', 'Email'],
        where: {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
            [Op.or]: [
                { Mobile: { [Op.in]: dataToImport.map((i) => i.ParentMobile).filter(Boolean) } },
                { Email: { [Op.in]: dataToImport.map((i) => i.ParentEmail).filter(Boolean) } },
            ],
        },
        raw: true,
        transaction,
    });

    // Fetch default permission set
    const dbDefaultPermission = await db.PermissionSet.findOne({
        where: {
            Name: 'Default',
            BranchId: 0,
            RoleId: enums.UserRole.Parent.value,
        },
        raw: true,
    });

    // Process data and check for existing parents
    const dataToReIterate = [];

    dataToImport.forEach((item) => {
        const existingParent = dbParents.find(
            (parent) =>
                (item.ParentMobile && parent.Mobile && parent.Mobile === item.ParentMobile) ||
                (item.ParentEmail && parent.Email && parent.Email === item.ParentEmail)
        );

        if (existingParent) {
            // If either mobile or email already exists, link student to this parent
            studentUpdates.push({
                Id: item.StudentId,
                ParentId: existingParent.Id,
                RelationId: item.RelationId,
            });
        } else {
            dataToReIterate.push(item);

            // Ensure unique parent entries for bulk insert
            const key = `${item.ParentMobile}-${item.ParentEmail}`;
            if (!parentLookup.has(key)) {
                parentsToCreate.push({
                    UserRoleId: enums.UserRole.Parent.value,
                    FirstName: item.ParentFirstName,
                    LastName: item.ParentLastName,
                    ContactNumber: item.ParentMobile,
                    AlternateContactNumber: item.AlternateContactNumber || null,
                    Email: item.ParentEmail,
                    Gender: item.ParentGender || null,
                    BranchId: Number(req.token.BranchId),
                    PermissionSetId: dbDefaultPermission?.Id || null,
                });
                parentLookup.add(key);
            }
        }
    });

    // Bulk create parents if needed
    if (parentsToCreate.length > 0) {
        const dbUsersCreated = await userController.bulkCreateUser(parentsToCreate, req.token, Number(req.token.BranchId), transaction);
        if (dbUsersCreated.status !== HttpStatusCode.OK) {
            throw new Error('Error in creating Users for parent profile.');
        }

        // Map created parent users to Parent table entries
        const parentsData = dbUsersCreated.data.map((user) => ({
            FirstName: user.FirstName,
            LastName: user.LastName,
            Gender: user.Gender,
            Email: user.Email,
            Mobile: user.ContactNumber,
            AlternateContactNumber: user.AlternateContactNumber || null,
            UserId: user.UserId,
            UserProfileId: user.UserProfileId,
            BranchId: Number(req.token.BranchId),
        }));

        // Bulk insert new parents
        const createdParents = await db.Parent.bulkCreate(parentsData, { transaction, returning: true });
        const createdParentsMap = Object.fromEntries(createdParents.map((p) => [`${p.Mobile}-${p.Email}`, p.Id]));

        // Update student records with new ParentId
        dataToReIterate.forEach((dr) => {
            const key = `${dr.ParentMobile}-${dr.ParentEmail}`;
            if (createdParentsMap[key]) {
                studentUpdates.push({
                    Id: dr.StudentId,
                    ParentId: createdParentsMap[key],
                    RelationId: dr?.RelationId || null,
                });
            }
        });
    }

    // Bulk update student ParentId
    if (studentUpdates.length > 0) {
        await common.myBulkUpdate(studentUpdates, db.Student, 'Id', transaction);
    }

    return true;
}
// function getHouseWithMinCount(data) {
//     if (!data || typeof data !== 'object') {
//         throw new Error('Invalid input: Data should be an object.');
//     }

//     let minHouse = null;
//     let minCount = Infinity;

//     for (const [house, count] of Object.entries(data)) {
//         if (count < minCount) {
//             minCount = count;
//             minHouse = house;
//         }
//     }

//     return minHouse ? Number(minHouse) : null;
// }
async function validateData(req, res) {
    try {
        const dataToImport = _.sortBy(req.body.DataToImport, ['HouseId']);
        const branchId = Number(req.token.BranchId);
        const academicYearId = req.token.AcademicYearId;
        const studentRole = enums.UserRole.Student.value;
        const parentRole = enums.UserRole.Parent.value;

        const formatPhoneNumber = (number) => {
            if (!number || number?.length === 0) return null;
            const digits = number?.toString()?.trim()?.replace(/\D+/g, '');
            return digits?.length > 0 ? `+${digits}` : null;
        };
        const userCond = { ContactNumber: [], Email: [] };
        const sections = new Set();
        const subjects = new Set();

        dataToImport.forEach((element) => {
            if (element.Section) element.Section.forEach((sec) => sections.add(sec));
            if (element.CompulsorySubjectNames) element.CompulsorySubjectNames.forEach((sub) => subjects.add(sub));
            if (element.OptionalSubjectNames) element.OptionalSubjectNames.forEach((sub) => subjects.add(sub));
            if (element.AdditionalSubjectNames) element.AdditionalSubjectNames.forEach((sub) => subjects.add(sub));
            if (element.PracticalSubjectNames) element.PracticalSubjectNames.forEach((sub) => subjects.add(sub));

            const studentPhone = formatPhoneNumber(element.ContactNumber);
            if (studentPhone) userCond.ContactNumber.push(studentPhone);
            if (element.Email) userCond.Email.push(element.Email.toLowerCase());

            const parentPhone = formatPhoneNumber(element.ParentMobile);
            if (parentPhone) userCond.ContactNumber.push(parentPhone);
            if (element.ParentEmail) userCond.Email.push(element.ParentEmail.toLowerCase());
        });

        const dbExistingUsers = await db.UserProfile.findAll({
            where: {
                [Op.or]: [{ ContactNumber: { [Op.in]: userCond.ContactNumber } }, { Email: { [Op.in]: userCond.Email } }],
                UserRoleId: { [Op.in]: [parentRole, studentRole] },
                IsDeleted: false,
                BranchId: branchId,
            },
            attributes: ['Id', 'ContactNumber', 'Email', 'UserRoleId'],
            raw: true,
        });

        const studentMobile = new Set();
        const studentEmail = new Set();
        const parentMobile = new Set();
        const parentEmail = new Set();

        dbExistingUsers.forEach((user) => {
            if (user.UserRoleId === parentRole) {
                parentMobile.add(user.ContactNumber);
                if (user.Email) parentEmail.add(user.Email.toLowerCase());
            } else {
                studentMobile.add(user.ContactNumber);
                if (user.Email) studentEmail.add(user.Email.toLowerCase());
            }
        });

        const defaultSection = await db.Section.findOne({
            where: { BranchId: branchId, IsDefault: true, IsDeleted: false },
            raw: true,
        });

        const dbHouses = await db.House.findAll({
            attributes: ['Id', 'Name'],
            where: { IsDeleted: false, BranchId: branchId },
            raw: true,
        });

        const dbStudentHouses = await db.StudentAcademicYearMapping.findAll({
            attributes: [
                'ClassId',
                [Sequelize.col('Student.HouseId'), 'HouseId'],
                [Sequelize.col('StudentAcademicYearSectionMappings.SectionId'), 'SectionId'],
                [Sequelize.fn('COUNT', Sequelize.col('Student.Id')), 'StudentCount'],
                [Sequelize.col('Student.UserProfile.Gender'), 'Gender'],
            ],
            where: { IsDeleted: false, IsActive: true, AcademicYearId: academicYearId },
            include: [
                {
                    model: db.Student,
                    as: 'Student',
                    attributes: [],
                    required: true,
                    where: { IsDeleted: false, BranchId: branchId, HouseId: { [Op.ne]: null } },
                    include: [{ model: db.UserProfile, as: 'UserProfile', attributes: [], where: { Gender: { [Op.ne]: null } } }],
                },
                { model: db.StudentAcademicYearSectionMapping, as: 'StudentAcademicYearSectionMappings', attributes: [], required: true },
            ],
            group: [
                'ClassId',
                Sequelize.col('Student.HouseId'),
                Sequelize.col('StudentAcademicYearSectionMappings.SectionId'),
                Sequelize.col('Student.UserProfile.Gender'),
            ],
            raw: true,
        });

        const dbClasses = await db.Class.findAll({
            where: { Name: { [Op.in]: dataToImport.map((e) => e.Class) }, IsDeleted: false, BranchId: branchId },
            attributes: ['Id', 'Name', 'IsMultiSection'],
            include: [{ model: db.ClassSectionMapping, include: [{ model: db.Section }] }],
            raw: true,
            nest: true,
        });

        const houseCountMap = dbClasses.reduce((map, cls) => {
            if (!map[cls.Id]) map[cls.Id] = {};
            const sectionId = cls?.ClassSectionMappings?.SectionId;
            if (sectionId) {
                if (!map[cls.Id][sectionId]) map[cls.Id][sectionId] = {};
                dbHouses.forEach((h) => {
                    if (!map[cls.Id][sectionId][h.Id]) map[cls.Id][sectionId][h.Id] = { 1: 0, 2: 0, 3: 0 };
                    dbStudentHouses
                        .filter((sh) => sh.ClassId === cls.Id && sh.SectionId === sectionId && sh.HouseId === h.Id)
                        .forEach((ch) => {
                            map[cls.Id][sectionId][h.Id][ch.Gender] = ch?.StudentCount || 0;
                        });
                });
            }
            return map;
        }, {});

        const dbLocations = await db.Location.findAll({
            where: { Name: { [Op.in]: dataToImport.map((e) => e.Location) }, IsDeleted: false, BranchId: branchId },
            attributes: ['Id', 'Name'],
        });
        const dbBoards = await db.Board.findAll({
            where: { Name: { [Op.in]: dataToImport.map((e) => e.Board) }, IsDeleted: false, BranchId: branchId },
            attributes: ['Id', 'Name'],
        });
        const dbCasteCategories = await db.CasteCategory.findAll({
            where: { Name: { [Op.in]: dataToImport.map((e) => e.CasteCategory) }, IsDeleted: false, BranchId: branchId },
            attributes: ['Id', 'Name'],
        });
        const dbReligions = await db.Religion.findAll({
            where: { Name: { [Op.in]: dataToImport.map((e) => e.Religion) }, IsDeleted: false, BranchId: branchId },
            attributes: ['Id', 'Name'],
        });
        const dbRelations = await db.Relation.findAll({
            where: { Name: { [Op.in]: dataToImport.map((e) => e.Relation) }, IsDeleted: false },
            attributes: ['Id', 'Name'],
        });
        const dbSchool = await db.School.findAll({
            where: { Name: { [Op.in]: dataToImport.map((e) => e.PreviousSchool) }, IsDeleted: false },
            attributes: ['Id', 'Name'],
        });
        const dbSections = await db.Section.findAll({
            where: { Name: { [Op.in]: Array.from(sections) }, BranchId: branchId, IsDeleted: false },
            attributes: ['Id', 'Name'],
        });
        const dbSubjects = await db.Subject.findAll({
            where: { Name: { [Op.in]: Array.from(subjects) }, BranchId: branchId, IsDeleted: false },
            attributes: ['Id', 'Name'],
        });
        const dbClassSectionMappings = await db.ClassSectionMapping.findAll({
            where: { ClassId: { [Op.in]: dbClasses.map((ele) => ele.Id) } },
            attributes: ['SectionId', 'ClassId'],
        });
        const dbClassSubjectMappings = await db.ClassSubjectMapping.findAll({
            where: { ClassId: { [Op.in]: dbClasses.map((ele) => ele.Id) } },
            attributes: ['SubjectId', 'ClassId', 'SubjectType'],
        });
        const dbPermissionSets = await db.PermissionSet.findAll({
            where: {
                Name: { [Op.in]: dataToImport.map((e) => e.PermissionSet) },
                BranchId: branchId,
                RoleId: enums.UserRole.Faculty.value,
            },
        });
        const dbDefaultPermission = await db.PermissionSet.findOne({ where: { Name: 'Default', BranchId: 0, RoleId: studentRole } });

        const permissionSetMap = new Map(dbPermissionSets.map((ele) => [ele.Name.trim().toLowerCase(), ele.Id]));
        const classMap = new Map(dbClasses.map((cls) => [cls.Name.toLowerCase(), cls]));
        const locationMap = new Map(dbLocations.map((loc) => [loc.Name.toLowerCase(), loc.Id]));
        const boardMap = new Map(dbBoards.map((board) => [board.Name.toLowerCase(), board.Id]));
        const casteCategoryMap = new Map(dbCasteCategories.map((cat) => [cat.Name.toLowerCase(), cat.Id]));
        const religionMap = new Map(dbReligions.map((rel) => [rel.Name.toLowerCase(), rel.Id]));
        const relationMap = new Map(dbRelations.map((rel) => [rel.Name.toLowerCase(), rel.Id]));
        const sectionMap = new Map(dbSections.map((sec) => [sec.Name.toLowerCase(), sec.Id]));
        const subjectMap = new Map(dbSubjects.map((sub) => [sub.Name.toLowerCase(), sub.Id]));
        const houseMap = new Map(dbHouses.map((house) => [house.Name.toLowerCase(), house.Id]));
        const schoolMap = new Map(dbSchool.map((sch) => [sch.Name.toLowerCase(), sch.Id]));

        const getHouseWithMinCount = (houseCounts, gender) => {
            if (!houseCounts) return null;
            let minCount = Infinity;
            let minHouseId = null;
            for (const houseId in houseCounts) {
                const genderCount = houseCounts[houseId][gender] || 0;
                if (genderCount < minCount) {
                    minCount = genderCount;
                    minHouseId = Number(houseId);
                }
            }
            return minHouseId;
        };

        const errResponseData = dataToImport
            .map((data) => {
                const errObj = { srNo: data.SrNo, error: [] };
                data.UserRoleId = studentRole;
                data.ContactNumber = formatPhoneNumber(data.ContactNumber);
                data.ParentMobile = formatPhoneNumber(data.ParentMobile);
                data.AlternateContactNumber = formatPhoneNumber(data.AlternateContactNumber);
                data.FatherContactNumberOffice = formatPhoneNumber(data.FatherContactNumberOffice);
                data.MotherContactNumberOffice = formatPhoneNumber(data.MotherContactNumberOffice);

                if (data.Email) data.Email = data.Email.trim()?.toLowerCase() || null;
                if (data.ParentEmail) data.ParentEmail = data.ParentEmail.trim()?.toLowerCase() || null;

                if (data.Email && (studentEmail.has(data.Email) || parentEmail.has(data.Email)))
                    errObj.error.push(`Duplicate Email: ${data.Email}`);
                if (data.ParentEmail && studentEmail.has(data.ParentEmail))
                    errObj.error.push(`Duplicate Parent Email: ${data.ParentEmail}`);

                const permissionSetId = permissionSetMap.get(data.PermissionSet?.toLowerCase());
                if (!permissionSetId && data.PermissionSet && data.PermissionSet !== 'Default')
                    errObj.error.push(
                        con.ERR_PERMISSION_SET_NOT_FOUND.replace('NAME', data.PermissionSet).replace(
                            'USER_ROLE',
                            enums.UserRole.Student.key
                        )
                    );
                data.PermissionSetId = permissionSetId || dbDefaultPermission.Id;

                if (!data.Class) errObj.error.push(`Class Is Required.`);

                const classObj = classMap.get(data.Class?.toLowerCase());
                if (data.Class && !classObj) errObj.error.push(con.ERR_INVALID_CLASS.replace('NAME', data.Class));
                data.ClassId = classObj?.Id;

                if (!data.Location) errObj.error.push(`Location Is Required.`);

                if (data.Location && !locationMap.get(data.Location?.toLowerCase()))
                    errObj.error.push(con.ERR_INVALID_LOCATION.replace('NAME', data.Location));
                data.LocationId = locationMap.get(data.Location?.toLowerCase());

                if (!data.Board) errObj.error.push(`Board Is Required.`);

                if (data.Board && !boardMap.get(data.Board?.toLowerCase()))
                    errObj.error.push(con.ERR_INVALID_BOARD.replace('NAME', data.Board));
                data.BoardId = boardMap.get(data.Board?.toLowerCase());

                if (data.CasteCategory && !casteCategoryMap.get(data.CasteCategory?.trim()?.toLowerCase()))
                    errObj.error.push(con.ERR_INVALID_CASTE_CATEGORY.replace('NAME', data.CasteCategory));
                data.CasteCategoryId = casteCategoryMap.get(data.CasteCategory?.trim()?.toLowerCase());

                if (data.Religion && !religionMap.get(data.Religion?.trim()?.toLowerCase()))
                    errObj.error.push(con.ERR_INVALID_RELIGON.replace('NAME', data.Religion));
                data.ReligionId = religionMap.get(data.Religion?.trim()?.toLowerCase());

                if (data.Relation && !relationMap.get(data.Relation?.trim()?.toLowerCase()))
                    errObj.error.push(con.ERR_INVALID_RELATION.replace('NAME', data.Relation));
                data.RelationId = relationMap.get(data.Relation?.trim()?.toLowerCase());

                if (data.PreviousSchool && !schoolMap.get(data.PreviousSchool?.trim()?.toLowerCase()))
                    errObj.error.push(con.ERR_INVALID_SCHOOL.replace('NAME', data.PreviousSchool));
                data.SchoolId = data?.PreviousSchool ? schoolMap.get(data.PreviousSchool?.trim()?.toLowerCase()) : null;

                if (!data?.Section?.length) errObj.error.push(`Section Is Required.`);

                data.SectionIds =
                    (data?.Section &&
                        data?.Section?.map((sec) => {
                            const secId = sectionMap.get(sec.toLowerCase());
                            if (!secId) errObj.error.push(con.ERR_INVALID_SECTION.replace('NAME', sec));
                            else if (!dbClassSectionMappings.some((cs) => cs.SectionId === secId && cs.ClassId === data.ClassId))
                                errObj.error.push(con.ERR_SECTION_NOT_ASSOCIATE_WITH_CLASS.replace('SECTION', sec));
                            return secId;
                        })) ||
                    [];

                if (!data.SectionIds.length && classObj?.IsMultiSection === false) data.SectionIds.push(defaultSection.Id);

                if (!data.Gender) errObj.error.push(`Gender Is Required.`);

                if (data.Gender && ![1, 2, 3].includes(data.Gender))
                    errObj.error.push(con.ERR_INVALID_GENDER.replace('NAME', data.Gender || 'Unknown'));

                if (data.IsNewStudent && ![0, 1].includes(data.IsNewStudent)) errObj.error.push(con.ERR_INVALID_ISNEWSTUDENT);

                if (data.IsRte && ![0, 1].includes(data.IsRte)) errObj.error.push(con.ERR_INVALID_ISRTE);

                if (data.IsActivity && ![0, 1].includes(data.IsActivity)) errObj.error.push(con.ERR_INVALID_ISACTIVITY);

                if (data.IsActivity == true && data.IsRte == false) errObj.error.push(con.ERR_ISACTIVITY_YES_AND_ISRTE_NO);

                if (data.ClassId && data.SectionIds.length && data.Gender && [1, 2, 3].includes(data.Gender)) {
                    if (data.House) {
                        const houseId = houseMap.get(data.House?.toLowerCase());
                        if (!houseId) errObj.error.push(con.ERR_INVALID_HOUSE.replace('NAME', data.House));
                        else {
                            data.HouseId = houseId;
                            houseCountMap[data.ClassId][data.SectionIds[0]][houseId][data.Gender] =
                                (houseCountMap[data.ClassId][data.SectionIds[0]][houseId][data.Gender] || 0) + 1;
                        }
                    } else {
                        const houseWithMinCount = getHouseWithMinCount(houseCountMap[data.ClassId][data.SectionIds[0]], data.Gender);
                        if (houseWithMinCount) {
                            houseCountMap[data.ClassId][data.SectionIds[0]][houseWithMinCount][data.Gender] += 1;
                            data.HouseId = houseWithMinCount;
                        }
                    }
                }

                // All subject Ids for this Student's Class
                var comSubIds = [];
                var optSubIds = [];
                var addSubIds = [];
                var praSubIds = [];

                dbClassSubjectMappings
                    .filter((i) => i.ClassId == data.ClassId)
                    .map((i) => {
                        if (i.SubjectType == enums.SubjectType.Compulsory.value) {
                            comSubIds.push(i.SubjectId);
                        } else if (i.SubjectType == enums.SubjectType.Optional.value) {
                            optSubIds.push(i.SubjectId);
                        } else if (i.SubjectType == enums.SubjectType.Additional.value) {
                            addSubIds.push(i.SubjectId);
                        } else if (i.SubjectType == enums.SubjectType.Practical.value) {
                            praSubIds.push(i.SubjectId);
                        }
                    });

                data.CompulsorySubjectIds = [];
                data?.CompulsorySubjectNames &&
                    data?.CompulsorySubjectNames?.forEach((sub) => {
                        const subId = subjectMap.get(sub.toLowerCase());
                        if (!subId) errObj.error.push(con.ERR_COMPULSORY_INVALID_SUBJECT.replace('NAME', sub));
                        else if (!comSubIds.includes(subId))
                            errObj.error.push(
                                common.replaceString(con.ERR_SUBJECT_TYPE_NOT_ASSOCIATE_WITH_CLASS, {
                                    '{{SUBJECT}}': sub,
                                    '{{TYPE}}': 'Compulsory',
                                })
                            );
                        return data.CompulsorySubjectIds.push({ SubjectId: subId, SubjectType: enums.SubjectType.Compulsory.value });
                    });

                data.OptionalSubjectIds = [];
                data?.OptionalSubjectNames &&
                    data?.OptionalSubjectNames?.forEach((sub) => {
                        const subId = subjectMap.get(sub.toLowerCase());
                        if (!subId) errObj.error.push(con.ERR_OPTIONAL_INVALID_SUBJECT.replace('NAME', sub));
                        else if (!optSubIds.includes(subId))
                            errObj.error.push(
                                common.replaceString(con.ERR_SUBJECT_TYPE_NOT_ASSOCIATE_WITH_CLASS, {
                                    '{{SUBJECT}}': sub,
                                    '{{TYPE}}': 'Optional',
                                })
                            );
                        return data.OptionalSubjectIds.push({ SubjectId: subId, SubjectType: enums.SubjectType.Optional.value });
                    });

                data.AdditionalSubjectIds = [];
                data?.AdditionalSubjectNames &&
                    data?.AdditionalSubjectNames?.forEach((sub) => {
                        const subId = subjectMap.get(sub.toLowerCase());
                        if (!subId) errObj.error.push(con.ERR_ADDITIONAL_INVALID_SUBJECT.replace('NAME', sub));
                        else if (!addSubIds.includes(subId))
                            errObj.error.push(
                                common.replaceString(con.ERR_SUBJECT_TYPE_NOT_ASSOCIATE_WITH_CLASS, {
                                    '{{SUBJECT}}': sub,
                                    '{{TYPE}}': 'Additional',
                                })
                            );
                        return data.AdditionalSubjectIds.push({ SubjectId: subId, SubjectType: enums.SubjectType.Additional.value });
                    });

                data.PracticalSubjectIds = [];
                data?.PracticalSubjectNames &&
                    data?.PracticalSubjectNames?.forEach((sub) => {
                        const subId = subjectMap.get(sub.toLowerCase());
                        if (!subId) errObj.error.push(con.ERR_PRACTICAL_INVALID_SUBJECT.replace('NAME', sub));
                        else if (!praSubIds.includes(subId))
                            errObj.error.push(
                                common.replaceString(con.ERR_SUBJECT_TYPE_NOT_ASSOCIATE_WITH_CLASS, {
                                    '{{SUBJECT}}': sub,
                                    '{{TYPE}}': 'Practical',
                                })
                            );
                        return data.PracticalSubjectIds.push({ SubjectId: subId, SubjectType: enums.SubjectType.Practical.value });
                    });

                data.SubjectIds = [
                    ...new Set([
                        ...data.CompulsorySubjectIds.map((ss) => ss.SubjectId),
                        ...data.OptionalSubjectIds.map((ss) => ss.SubjectId),
                        ...data.AdditionalSubjectIds.map((ss) => ss.SubjectId),
                        ...data.PracticalSubjectIds.map((ss) => ss.SubjectId),
                    ]),
                ];

                if (!data.LastName) errObj.error.push(`Last Name Is Required.`);
                if (!data.FatherName) errObj.error.push(`Father Name Is Required.`);
                if (!data.MotherName) errObj.error.push(`Mother Name Is Required.`);
                if (!data.ParentLastName) errObj.error.push(`Parent Last Name Is Required.`);

                if (data.ContactNumber) {
                    const phoneNumber = parsePhoneNumberFromString(data.ContactNumber.trim());

                    if (!phoneNumber || !phoneNumber.isValid()) errObj.error.push(`Invalid phone number: ${data.ContactNumber}`);
                    else data.ContactNumber = phoneNumber.number;
                } else errObj.error.push(`Contact Number is required.`);

                if (data.ParentMobile) {
                    const parentPhoneNumber = parsePhoneNumberFromString(data.ParentMobile.trim());

                    if (!parentPhoneNumber || !parentPhoneNumber.isValid())
                        errObj.error.push(`Invalid Parent number: ${data.ParentMobile}`);
                    else data.ParentMobile = parentPhoneNumber.number;
                } else errObj.error.push(`Parent Mobile is required.`);

                if (data.AlternateContactNumber) {
                    const alternateContactNumber = parsePhoneNumberFromString(data.AlternateContactNumber.trim());

                    if (!alternateContactNumber || !alternateContactNumber.isValid())
                        errObj.error.push(`Invalid Alternate Contact number: ${data.AlternateContactNumber}`);
                    else data.AlternateContactNumber = alternateContactNumber.number;
                }

                if (data.FatherContactNumberOffice) {
                    const fatherContactNumberOffice = parsePhoneNumberFromString(data.FatherContactNumberOffice.trim());

                    if (!fatherContactNumberOffice || !fatherContactNumberOffice.isValid())
                        errObj.error.push(`Invalid Father Contact Number Office: ${data.FatherContactNumberOffice}`);
                    else data.FatherContactNumberOffice = fatherContactNumberOffice.number;
                }

                if (data.MotherContactNumberOffice) {
                    const motherContactNumberOffice = parsePhoneNumberFromString(data.MotherContactNumberOffice.trim());

                    if (!motherContactNumberOffice || !motherContactNumberOffice.isValid())
                        errObj.error.push(`Invalid Mother Contact Number Office: ${data.MotherContactNumberOffice}`);
                    else data.MotherContactNumberOffice = motherContactNumberOffice.number;
                }

                return errObj.error.length > 0 ? errObj : null;
            })
            .filter(Boolean);

        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
        throw error;
    }
}

async function createMappingEntries(dataToImport, studentCreated, req, transaction = null) {
    // eslint-disable-next-line no-useless-catch
    try {
        let defaultSection = await db.Section.findOne({
            where: {
                BranchId: Number(req.token.BranchId),
                IsDefault: true,
                IsDeleted: false,
            },
            raw: true,
            transaction,
        });
        // academic year mapping
        let studentAcademicYearMappingData = [];
        dataToImport.forEach((data, ind) => {
            studentAcademicYearMappingData.push({
                StudentId: studentCreated[ind].dataValues.Id,
                AcademicYearId: Number(req.token.AcademicYearId),
                ClassId: data.ClassId,
                LocationId: data.LocationId,
                IsActive: true,
                IsDeleted: false,
            });
        });
        let studentAcaMappingCreated = await db.StudentAcademicYearMapping.bulkCreate(studentAcademicYearMappingData, {
            returning: true,
            transaction,
        });

        // section and subject mapping
        let studentAcademicYearSectionMappingData = [];
        let studentAcademicYearSubjectMappingData = [];
        dataToImport.forEach((data, ind) => {
            if (data.SectionIds.length == 0) {
                data.SectionIds = [defaultSection.Id];
            }
            data.SectionIds.forEach((secId) => {
                studentAcademicYearSectionMappingData.push({
                    SectionId: secId,
                    StudentAcademicYearMappingId: studentAcaMappingCreated[ind].dataValues.Id,
                });
            });
            data.CompulsorySubjectIds.forEach((sub) => {
                studentAcademicYearSubjectMappingData.push({
                    ...sub,
                    StudentAcademicYearMappingId: studentAcaMappingCreated[ind].dataValues.Id,
                });
            });
            data.AdditionalSubjectIds.forEach((sub) => {
                studentAcademicYearSubjectMappingData.push({
                    ...sub,
                    StudentAcademicYearMappingId: studentAcaMappingCreated[ind].dataValues.Id,
                });
            });
            data.OptionalSubjectIds.forEach((sub) => {
                studentAcademicYearSubjectMappingData.push({
                    ...sub,
                    StudentAcademicYearMappingId: studentAcaMappingCreated[ind].dataValues.Id,
                });
            });
            data.PracticalSubjectIds.forEach((sub) => {
                studentAcademicYearSubjectMappingData.push({
                    ...sub,
                    StudentAcademicYearMappingId: studentAcaMappingCreated[ind].dataValues.Id,
                });
            });
        });
        await db.StudentAcademicYearSectionMapping.bulkCreate(studentAcademicYearSectionMappingData, { transaction });
        await db.StudentAcademicYearSubjectMapping.bulkCreate(studentAcademicYearSubjectMappingData, { transaction });

        const studentFeeMappings = dataToImport.map((data, index) => ({
            StudentAcademicYearMappingId: studentAcaMappingCreated[index].dataValues.Id,
            IsNewStudent: data?.IsNewStudent == 1 ? true : false,
            IsRte: data?.IsRte == 1 ? true : false,
            IsActivity: data?.IsActivity == 1 ? true : false,
            ClassId: data.ClassId,
            BoardId: data.BoardId,
            LocationId: data.LocationId,
        }));

        const groupedStudents = _.groupBy(studentFeeMappings, (item) => {
            return `${item.ClassId}_${item.BoardId}_${item.LocationId}`;
        });

        for (const groupKey in groupedStudents) {
            const students = groupedStudents[groupKey];
            const { ClassId, BoardId, LocationId } = students[0]; // common group properties

            await exports.BulkAddStudentFees(
                {
                    StudentAcademicYearMappingIds: students.map((s) => ({
                        StudentAcademicYearMappingId: s.StudentAcademicYearMappingId,
                        IsNewStudent: s.IsNewStudent,
                        IsRte: s.IsRte,
                        IsActivity: s.IsActivity
                    })),
                    BranchId: Number(req.token.BranchId),
                    LocationId,
                    BoardId,
                    ClassId,
                    AcademicYearId: Number(req.token.AcademicYearId),
                    UserId: Number(req.token.UserId),
                },
                transaction
            );
        }

        // create exam marks entries if any
        dataToImport.forEach((data, ind) => {
            data.StudentAcademicYearMappingId = studentAcaMappingCreated[ind].dataValues.Id;
            data.StudentId = studentAcaMappingCreated[ind].dataValues.StudentId;
        });
        createExamMarkEntriesIfAny(dataToImport, req, transaction);
        return true;
    } catch (error) {
        // common.throwException(error)
        throw error;
    }
}

// move student to next academic year
exports.MoveStudentToNextAcademicYear = async function (req, res) {
    try {
        await db.sequelize.transaction(async (transaction) => {
            // find conflicted data
            let conflictedStudents = await db.StudentAcademicYearMapping.findAll({
                where: {
                    AcademicYearId: req.body.AcademicYearId,
                    StudentId: { $in: req.body.StudentIds },
                },
                transaction,
                attributes: {
                    include: [
                        [Sequelize.literal('StudentIdData.FirstName'), 'FirstName'],
                        [Sequelize.literal('StudentIdData.LastName'), 'LastName'],
                    ],
                },
                include: [
                    {
                        as: 'StudentIdData',
                        model: db.Student,
                        attributes: [],
                    },
                ],
            });
            if (conflictedStudents.length > 0) {
                let errResponseData = [];
                conflictedStudents.forEach((data, index) => {
                    let errObj = {};
                    errObj.srNo = index;
                    errObj.error = [];
                    errObj.error.push(
                        con.ERR_STUDENT_MOVE_TO_NEXT_ACADEMIC_YEAR.replace(
                            'NAME',
                            data.dataValues.FirstName + ' ' + data.dataValues.LastName
                        )
                    );
                    if (errObj.error.length > 0) errResponseData.push(errObj);
                });
                return res.json({
                    status: HttpStatusCode.MULTI_STATUS,
                    data: errResponseData,
                });
            }

            let dbStudents = await db.Student.findAll({
                where: {
                    Id: {
                        [Op.in]: req.body.StudentIds,
                    },
                },
                attributes: ['Id', 'IsNewStudent', 'IsRte'],
            });

            await db.Student.update(
                {
                    IsNewStudent: false,
                },
                {
                    where: {
                        Id: {
                            [Op.in]: req.body.StudentIds,
                        },
                    },
                    transaction,
                }
            );

            await db.StudentAcademicYearMapping.update(
                {
                    PromotedAcademicYearId: req.body.AcademicYearId,
                },
                {
                    where: {
                        StudentId: {
                            [Op.in]: req.body.StudentIds,
                        },
                        AcademicYearId: req.token.AcademicYearId,
                    },
                    transaction,
                }
            );

            // set mapping data to insert
            let dataToInsert = req.body.StudentIds.map(
                (e) =>
                    new Object({
                        StudentId: e,
                        ClassId: req.body.ClassId,
                        AcademicYearId: req.body.AcademicYearId,
                        BoardId: req.body.BoardId,
                        LocationId: req.body.LocationId,
                        IsActive: true,
                        IsDeleted: false,
                    })
            );
            let studentAcaMappingCreated = await db.StudentAcademicYearMapping.bulkCreate(dataToInsert, {
                returning: true,
                transaction,
            });
            let StudentPendingAmountData = [];

            var dbAcademicYear;
            if (req.body.IsAddPendingFees) {
                dbAcademicYear = await db.AcademicYear.findOne({
                    where: {
                        IsDeleted: false,
                        Id: req.token.AcademicYearId,
                    },
                    attributes: ['Id', 'Title'],
                    raw: true,
                });

                StudentPendingAmountData = await db.FeesStudentMapping.findAll({
                    where: {
                        IsDeleted: false,
                        Status: enums.FeesStatus.Pending.value,
                    },
                    transaction,
                    attributes: [
                        [Sequelize.fn('SUM', Sequelize.col('TotalAmount')), 'TotalAmount'],
                        [Sequelize.col('StudentAcademicYearMapping.StudentId'), 'StudentId'],
                    ],
                    include: [
                        {
                            model: db.StudentAcademicYearMapping,
                            where: {
                                StudentId: { $in: req.body.StudentIds },
                                AcademicYearId: { $ne: req.body.AcademicYearId },
                            },
                            attributes: [],
                        },
                    ],
                    raw: true,
                    nest: true,
                    group: ['StudentAcademicYearMapping.StudentId'],
                });
            }
            // section and subject mapping
            let studentAcademicYearSectionMappingData = [];
            let studentAcademicYearSubjectMappingData = [];
            let studentPreviousDuesData = [];
            let dueDate = await common.addDaysSetHours(7);
            let currentDate = await common.getDate();
            let StudentAcademicYearMappingIds = [];

            studentAcaMappingCreated.forEach((data) => {
                StudentAcademicYearMappingIds.push({
                    StudentAcademicYearMappingId: data.Id,
                    IsNewStudent:
                        dbStudents.find((f1) => f1.dataValues.Id == data.StudentId).dataValues.IsNewStudent == true ? true : false,
                    IsRte: dbStudents.find((f1) => f1.dataValues.Id == data.StudentId).dataValues.IsRte == true ? true : false,
                    // IsNewStudent: student?.IsNewStudent ==  true ? true : false
                });

                if (StudentPendingAmountData.length) {
                    let StudentDueAmount = StudentPendingAmountData.find((i) => (i.StudentId = data.StudentId));
                    if (StudentDueAmount && StudentDueAmount?.TotalAmount > 0) {
                        studentPreviousDuesData.push({
                            StudentAcademicYearMappingId: data.Id,
                            TotalAmount: StudentDueAmount?.TotalAmount,
                            PayableAmount: StudentDueAmount?.TotalAmount,
                            isPartPayment: false,
                            Note: 'Last Year Pending',
                            Title: `Dues From Last Academic Year. (${dbAcademicYear.Title})`,
                            Status: enums.FeesStatus.Pending.value,
                            DueDate: dueDate,
                            CreatedBy: req.token.UserId,
                            CreatedOn: currentDate,
                        });
                    }
                }
                req.body.SectionIds?.forEach((secId) => {
                    studentAcademicYearSectionMappingData.push({
                        SectionId: secId,
                        StudentAcademicYearMappingId: data.dataValues.Id,
                    });
                });
                req.body.SubjectIds?.forEach((subId) => {
                    studentAcademicYearSubjectMappingData.push({
                        SubjectId: subId,
                        StudentAcademicYearMappingId: data.dataValues.Id,
                    });
                });
            });

            if (studentPreviousDuesData.length > 0) {
                await db.FeesStudentMapping.bulkCreate(studentPreviousDuesData, {
                    transaction,
                });
            }
            await db.StudentAcademicYearSectionMapping.bulkCreate(studentAcademicYearSectionMappingData, {
                transaction,
            });
            await db.StudentAcademicYearSubjectMapping.bulkCreate(studentAcademicYearSubjectMappingData, {
                transaction,
            });

            // add Student Fees if available.
            await exports.BulkAddStudentFees(
                {
                    StudentAcademicYearMappingIds: StudentAcademicYearMappingIds,
                    BranchId: Number(req.token.BranchId),
                    LocationId: req.body.LocationId,
                    BoardId: req.body.BoardId,
                    ClassId: req.body.ClassId,
                    AcademicYearId: req.body.AcademicYearId,
                    UserId: Number(req.token.UserId),
                },
                transaction
            );
            auditLog.addAuditLogs(
                AuditModules.MoveStudent,
                enums.AuditAction.Created.key,
                req.token.UserId,
                req.token.BranchId,
                req.token.FirstName + ' ' + req.token.LastName,
                null
            );
            // throw new Error("test")
            return res.status(HttpStatusCode.OK).json({
                data: con.STUDENT_MOVED_NEXT_CLASS,
                status: HttpStatusCode.OK,
            });
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk delete - Student
exports.BulkDeleteStudent = async function (req, res) {
    const { transaction } = await common.startTransaction();
    try {
        // get other academic year entries of student
        let dbStudentAcademicYearMappings = await db.StudentAcademicYearMapping.findAll({
            attributes: [
                'Id',
                'StudentId',
                'AcademicYearId',
                [Sequelize.col('Student.UserId'), 'UserId'],
                [Sequelize.col('Student.UserProfileId'), 'UserProfileId'],
            ],
            where: {
                Id: { $in: req.body.DataToDelete.map((e) => e.StudentAcademicYearMappingId) },
                AcademicYearId: Number(req.token.AcademicYearId),
            },
            include: [
                {
                    model: db.Student,
                    as: 'Student',
                    attributes: [],
                },
            ],
            raw: true,
            transaction,
        });

        if (dbStudentAcademicYearMappings.length === 0 || dbStudentAcademicYearMappings.length != req.body.DataToDelete.length) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: 'Invalid Ids received for deletion.',
            });
        }

        // Delete StudentAcademicYearMapping
        await db.StudentAcademicYearMapping.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: dbStudentAcademicYearMappings.map((e) => e.Id) },
                },
                transaction,
            }
        );

        const StudentNotToDelete = (
            await db.StudentAcademicYearMapping.findAll({
                attributes: ['StudentId'],
                where: {
                    StudentId: { $in: dbStudentAcademicYearMappings.map((e) => e.StudentId) },
                    AcademicYearId: { [Op.ne]: Number(req.token.AcademicYearId) },
                },
                group: ['StudentId'],
                raw: true,
                transaction,
            })
        ).map((i) => i.StudentId);

        const StudentsToDelete = dbStudentAcademicYearMappings.filter((st) => !StudentNotToDelete.includes(st.StudentId));

        if (StudentsToDelete.length > 0) {
            // delete Student
            await db.Student.update(
                { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
                {
                    where: {
                        Id: { $in: StudentsToDelete.map((e) => e.StudentId) },
                    },
                    transaction,
                }
            );

            // delete user data
            let userDeleted = await userController.bulkDeleteUser(StudentsToDelete, req.token, transaction);
            if (userDeleted.status != HttpStatusCode.OK) {
                await common.rollbackTransaction(transaction);
                return res.status(userDeleted.status).json({
                    status: userDeleted.status,
                    data: userDeleted.data,
                });
            }
        }

        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );

        await common.commitTransaction(transaction);

        return res.json({
            status: HttpStatusCode.OK,
            data: con.STUDENT_BULK_DELETED,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

exports.BulkAluminaStudent = async function (req, res) {
    try {
        const { DataToAlumina } = req.body;

        const studentIdsToUpdate = DataToAlumina.map((entry) => entry.Id);

        await db.Student.update(
            { IsAlumina: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: studentIdsToUpdate },
                },
            }
        );

        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.BulkAlumina.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            DataToAlumina
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: 'Bulk Alumina successful',
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// bulk update - Student
exports.BulkUpdateStudent = async function (req, res) {
    try {
        // get students
        await req.body.StudentData.forEach(async (data) => {
            await db.Student.update(
                {
                    FirstName: data.FirstName,
                    LastName: data.LastName,
                    RollNo: data.RollNo,
                    SchoolSrNo: data.SchoolSrNo,
                    EnrolmentNo: data.EnrolmentNo,
                    DateOfAdmission: data.DateOfAdmission,
                    ParentMobile: data.ParentMobile,
                },
                { where: { Id: data.StudentId } }
            );
            if (data.FirstName || data.LastName) {
                await db.User.update(
                    {
                        FirstName: data.FirstName,
                        LastName: data.LastName,
                    },
                    { where: { Id: data.UserId } }
                );
                await db.UserProfile.update(
                    {
                        FirstName: data.FirstName,
                        LastName: data.LastName,
                        AddressLine1: data.AddressLine1,
                        ContactNumber: data.ContactNumber,
                        BirthDate: data.BirthDate,
                    },
                    { where: { Id: data.UserProfileId } }
                );
            }
        });

        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.BulkUpdated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.StudentData
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.STUDENT_BULK_UPDATED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function validateDataBulkUpdate(req, res) {
    let sections = [],
        subjects = [];
    req.body.DataToUpdate.forEach((element) => {
        if (element?.Sections) sections = [...sections, ...element.Sections];
        // if (element.Subjects) subjects = [...subjects, ...element.Subjects];
        if (element.CompulsorySubjectNames) subjects = [...subjects, ...element.CompulsorySubjectNames];
        if (element.OptionalSubjectNames) subjects = [...subjects, ...element.OptionalSubjectNames];
        if (element.AdditionalSubjectNames) subjects = [...subjects, ...element.AdditionalSubjectNames];
        if (element.PracticalSubjectNames) subjects = [...subjects, ...element.PracticalSubjectNames];
    });
    let defaultSection = await db.Section.findOne({
        where: {
            BranchId: Number(req.token.BranchId),
            IsDefault: true,
            IsDeleted: false,
        },
        raw: true,
    });
    let dbClassData = await db.Class.findAll({
        where: {
            Name: {
                $in: req.body.DataToUpdate.map((e) => e.Class),
            },
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        },
        attributes: ['Id', 'Name', 'IsMultiSection'],
        raw: true,
    });
    let dbLocationData = await db.Location.findAll({
        where: {
            Name: {
                $in: req.body.DataToUpdate.map((e) => e.Location),
            },
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        },
        attributes: ['Id', 'Name'],
    });
    let dbBoardData = await db.Board.findAll({
        where: {
            Name: {
                $in: req.body.DataToUpdate.map((e) => e.Board),
            },
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        },
        attributes: ['Id', 'Name'],
    });

    let dbSectionData = await db.Section.findAll({
        where: {
            Name: {
                $in: sections,
            },
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        },
        attributes: ['Id', 'Name'],
    });
    let dbSubjectData = await db.Subject.findAll({
        where: {
            Name: {
                $in: subjects,
            },
            BranchId: Number(req.token.BranchId),
            IsDeleted: false,
        },
        attributes: ['Id', 'Name'],
        raw: true,
    });
    let dbClassSecMappingData = await db.ClassSectionMapping.findAll({
        where: {
            ClassId: {
                $in: dbClassData.map((ele) => ele.Id),
            },
        },
        attributes: ['SectionId', 'ClassId'],
    });
    let dbClassSubMappingData = await db.ClassSubjectMapping.findAll({
        where: {
            ClassId: {
                $in: dbClassData.map((ele) => ele.Id),
            },
        },
        attributes: ['SubjectId', 'ClassId', 'SubjectType'],
    });

    let errResponseData = [];
    req.body.DataToUpdate.forEach((data) => {
        let errObj = {};
        errObj.srNo = data.SrNo;
        errObj.error = [];
        data.UserRoleId = enums.UserRole.Student.value;

        if (!data.Class) errObj.error.push(`Class Is Required.`);

        let dbClassObj = dbClassData.find((dbs) => {
            return dbs.Name.toLowerCase() == data?.Class?.toLowerCase();
        });

        if (data.Class) {
            if (!dbClassObj) errObj.error.push(con.ERR_INVALID_CLASS.replace('NAME', data.Class));
            else data.ClassId = dbClassObj.Id;
        }

        if (!data.Location) errObj.error.push(`Location Is Required.`);
        let dbLocationObj = dbLocationData.find((dbs) => {
            return dbs.Name.toLowerCase() == data?.Location?.toLowerCase();
        });

        if (data.Location) {
            if (!dbLocationObj) errObj.error.push(con.ERR_INVALID_LOCATION.replace('NAME', data.Location));
            else data.LocationId = dbLocationObj.Id;
        }
        if (!data.Board) errObj.error.push(`Board Is Required.`);
        let dbBoardObj = dbBoardData.find((dbs) => {
            return dbs.Name.toLowerCase() == data?.Board?.toLowerCase();
        });
        if (data.Board) {
            if (!dbBoardObj) errObj.error.push(con.ERR_INVALID_BOARD.replace('NAME', data.Board));
            else data.BoardId = dbBoardObj.Id;
        }

        // validate sections
        data.SectionIds = [];

        if (!data.Sections?.length) errObj.error.push(`Section Is Required.`);

        if (data.Sections && data.Sections.length > 0) {
            data.Sections.forEach((sec) => {
                let dbSecObj = dbSectionData.find((dbs) => {
                    return dbs.Name.toLowerCase() == sec?.toLowerCase();
                });
                if (dbSecObj == undefined) errObj.error.push(con.ERR_INVALID_SECTION.replace('NAME', sec));
                else if (!dbClassSecMappingData.map((ele) => ele.SectionId).includes(dbSecObj.Id))
                    errObj.error.push(con.ERR_SECTION_NOT_ASSOCIATE_WITH_CLASS.replace('SECTION', sec));
                else data.SectionIds.push(dbSecObj.Id);
            });
        } else {
            let studentClass = dbClassData.find((dbs) => {
                return dbs.Id == data.ClassId;
            });
            if (studentClass && studentClass.IsMultiSection == false) {
                data.SectionIds.push(defaultSection.Id);
            }
        }

        // validate subjects
        // data.SubjectIds = [];
        // if (data.Subjects && data.Subjects.length > 0) {
        //     data.Subjects.forEach((sub) => {
        //         dbSubObj = dbSubjectData.find((dbs) => {
        //             return dbs.Name.toLowerCase() == sub.toLowerCase();
        //         });
        //         if (dbSubObj == undefined) errObj.error.push(con.ERR_INVALID_SUBJECT.replace('NAME', sub));
        //         else if (!dbClassSubMappingData.map((ele) => ele.SubjectId).includes(dbSubObj.Id))
        //             errObj.error.push(con.ERR_SUBJECT_NOT_ASSOCIATE_WITH_CLASS.replace('SUBJECT', sub));
        //         else data.SubjectIds.push(dbSubObj.Id);
        //     });
        // }

        // All subject Ids for this Student's Class
        var comSubIds = [];
        var optSubIds = [];
        var AddSubIds = [];
        var praSubIds = [];

        dbClassSubMappingData
            .filter((i) => i.ClassId == dbClassObj?.Id)
            .map((i) => {
                if (i.SubjectType == enums.SubjectType.Compulsory.value) {
                    comSubIds.push(i.SubjectId);
                } else if (i.SubjectType == enums.SubjectType.Optional.value) {
                    optSubIds.push(i.SubjectId);
                } else if (i.SubjectType == enums.SubjectType.Additional.value) {
                    AddSubIds.push(i.SubjectId);
                } else if (i.SubjectType == enums.SubjectType.Practical.value) {
                    praSubIds.push(i.SubjectId);
                }
            });

        data.CompulsorySubjectIds = [];
        data.OptionalSubjectIds = [];
        data.AdditionalSubjectIds = [];
        data.PracticalSubjectIds = [];
        if (data.PracticalSubjectNames && data?.PracticalSubjectNames?.length > 0) {
            data?.PracticalSubjectNames?.forEach((sub) => {
                let dbSubObj = dbSubjectData.find((dbs) => {
                    return dbs.Name.toLowerCase() == sub.toLowerCase();
                });
                if (dbSubObj == undefined) errObj.error.push(con.ERR_INVALID_SUBJECT.replace('NAME', sub));
                else if (!praSubIds.includes(dbSubObj.Id))
                    errObj.error.push(con.ERR_SUBJECT_NOT_ASSOCIATE_WITH_CLASS.replace('SUBJECT', sub));
                else data.PracticalSubjectIds.push({ SubjectId: dbSubObj.Id, SubjectType: enums.SubjectType.Practical.value });
            });
        }
        if (data.CompulsorySubjectNames && data?.CompulsorySubjectNames?.length > 0) {
            data?.CompulsorySubjectNames?.forEach((sub) => {
                let dbSubObj = dbSubjectData.find((dbs) => {
                    return dbs.Name.toLowerCase() == sub.toLowerCase();
                });
                if (dbSubObj == undefined) errObj.error.push(con.ERR_INVALID_SUBJECT.replace('NAME', sub));
                else if (!comSubIds.includes(dbSubObj.Id))
                    errObj.error.push(con.ERR_SUBJECT_NOT_ASSOCIATE_WITH_CLASS.replace('SUBJECT', sub));
                else data.CompulsorySubjectIds.push({ SubjectId: dbSubObj.Id, SubjectType: enums.SubjectType.Compulsory.value });
            });
        }
        if (data.OptionalSubjectNames && data.OptionalSubjectNames.length > 0) {
            data.OptionalSubjectNames.forEach((sub) => {
                let dbSubObj = dbSubjectData.find((dbs) => {
                    return dbs.Name.toLowerCase() == sub.toLowerCase();
                });
                if (dbSubObj == undefined) errObj.error.push(con.ERR_INVALID_SUBJECT.replace('NAME', sub));
                else if (!optSubIds.includes(dbSubObj.Id))
                    errObj.error.push(con.ERR_SUBJECT_NOT_ASSOCIATE_WITH_CLASS.replace('SUBJECT', sub));
                else data.OptionalSubjectIds.push({ SubjectId: dbSubObj.Id, SubjectType: enums.SubjectType.Optional.value });
            });
        }
        if (data.AdditionalSubjectNames && data.AdditionalSubjectNames.length > 0) {
            data.AdditionalSubjectNames.forEach((sub) => {
                let dbSubObj = dbSubjectData.find((dbs) => {
                    return dbs.Name.toLowerCase() == sub.toLowerCase();
                });
                if (dbSubObj == undefined) errObj.error.push(con.ERR_INVALID_SUBJECT.replace('NAME', sub));
                else if (!AddSubIds.includes(dbSubObj.Id))
                    errObj.error.push(con.ERR_SUBJECT_NOT_ASSOCIATE_WITH_CLASS.replace('SUBJECT', sub));
                else data.AdditionalSubjectIds.push({ SubjectId: dbSubObj.Id, SubjectType: enums.SubjectType.Additional.value });
            });
        }

        data.SubjectIds = [
            ...new Set([
                ...data.CompulsorySubjectIds.map((ss) => ss.SubjectId),
                ...data.OptionalSubjectIds.map((ss) => ss.SubjectId),
                ...data.AdditionalSubjectIds.map((ss) => ss.SubjectId),
                ...data.PracticalSubjectIds.map((ss) => ss.SubjectId),
            ]),
        ];

        if (errObj.error.length > 0) errResponseData.push(errObj);
    });
    return errResponseData;
}

// bulk update - Student
exports.BulkUpdateStudent2 = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, studentBulkUpdateModel);
        if (!isValidate) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }

        // validate data to import
        let errResponseData = await validateDataBulkUpdate(req, res);
        if (errResponseData.length > 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });
        }

        if (req?.body?.DataToUpdate?.length == 0) {
            await common.rollbackTransaction(transaction);
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: 'DataToUpdate is required.',
            });
        }

        let academicYearCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            ClassId: req.body.ClassId,
            LocationId: { $in: req.body.LocationIds },
            IsActive: true,
            IsDeleted: false,
        };

        // get student section mapping
        // let dbStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
        //     where: {
        //         SectionId: req.body.SectionId,
        //     },
        //     include: [
        //         {
        //             model: db.StudentAcademicYearMapping,
        //             where: academicYearCond,
        //         },
        //     ],
        // });

        // let dbStuAcaYearSectionMappingIds = [];
        // if (dbStuAcaYearSectionMapping.length > 0) {
        //     dbStuAcaYearSectionMappingIds = dbStuAcaYearSectionMapping.map((e) => e.StudentAcademicYearMappingId);
        //     academicYearCond.Id = { $in: dbStuAcaYearSectionMappingIds };
        // }

        // get year mapping data
        let yearStudentData = await db.StudentAcademicYearMapping.findAll({
            where: academicYearCond,
        });

        let yearStudentIds = yearStudentData.map((x) => x.StudentId);

        // get students
        let dbStudents = await db.Student.findAll({
            where: {
                IsDeleted: false,
                IsStudentLeft: false,
                // IsInActive: false,
                BranchId: Number(req.token.BranchId),
                BoardId: req.body.BoardId,
                Id: {
                    $in: yearStudentIds,
                },
            },
            attributes: {
                include: [[Sequelize.col('UserIdData.Username'), 'Username']],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
                {
                    model: db.Board,
                    attributes: [],
                },
            ],
            raw: true,
            nest: true,
        });

        const DataNotUpdated = [];

        let StudentBulkUpdatePromises = [];
        req.body.DataToUpdate.forEach((i) => {
            let student = dbStudents.find((s) => s.Username == i.Username && s.FirstName == i.FirstName);
            if (!student?.Id) {
                return DataNotUpdated.push(i);
            }

            var studentAcedemicYear = yearStudentData.find((ysd) => ysd.StudentId == student.Id);

            if (!studentAcedemicYear?.Id) {
                return DataNotUpdated.push(i);
            }
            let dbStudent = db.Student.update(
                {
                    RollNo: i.RollNo,
                    SchoolSrNo: i.SchoolSrNo,
                    GRNumber: i.GRNumber,
                    PENNumber: i.PENNumber,
                    UIDNumber: i.UIDNumber,
                    EnrolmentNo: i.EnrolmentNo,
                    DateOfAdmission: i.DateOfAdmission,
                    PermanentAddress: i.PermanentAddress,
                    IsNewStudent: i.IsNewStudent == 1 ? true : false,
                    // ParentMobile: i.ParentMobile,
                    BoardId: i.BoardId,
                },
                {
                    where: {
                        Id: student?.Id,
                    },
                    transaction,
                }
            );
            StudentBulkUpdatePromises.push(dbStudent);

            let dbUserProfile = db.UserProfile.update(
                {
                    ContactNumber: i.ContactNumber,
                    AddressLine1: i.AddressLine1,
                    AddressLine2: i.AddressLine2,
                    City: i.City,
                    State: i.State,
                    Country: i.Country,
                    PinCode: i.PinCode,
                    BirthDate: i.BirthDate,
                },
                {
                    where: {
                        Id: student?.UserProfileId,
                    },
                    transaction,
                }
            );
            StudentBulkUpdatePromises.push(dbUserProfile);

            let dbStudentAcademicYear = db.StudentAcademicYearMapping.update(
                {
                    ClassId: i.ClassId,
                    LocationId: i.LocationId,
                },
                {
                    where: { Id: studentAcedemicYear.Id },
                    transaction,
                }
            );
            StudentBulkUpdatePromises.push(dbStudentAcademicYear);

            let dbStudentAcademicSectionsDestroy = db.StudentAcademicYearSectionMapping.destroy({
                where: {
                    StudentAcademicYearMappingId: studentAcedemicYear.Id,
                },
                transaction,
            });
            StudentBulkUpdatePromises.push(dbStudentAcademicSectionsDestroy);

            let dbStudentAcademicSubjectsDestroy = db.StudentAcademicYearSubjectMapping.destroy({
                where: {
                    StudentAcademicYearMappingId: studentAcedemicYear.Id,
                },
                transaction,
            });
            StudentBulkUpdatePromises.push(dbStudentAcademicSubjectsDestroy);

            // section and subject mapping
            let studentSectionMappingData = [];
            let studentSubjectMappingData = [];

            // if (i.SubjectIds?.length != 0) {
            //     i.SubjectIds.forEach((subId) => {
            //         studentSubjectMappingData.push({
            //             SubjectId: subId,
            //             StudentAcademicYearMappingId: studentAcedemicYear.Id,
            //         });
            //     });

            //     let dbStudentAcademicSubjects = db.StudentAcademicYearSubjectMapping.bulkCreate(studentSubjectMappingData, {
            //         transaction,
            //     });
            //     StudentBulkUpdatePromises.push(dbStudentAcademicSubjects);
            // }

            if (i.CompulsorySubjectIds?.length != 0) {
                i.CompulsorySubjectIds.forEach((sub) => {
                    studentSubjectMappingData.push({
                        ...sub,
                        StudentAcademicYearMappingId: studentAcedemicYear.Id,
                    });
                });
            }
            if (i.AdditionalSubjectIds?.length != 0) {
                i.AdditionalSubjectIds.forEach((sub) => {
                    studentSubjectMappingData.push({
                        ...sub,
                        StudentAcademicYearMappingId: studentAcedemicYear.Id,
                    });
                });
            }

            if (i.OptionalSubjectIds?.length != 0) {
                i.OptionalSubjectIds.forEach((sub) => {
                    studentSubjectMappingData.push({
                        ...sub,
                        StudentAcademicYearMappingId: studentAcedemicYear.Id,
                    });
                });
            }

            if (i.PracticalSubjectIds?.length != 0) {
                i.PracticalSubjectIds.forEach((sub) => {
                    studentSubjectMappingData.push({
                        ...sub,
                        StudentAcademicYearMappingId: studentAcedemicYear.Id,
                    });
                });
            }

            if (studentSubjectMappingData.length > 0) {
                let dbStudentAcademicSubjects = db.StudentAcademicYearSubjectMapping.bulkCreate(studentSubjectMappingData, {
                    transaction,
                });
                StudentBulkUpdatePromises.push(dbStudentAcademicSubjects);
            }

            if (i.SectionIds?.length != 0) {
                i.SectionIds.forEach((secId) => {
                    studentSectionMappingData.push({
                        SectionId: secId,
                        StudentAcademicYearMappingId: studentAcedemicYear.Id,
                    });
                });

                let dbStudentAcademicSections = db.StudentAcademicYearSectionMapping.bulkCreate(studentSectionMappingData, {
                    transaction,
                });
                StudentBulkUpdatePromises.push(dbStudentAcademicSections);
            }
        });

        // Waiting for all promises to finish
        await Promise.all(StudentBulkUpdatePromises);

        await transaction.commit();

        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.BulkUpdated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.StudentData
        );
        return res.json({
            status: HttpStatusCode.OK,
            message: con.STUDENT_BULK_UPDATED,
            DataNotUpdated: DataNotUpdated,
        });
    } catch (error) {
        await common.rollbackTransaction(transaction);
        common.throwException(error, res);
    }
};

// get all student by class or location or section or subject
exports.GetAllStudentName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        // section filter
        if (req.body.SectionId) {
            req.body.SectionIds = [req.body.SectionId];
        }
        let stuAcaYearSectionMapping = [];
        if (req.body.SectionIds && req.body.SectionIds.length > 0) {
            stuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
                where: { SectionId: { $in: req.body.SectionIds } },
                include: [
                    {
                        model: db.StudentAcademicYearMapping,
                        attributes: [],
                        where: {
                            AcademicYearId: Number(req.token.AcademicYearId),
                        },
                    },
                ],
            });
        }

        // subject filter
        if (req.body.SubjectId) {
            req.body.SubjectIds = [req.body.SubjectId];
        }
        let stuAcaYearSubjectMapping = [];
        if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
            stuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
                where: { SubjectId: { $in: req.body.SubjectIds } },
                include: [
                    {
                        model: db.StudentAcademicYearMapping,
                        attributes: [],
                        where: {
                            AcademicYearId: Number(req.token.AcademicYearId),
                        },
                    },
                ],
            });
        }

        // class and location filter
        let matchCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            IsDeleted: false,
            IsActive: true,
        };

        if (req.body.IsActive === false) {
            matchCond.IsActive = false;
        }

        if (req.body.SectionIds && req.body.SectionIds.length > 0 && req.body.SubjectIds && req.body.SubjectIds.length > 0) {
            let acaYearMappingIdArrays = [];
            acaYearMappingIdArrays.push(stuAcaYearSectionMapping.map((e) => e.StudentAcademicYearMappingId));
            acaYearMappingIdArrays.push(stuAcaYearSubjectMapping.map((e) => e.StudentAcademicYearMappingId));
            let acaYearMappingIds = await common.getSameValuesFromArrays(acaYearMappingIdArrays);
            matchCond.Id = { $in: acaYearMappingIds };
        } else if (req.body.SectionIds && req.body.SectionIds.length > 0) {
            matchCond.Id = { $in: stuAcaYearSectionMapping.map((e) => e.StudentAcademicYearMappingId) };
        } else if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
            matchCond.Id = { $in: stuAcaYearSubjectMapping.map((e) => e.StudentAcademicYearMappingId) };
        }

        // if Class filter
        if (req.body.ClassId) {
            matchCond.ClassId = req.body.ClassId;
        } else if (req.body.ClassIds && req.body.ClassIds.length > 0) {
            matchCond.ClassId = { $in: req.body.ClassIds };
        }

        // location filter
        if (req.body.LocationId) {
            matchCond.LocationId = req.body.LocationId;
        } else if (req.body.LocationIds && req.body.LocationIds.length > 0) {
            matchCond.LocationId = { $in: req.body.LocationIds };
        }

        let studentCond = {
            IsDeleted: false,
            IsStudentLeft: false,
            // IsInActive: false,
            BranchId: Number(req.token.BranchId),
        };

        // if board filter
        if (req.body.BoardId) {
            studentCond.BoardId = req.body.BoardId;
        } else if (req.body.BoardIds && req.body.BoardIds.length > 0) {
            studentCond.BoardId = { $in: req.body.BoardIds };
        }

        // // student status condition
        // if(req.body.IsInActive === true){
        //     studentCond.IsInActive = true;
        // }

        matchCond.AcademicYearId = Number(req.token.AcademicYearId);
        let responseData = await db.StudentAcademicYearMapping.findAll({
            where: matchCond,
            include: [
                {
                    model: db.Student,
                    required: true,
                    where: studentCond,
                    attributes: [],
                    include: [
                        {
                            model: db.UserProfile,
                            as: 'UserProfileIdData',
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.col('Student.UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('Student.FirstName'), 'FirstName'],
                    [Sequelize.literal('Student.FirstName'), 'FirstName'],
                    [Sequelize.literal('Student.LastName'), 'LastName'],
                    [Sequelize.literal('Student.RollNo'), 'RollNo'],
                    [Sequelize.literal('Student.UserId'), 'UserId'],
                    [Sequelize.literal('Student.FatherName'), 'FatherName'],
                    [Sequelize.literal('Student.SchoolSrNo'), 'SchoolSrNo'],
                    [Sequelize.literal('Class.Name'), 'ClassName'],
                ],
            },
            order: [[{ model: db.Student }, 'FirstName', 'ASC']],
        });
        responseData = JSON.parse(JSON.stringify(responseData));

        const dbStudentSection = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: responseData.map((i) => i.Id) },
            },
            include: [
                {
                    model: db.Section,
                    as: 'Section',
                    attributes: ['Id', 'Name'],
                },
            ],
        });

        // set data and sections
        responseData.forEach((data) => {
            let studentSections = dbStudentSection.filter((i) => i.StudentAcademicYearMappingId === data.Id);

            data.SectionNames = [];
            data.SectionIds = [];
            studentSections.forEach((i) => {
                data.SectionNames.push(i.Section.Name);
                data.SectionIds.push(i.SectionId);
            });

            data.SectionNames = data.SectionNames.join(', ');
            data.StudentAcademicYearMappingId = data.Id;
        });

        res.json({
            data: responseData,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelStudent = async function (req, res) {
    try {
        let LocationCond = {};
        let ClassCond = {};
        let SectionCond = {};
        let BoardCond = {};
        let SubjectCond = {};
        let stuNameCond = {};
        if (req.body.LocationIds?.length > 0) {
            LocationCond.LocationId = { [Op.in]: req.body.LocationIds };
        }
        if (req.body?.ClassIds?.length > 0) {
            ClassCond.ClassId = { [Op.in]: req.body.ClassIds };
        }
        if (req.body?.SectionIds?.length > 0) {
            SectionCond.SectionId = { [Op.in]: req.body.SectionIds };
        }
        if (req.body?.BoardIds?.length > 0) {
            BoardCond.BoardId = { [Op.in]: req.body.BoardIds };
        }
        if (req.body?.SubjectIds?.length > 0) {
            SubjectCond.SubjectId = { [Op.in]: req.body.SubjectIds };
        }
        if (req.body.Name && req.body.Name.length > 0) {
            stuNameCond = {
                $or: [{ FirstName: { $like: '%' + req.body.Name + '%' } }, { LastName: { $like: '%' + req.body.Name + '%' } }],
            };
        }
        // get all student
        let dbStuAcaYearMapping = await db.StudentAcademicYearMapping.findAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
                IsActive: true,
                ...ClassCond,
                ...LocationCond,
            },
            include: [
                {
                    model: db.Student,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        IsStudentLeft: false,
                        // IsInActive: false,
                        BranchId: Number(req.token.BranchId),
                        ...BoardCond,
                        ...stuNameCond,
                    },
                    include: [
                        {
                            model: db.Board,
                            attributes: [],
                        },
                        {
                            model: db.User,
                            attributes: [],
                        },
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                        {
                            model: db.CasteCategory,
                            attributes: [],
                        },
                        {
                            model: db.AcademicBranch,
                            attributes: [],
                        },
                        {
                            model: db.House,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
                {
                    model: db.Location,
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    where: {
                        ...SectionCond,
                    },
                    required: true,
                    attributes: [],
                },
                {
                    model: db.StudentAcademicYearSubjectMapping,
                    as: 'StudentAcademicYearSubjectMappings',
                    where: {
                        ...SubjectCond,
                    },
                    required: false,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.FirstName'), 'FirstName'],
                    [Sequelize.col('Student.LastName'), 'LastName'],
                    [Sequelize.col('Student.FatherName'), 'FatherName'],
                    [Sequelize.col('Student.RollNo'), 'RollNo'],
                    [Sequelize.col('Student.SchoolSrNo'), 'SchoolSrNo'],
                    [Sequelize.col('Student.EnrolmentNo'), 'EnrolmentNo'],
                    [Sequelize.col('Student.PreviousSchool'), 'PreviousSchool'],
                    [Sequelize.col('Student.Board.Name'), 'BoardName'],
                    [Sequelize.col('Student.User.Username'), 'Username'],
                    [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                    [Sequelize.col('Student.UserProfile.Email'), 'Email'],
                    [Sequelize.col('Student.UserProfile.BirthDate'), 'BirthDate'],
                    [Sequelize.col('Student.UserProfile.Age'), 'Age'],
                    [Sequelize.col('Student.UserProfile.Gender'), 'Gender'],
                    [Sequelize.col('Student.UserProfile.ContactNumber'), 'ContactNumber'],
                    [Sequelize.col('Student.CasteCategory.Name'), 'CasteCategoryName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Location.Name'), 'LocationName'],
                    [Sequelize.col('Student.AcademicBranch.Name'), 'AcademicBranchName'],
                    [Sequelize.col('Student.House.Name'), 'HouseName'],
                ],
            },
            order: [
                [Sequelize.col('Class.Name'), 'ASC'],
                [Sequelize.col('Student.FirstName'), 'ASC'],
            ],
        });

        // let dbClassSubjectMapping = await db.ClassSubjectMapping.findAll({
        //     include: [
        //         {
        //             model: db.Class,
        //             where: {
        //                 IsDeleted: false,
        //             },
        //             attributes: [],
        //         },
        //     ],
        //     raw: true,
        // });

        // get all student's sections
        let dbStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStuAcaYearMapping.map((e) => e.Id) },
                ...SectionCond,
            },
            include: [
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
        });

        // get all student's subjects
        let dbStuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                StudentAcademicYearMappingId: { $in: dbStuAcaYearMapping.map((e) => e.Id) },
            },
            include: [
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.col('Subject.Name'), 'SubjectName']],
            },
        });

        // set sections and subjects in students
        dbStuAcaYearMapping.forEach((data) => {
            // Add section data
            data.dataValues.SectionNames = [
                ...new Set(
                    dbStuAcaYearSectionMapping.filter((e) => e.StudentAcademicYearMappingId == data.Id).map((e) => e.dataValues.SectionName)
                ),
            ].join(', ');

            // Add subject data
            let studentSubjects = dbStuAcaYearSubjectMapping.filter((e) => e.StudentAcademicYearMappingId == data.Id);

            data.dataValues.SubjectNames = [...new Set(studentSubjects.map((e) => e.dataValues.SubjectName))].join(', ');

            // Initialize categorized subject lists
            // let CompulsorySubjectIds = [];
            // let OptionalSubjectIds = [];
            // let AdditionalSubjectIds = [];
            // let PracticalSubjectIds = [];

            // // Categorize subjects based on `ClassId`
            // let classSubjects = dbClassSubjectMapping.filter((cs) => cs.ClassId == data.dataValues.ClassId);

            // classSubjects.forEach((row) => {
            //     if (row?.SubjectType == enums.SubjectType.Compulsory.value) {
            //         CompulsorySubjectIds.push(row.SubjectId);
            //     } else if (row?.SubjectType == enums.SubjectType.Optional.value) {
            //         OptionalSubjectIds.push(row.SubjectId);
            //     } else if (row?.SubjectType == enums.SubjectType.Additional.value) {
            //         AdditionalSubjectIds.push(row.SubjectId);
            //     } else if (row?.SubjectType == enums.SubjectType.Practical.value) {
            //         PracticalSubjectIds.push(row.SubjectId);
            //     }
            // });

            // // Assign categorized subject names to the student
            // data.dataValues.CompulsorySubjectNames = [
            //     ...new Set(studentSubjects.filter((i) => CompulsorySubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            // ].join(', ');

            // data.dataValues.OptionalSubjectNames = [
            //     ...new Set(studentSubjects.filter((i) => OptionalSubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            // ].join(', ');

            // data.dataValues.AdditionalSubjectNames = [
            //     ...new Set(studentSubjects.filter((i) => AdditionalSubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            // ].join(', ');

            // data.dataValues.PracticalSubjectNames = [
            //     ...new Set(studentSubjects.filter((i) => PracticalSubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            // ].join(', ');

            let CompulsorySubjects = [];
            let OptionalSubjects = [];
            let AdditionalSubjects = [];
            let PracticalSubjects = [];
            // Categorize subjects based on `SubjectType` from `StudentAcademicYearSubjectMapping`
            studentSubjects.forEach((subject) => {
                if (subject.SubjectType == enums.SubjectType.Compulsory.value) {
                    CompulsorySubjects.push(subject.dataValues.SubjectName);
                } else if (subject.SubjectType == enums.SubjectType.Optional.value) {
                    OptionalSubjects.push(subject.dataValues.SubjectName);
                } else if (subject.SubjectType == enums.SubjectType.Additional.value) {
                    AdditionalSubjects.push(subject.dataValues.SubjectName);
                } else if (subject.SubjectType == enums.SubjectType.Practical.value) {
                    PracticalSubjects.push(subject.dataValues.SubjectName);
                }
            });
            data.dataValues.CompulsorySubjectNames = [...new Set(CompulsorySubjects)].join(', ');
            data.dataValues.OptionalSubjectNames = [...new Set(OptionalSubjects)].join(', ');
            data.dataValues.AdditionalSubjectNames = [...new Set(AdditionalSubjects)].join(', ');
            data.dataValues.PracticalSubjectNames = [...new Set(PracticalSubjects)].join(', ');
        });

        // set Gender in students
        dbStuAcaYearMapping.forEach((data) => {
            // add gender data
            if (data.dataValues.Gender)
                data.dataValues.Gender =
                    enums.Gender.enums
                        .find((e) => e.value == data.dataValues.Gender)
                        .key.replace(/([A-Z])/g, ' $1')
                        .trim() ?? '';
        });
        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Students'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            // { header: "Sr No", key: "SrNo" },
            { header: 'First Name', key: 'FirstName' },
            { header: 'Last Name', key: 'LastName' },
            { header: 'Father Name', key: 'FatherName' },
            { header: 'Gender', key: 'Gender' },
            { header: 'Username', key: 'Username' },
            { header: 'Location', key: 'LocationName' },
            { header: 'Academic Branch', key: 'AcademicBranchName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Section(s)', key: 'SectionNames' },
            { header: 'Board', key: 'BoardName' },
            { header: 'Birth Date', key: 'BirthDate' },
            { header: 'Age', key: 'Age' },
            { header: 'Roll No', key: 'RollNo' },
            { header: 'School Sr No', key: 'SchoolSrNo' },
            { header: 'Enrolment No', key: 'EnrolmentNo' },
            { header: 'Email', key: 'Email' },
            { header: 'Contact Number', key: 'ContactNumber' },
            { header: 'Caste Category', key: 'CasteCategoryName' },
            // { header: 'Subject(s)', key: 'SubjectNames' },
            { header: 'Compulsory Subjects', key: 'CompulsorySubjectNames' },
            { header: 'Optional Subjects', key: 'OptionalSubjectNames' },
            { header: 'Additional Subjects', key: 'AdditionalSubjectNames' },
            { header: 'Practical Subjects', key: 'PracticalSubjectNames' },
            { header: 'House', key: 'HouseName' },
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
        await dbStuAcaYearMapping.forEach(async (data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                FirstName: data.dataValues.FirstName,
                LastName: data.dataValues.LastName,
                FatherName: data.dataValues.FatherName,
                Gender: data.dataValues.Gender,
                Username: data.dataValues.Username,
                ClassName: data.dataValues.ClassName,
                BoardName: data.dataValues.BoardName,
                LocationName: data.dataValues.LocationName,
                AcademicBranchName: data.dataValues.AcademicBranchName,
                SectionNames: data.dataValues.SectionNames,
                BirthDate: data.dataValues.BirthDate,
                Age: data.dataValues.Age,
                RollNo: data.dataValues.RollNo,
                SchoolSrNo: data.dataValues.SchoolSrNo,
                EnrolmentNo: data.dataValues.EnrolmentNo,
                Email: data.dataValues.Email,
                ContactNumber: data.dataValues.ContactNumber,
                CasteCategoryName: data.dataValues.CasteCategoryName,
                // SubjectNames: data.dataValues.SubjectNames,
                CompulsorySubjectNames: data.dataValues.CompulsorySubjectNames,
                OptionalSubjectNames: data.dataValues.OptionalSubjectNames,
                AdditionalSubjectNames: data.dataValues.AdditionalSubjectNames,
                PracticalSubjectNames: data.dataValues.PracticalSubjectNames,
                HouseName: data.dataValues.HouseName,
            });
        });
        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_At_hh_ii');
        let fileName = 'Student_Exported_On' + currentDate + '.xlsx';
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + fileName);

        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel to update student
exports.DownloadExcelToUpdateStudent2 = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, studentExcelUpdateModel);
        if (!isValidate)
            return res.status(HttpStatusCode.BAD_REQUEST).json({
                status: HttpStatusCode.BAD_REQUEST,
                data: validationError,
            });

        let academicYearCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            ClassId: req.body.ClassId,
            LocationId: { $in: req.body.LocationIds },
            IsActive: true,
            IsDeleted: false,
        };

        // get student section mapping
        // let dbStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
        //     where: {
        //         SectionId: req.body.SectionId
        //     },
        //     include: [
        //         {
        //             model: db.StudentAcademicYearMapping,
        //             where: academicYearCond
        //         }
        //     ],
        // })

        // let dbStuAcaYearSectionMappingIds = []
        // if (dbStuAcaYearSectionMapping.length > 0) {
        //     dbStuAcaYearSectionMappingIds = dbStuAcaYearSectionMapping.map(e => e.StudentAcademicYearMappingId)
        //     academicYearCond.Id = { $in: dbStuAcaYearSectionMappingIds }
        // }

        // get year mapping data
        let yearStudentData = await db.StudentAcademicYearMapping.findAll({
            where: academicYearCond,
            include: [
                {
                    model: db.Location,
                    attributes: ['Id', 'Name', 'Code'],
                },
                {
                    model: db.Class,
                    attributes: ['Id', 'Name', 'Code'],
                },
            ],
        });

        let yearStudentIds = yearStudentData.map((x) => x.StudentId);
        let AcademicYearStudentIds = yearStudentData.map((x) => x.Id);

        // get students
        let dbStudents = await db.Student.findAll({
            where: {
                IsDeleted: false,
                IsStudentLeft: false,
                // IsInActive: false,
                BranchId: Number(req.token.BranchId),
                BoardId: req.body.BoardId,
                Id: {
                    $in: yearStudentIds,
                },
            },
            include: [
                {
                    model: db.Board,
                    attributes: ['Id', 'Name', 'Code'],
                },
                {
                    model: db.User,
                    attributes: [],
                },
                {
                    model: db.UserProfile,
                    attributes: [],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('UserProfile.BirthDate'), 'BirthDate'],
                    [Sequelize.col('User.Username'), 'Username'],
                    [Sequelize.col('UserProfile.ContactNumber'), 'ContactNumber'],
                    [Sequelize.col('UserProfile.AddressLine1'), 'AddressLine1'],
                    [Sequelize.col('UserProfile.AddressLine2'), 'AddressLine2'],
                    [Sequelize.col('UserProfile.City'), 'City'],
                    [Sequelize.col('UserProfile.State'), 'State'],
                    [Sequelize.col('UserProfile.Country'), 'Country'],
                    [Sequelize.col('UserProfile.PinCode'), 'PinCode'],
                    [Sequelize.col('PermanentAddress'), 'PermanentAddress'],
                    [Sequelize.col('BirthDate'), 'BirthDate'],
                    [Sequelize.col('DateOfAdmission'), 'DateOfAdmission'],
                    [Sequelize.col('Board.Name'), 'BoardName'],
                ],
            },
        });

        // get student section mapping
        let dbStuAcaYearSection = await db.StudentAcademicYearSectionMapping.findAll({
            where: {
                StudentAcademicYearMappingId: {
                    $in: AcademicYearStudentIds,
                },
            },
            include: [
                {
                    model: db.Section,
                    required: false,
                    where: {
                        IsDeleted: false,
                    },
                },
            ],
            attributes: {
                include: [[Sequelize.col('Section.Name'), 'SectionName']],
            },
        });
        // get student section mapping
        let dbStuAcaYearSubject = await db.StudentAcademicYearSubjectMapping.findAll({
            where: {
                StudentAcademicYearMappingId: {
                    $in: AcademicYearStudentIds,
                },
            },
            include: [
                {
                    model: db.Subject,
                    required: false,
                    where: {
                        IsDeleted: false,
                    },
                },
            ],
            attributes: {
                include: [[Sequelize.col('Subject.Name'), 'SubjectName']],
            },
        });

        // let dbClassSubjectMapping = await db.ClassSubjectMapping.findAll({
        //     include: [
        //         {
        //             model: db.Class,
        //             where: {
        //                 IsDeleted: false,
        //                 Id: req.body.ClassId,
        //             },
        //             attributes: [],
        //         },
        //     ],
        //     raw: true,
        // });

        dbStudents.forEach((s) => {
            const student = yearStudentData.find((ys) => ys.StudentId == s.Id);
            s.dataValues.LocationName = student?.Location?.Name;
            s.dataValues.ClassName = student?.Class?.Name;

            const studentSections = dbStuAcaYearSection.filter((i) => i.StudentAcademicYearMappingId == student.Id);
            s.dataValues.SectionName = studentSections.map((m1) => m1?.dataValues?.SectionName).join(',');
            const subjectData = dbStuAcaYearSubject.filter((i) => i.StudentAcademicYearMappingId == student.Id);

            // let CompulsorySubjectIds = [];
            // let OptionalSubjectIds = [];
            // let AdditionalSubjectIds = [];
            // let PracticalSubjectIds = [];
            // dbClassSubjectMapping.forEach((row) => {
            //     if (row?.SubjectType == enums.SubjectType.Compulsory.value) {
            //         CompulsorySubjectIds.push(row.SubjectId);
            //     } else if (row?.SubjectType == enums.SubjectType.Optional.value) {
            //         OptionalSubjectIds.push(row.SubjectId);
            //     } else if (row?.SubjectType == enums.SubjectType.Additional.value) {
            //         AdditionalSubjectIds.push(row.SubjectId);
            //     } else if (row?.SubjectType == enums.SubjectType.Practical.value) {
            //         PracticalSubjectIds.push(row.SubjectId);
            //     }
            // });

            // s.dataValues.CompulsorySubjectIds = subjectData
            //     .filter((i) => i.SubjectType == enums.SubjectType.Compulsory.value)
            //     .map((i) => i.SubjectId);
            // s.dataValues.OptionalSubjectIds = subjectData.filter((i) => i.SubjectType == enums.SubjectType.Optional.value).map((i) => i.SubjectId);
            // s.dataValues.AdditionalSubjectIds = subjectData
            //     .filter((i) => i.SubjectType == enums.SubjectType.Additional.value)
            //     .map((i) => i.SubjectId);
            // s.dataValues.PracticalSubjectIds = subjectData.filter((i) => i.SubjectType == enums.SubjectType.Practical.value).map((i) => i.SubjectId);
            s.dataValues.CompulsorySubjectNames = subjectData
                .filter((i) => i.SubjectType == enums.SubjectType.Compulsory.value)
                .map((i) => i.dataValues.SubjectName)
                .join(',');
            s.dataValues.OptionalSubjectNames = subjectData
                .filter((i) => i.SubjectType == enums.SubjectType.Optional.value)
                .map((i) => i.dataValues.SubjectName)
                .join(',');
            s.dataValues.AdditionalSubjectNames = subjectData
                .filter((i) => i.SubjectType == enums.SubjectType.Additional.value)
                .map((i) => i.dataValues.SubjectName)
                .join(',');

            s.dataValues.PracticalSubjectNames = subjectData
                .filter((i) => i.SubjectType == enums.SubjectType.Practical.value)
                .map((i) => i.dataValues.SubjectName)
                .join(',');

            // s.dataValues.SubjectName = studentSubjects.map((m1) => m1?.dataValues?.SubjectName).join(',')
        });

        // return res.send(dbStudents)
        if (dbStudents?.length == 0) {
            return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });
        }
        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Students'); // New Worksheet

        await worksheet.protect('12345678', {
            selectLockedCells: false,
            formatColumns: true,
        });

        const editableColumns = [
            'BirthDate',
            'RollNo',
            'GRNumber',
            'EnrolmentNo',
            'UIDNumber',
            'PENNumber',
            'DateOfAdmission',
            // 'ParentMobile',
            'BoardName',
            'LocationName',
            'ClassName',
            'SectionName',
            // "SubjectName"
            'CompulsorySubjectNames',
            'OptionalSubjectNames',
            'AdditionalSubjectNames',
            'PracticalSubjectNames',
            'PermanentAddress',
            'AddressLine1',
            'AddressLine2',
            'City',
            'State',
            'Country',
            'PinCode',
            'IsNewStudent',
        ];

        // Column for data in excel. key must match data key
        worksheet.columns = [
            { header: 'SrNo', key: 'SrNo' },
            { header: 'Username', key: 'Username' },
            { header: 'FirstName', key: 'FirstName' },
            { header: 'LastName', key: 'LastName' },
            { header: 'ContactNumber', key: 'ContactNumber' },
            { header: 'SchoolSrNo', key: 'SchoolSrNo' },
            { header: 'FatherName', key: 'FatherName' },
            { header: 'BirthDate', key: 'BirthDate' },
            { header: 'RollNo', key: 'RollNo' },
            { header: 'GRNumber', key: 'GRNumber' },
            { header: 'EnrolmentNo', key: 'EnrolmentNo' },
            { header: 'UIDNumber', key: 'UIDNumber' },
            { header: 'PENNumber', key: 'PENNumber' },
            { header: 'DateOfAdmission', key: 'DateOfAdmission' },
            // { header: 'ParentMobile', key: 'ParentMobile' },
            { header: 'Board', key: 'BoardName' },
            { header: 'Location', key: 'LocationName' },
            { header: 'Class', key: 'ClassName' },
            { header: 'Sections', key: 'SectionName' },
            // { header: "Subjects", key: "SubjectName" },
            { header: 'CompulsorySubjectNames', key: 'CompulsorySubjectNames' },
            { header: 'OptionalSubjectNames', key: 'OptionalSubjectNames' },
            { header: 'AdditionalSubjectNames', key: 'AdditionalSubjectNames' },
            { header: 'PracticalSubjectNames', key: 'PracticalSubjectNames' },
            { header: 'PermanentAddress', key: 'PermanentAddress' },
            { header: 'AddressLine1', key: 'AddressLine1' },
            { header: 'AddressLine2', key: 'AddressLine2' },
            { header: 'City', key: 'City' },
            { header: 'State', key: 'State' },
            { header: 'Country', key: 'Country' },
            { header: 'PinCode', key: 'PinCode' },
            { header: 'IsNewStudent', key: 'IsNewStudent' },
        ];

        // force the columns to be at least as long as their header row.
        // Have to take this approach because ExcelJS doesn't have an autofit property.
        worksheet.columns.forEach((column) => {
            column.width = column.header.length < 12 ? 12 : column.header.length;
            if (editableColumns.includes(column.key)) {
                column.protection = { locked: false, lockText: false };
            }
        });

        // Make the header bold.
        // Note: in Excel the rows are 1 based, meaning the first row is 1 instead of 0.
        worksheet.getRow(1).font = { bold: true };

        // Dump all the data into Excel
        dbStudents.forEach(async (data, index) => {
            let BirthDate = data.dataValues.BirthDate ? new Date(data.dataValues.BirthDate) : null;
            let DateOfAdmission = data.dataValues.DateOfAdmission ? new Date(data.dataValues.DateOfAdmission) : null;
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                SrNo: index + 1,
                Username: data.dataValues.Username,
                FirstName: data.dataValues.FirstName,
                LastName: data.dataValues.LastName,
                FatherName: data.dataValues.FatherName,
                BirthDate: BirthDate,
                RollNo: data.dataValues.RollNo,
                GRNumber: data.dataValues.GRNumber,
                SchoolSrNo: data.dataValues.SchoolSrNo,
                EnrolmentNo: data.dataValues.EnrolmentNo,
                UIDNumber: data.dataValues.UIDNumber,
                PENNumber: data.dataValues.PENNumber,
                ContactNumber: data.dataValues.ContactNumber,
                DateOfAdmission: DateOfAdmission,
                // ParentMobile: data.dataValues.ParentMobile,
                BoardName: data?.dataValues.BoardName,
                LocationName: data?.dataValues.LocationName,
                ClassName: data?.dataValues.ClassName,
                SectionName: data?.dataValues?.SectionName,
                // SubjectName: data?.dataValues?.SubjectName,
                CompulsorySubjectNames: data?.dataValues?.CompulsorySubjectNames,
                OptionalSubjectNames: data?.dataValues?.OptionalSubjectNames,
                AdditionalSubjectNames: data?.dataValues?.AdditionalSubjectNames,
                PracticalSubjectNames: data?.dataValues?.PracticalSubjectNames,
                PermanentAddress: data.dataValues.PermanentAddress,
                AddressLine1: data.dataValues.AddressLine1,
                AddressLine2: data.dataValues.AddressLine2,
                City: data.dataValues.City,
                State: data.dataValues.State,
                Country: data.dataValues.Country,
                PinCode: data.dataValues.PinCode,
                IsNewStudent: data.dataValues.IsNewStudent == true ? 'Yes' : 'No',
            });
        });
        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_hh:ii');
        let fileName = 'Student_Exported_On' + currentDate + '.xlsx';
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + fileName);

        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.Exported.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName
        );
        return workbook.xlsx.write(res).then(function () {
            res.status(200).end();
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download Student Certificate
exports.DownloadStudentCertificate = async function (req, res) {
    let page, browser;
    try {
        // let tokenData = await common.getTokenData(req);
        // check if institute or principal user
        if (req.token.UserRoleId == enums.UserRole.Student.value) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.headers.instituteid),
            },
        });

        // get student
        let dbStudent = await db.StudentAcademicYearMapping.findOne({
            where: {
                Id: Number(req.params.studentAcademicYearMappingId),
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
                            model: db.CasteCategory,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.Class,
                    attributes: ['Id'],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.FirstName'), 'StudentFirstName'],
                    [Sequelize.col('Student.LastName'), 'StudentLastName'],
                    [Sequelize.col('Class.Name'), 'ClassName'],
                    [Sequelize.col('Student.SchoolSrNo'), 'StudentSchoolSrNo'],
                    [Sequelize.col('Student.FatherName'), 'StudentFatherName'],
                    [Sequelize.col('Student.MotherName'), 'StudentMotherName'],
                    [Sequelize.col('Student.UserProfile.Gender'), 'Gender'],
                    [Sequelize.col('Student.UserProfile.BirthDate'), 'StudentBirthDate'],
                    [Sequelize.col('Student.UserProfile.AddressLine1'), 'AddressLine1'],
                    [Sequelize.col('Student.UserProfile.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.col('Student.CasteCategory.Name'), 'CasteCategoryName'],
                ],
            },
        });

        if (!dbStudent) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }

        let dataToReplace = {};
        dataToReplace.CasteCategoryName = dbStudent.dataValues.CasteCategoryName ?? '';
        dataToReplace.AddressLine1 = dbStudent.dataValues.AddressLine1 ?? '';
        dataToReplace.UserProfileImage = dbStudent.dataValues.UserProfileImage ?? con.NO_PROFILE_IMG_URL;
        dataToReplace.Gender =
            enums.Gender.enums
                .find((e) => e.value == dbStudent?.dataValues?.Gender)
                ?.key.replace(/([A-Z])/g, ' $1')
                .trim() ?? '';
        dataToReplace.StudentFatherName = dbStudent.dataValues.StudentFatherName ?? '';
        dataToReplace.StudentMotherName = dbStudent.dataValues.StudentMotherName ?? '';
        dataToReplace.StudentFirstName = dbStudent.dataValues.StudentFirstName ?? '';
        dataToReplace.StudentLastName = dbStudent.dataValues.StudentLastName ?? '';
        dataToReplace.StudentSchoolSrNo = dbStudent.dataValues.StudentSchoolSrNo ?? '';
        dataToReplace.InstituteName = dbInstitute.dataValues.Name ?? '';
        dataToReplace.InstituteBlock = dbInstitute.dataValues.Block ?? '';
        dataToReplace.PspCode = dbInstitute.dataValues.PspCode ?? '';
        dataToReplace.UdiseCode = dbInstitute.dataValues.UdiseCode ?? '';
        dataToReplace.InstituteDistrict = dbInstitute.dataValues.District ?? '';
        dataToReplace.ClassName = dbStudent.dataValues.ClassName ?? '';
        dataToReplace.StudentBirthDate = dbStudent.dataValues.StudentBirthDate
            ? await common.getFromFormat(dbStudent.dataValues.StudentBirthDate, 'dd-mm-yyyy')
            : '';
        dataToReplace.CurrentDate = await common.getFromFormat(new Date(), 'dd-mm-yyyy');

        // generate invoice
        var html = await common.readFileAsync(__dirname + '/student-certificate.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            // defaultViewport: { width: 1920, height: 1080 }
        });

        var htmlToSend = template(dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend, { waitUntil: 'domcontentloaded' });
        const pdfBuffer = await page.pdf({ printBackground: true, format: 'A4', preferCSSPageSize: true });
        await page.close();
        await browser.close();
        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });
        res.end(pdfBuffer);
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
};

// download Student caste wise report
exports.DownloadStudentCasteWiseReport = async function (req, res) {
    let page, browser;
    try {
        // get student
        let dbStudent = await db.StudentAcademicYearMapping.findAll({
            where: {
                AcademicYearId: Number(req.token.AcademicYearId),
                IsDeleted: false,
                IsActive: true,
            },
            include: [
                {
                    model: db.Student,
                    attributes: [],
                    required: true,
                    where: { BranchId: Number(req.token.BranchId), IsDeleted: false },
                    include: [
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
            ],
            attributes: {
                include: [
                    [Sequelize.col('Student.CasteCategoryId'), 'CasteCategoryId'],
                    [Sequelize.col('Student.UserProfile.Gender'), 'Gender'],
                ],
            },
        });

        // get caste
        let dbCastes = await db.CasteCategory.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        // get class
        let dbClasses = await db.Class.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        if (dbStudent.length == 0 || dbClasses.length == 0 || dbCastes.length == 0) {
            return res.json({
                status: HttpStatusCode.CONFLICT,
            });
        }

        // set caste wise counts
        dbCastes.forEach((cst) => {
            let cstData = dbStudent.filter((e) => e.CasteCategoryId == cst.Id);
            dbClasses.forEach((cls) => {
                let data = dbStudent.filter((e) => e.ClassId == cls.Id);
                cst.dataValues[cls.Id] = {};
                cst.dataValues[cls.Id]['Male'] = data.filter(
                    (e) => e.dataValues.Gender == enums.Gender.Male.value && e.dataValues.CasteCategoryId == cst.Id
                ).length;
                cst.dataValues[cls.Id]['Female'] = data.filter(
                    (e) => e.dataValues.Gender == enums.Gender.Female.value && e.dataValues.CasteCategoryId == cst.Id
                ).length;
                cst.dataValues[cls.Id]['Other'] = data.filter(
                    (e) => e.dataValues.Gender == enums.Gender.Other.value && e.dataValues.CasteCategoryId == cst.Id
                ).length;
                cls.dataValues['TotalMale'] = data.filter(
                    (e) => e.dataValues.Gender == enums.Gender.Male.value && e.dataValues.CasteCategoryId != null
                ).length;
                cls.dataValues['TotalFemale'] = data.filter(
                    (e) => e.dataValues.Gender == enums.Gender.Female.value && e.dataValues.CasteCategoryId != null
                ).length;
                cls.dataValues['TotalOther'] = data.filter(
                    (e) => e.dataValues.Gender == enums.Gender.Other.value && e.dataValues.CasteCategoryId != null
                ).length;
                cls.dataValues['Total'] = data.filter((e) => e.dataValues.Gender != null && e.dataValues.CasteCategoryId != null).length;
            });
            cst.dataValues['TotalMale'] = cstData.filter((e) => e.dataValues.Gender == enums.Gender.Male.value).length;
            cst.dataValues['TotalFemale'] = cstData.filter((e) => e.dataValues.Gender == enums.Gender.Female.value).length;
            cst.dataValues['TotalOther'] = cstData.filter((e) => e.dataValues.Gender == enums.Gender.Other.value).length;
            // cst.dataValues["Total"] = data.filter(e => e.dataValues.Gender != null).length;
        });

        let dataToReplace = {};
        dataToReplace.CasteList = '';
        dataToReplace.CasteListGenderRow = '';
        dataToReplace.ClassRow = '';
        dataToReplace.TotalRow = '';
        dbCastes.forEach((cst) => {
            dataToReplace.CasteList += `<th colspan=3 style="text-align: center;vertical-align:center">${cst.Name}</th>`;
            dataToReplace.CasteListGenderRow += `<th style="text-align: center;vertical-align:center">M</th>
            <th style="text-align: center;vertical-align:center">F</th>
            <th style="text-align: center;vertical-align:center">Oth</th>`;
        });

        dbClasses.forEach((cls) => {
            dataToReplace.ClassRow += `
            <tr>
                <td style="text-align: center;vertical-align:center"><b>${cls.Name}</b></td>
            `;
            dbCastes.forEach((cst) => {
                dataToReplace.ClassRow += `<td style="text-align: center;vertical-align:center">${cst.dataValues[cls.Id]['Male']}</td>`;
                dataToReplace.ClassRow += `<td style="text-align: center;vertical-align:center">${cst.dataValues[cls.Id]['Female']}</td>`;
                dataToReplace.ClassRow += `<td style="text-align: center;vertical-align:center">${cst.dataValues[cls.Id]['Other']}</td>`;
            });
            dataToReplace.ClassRow += `<td style="text-align: center;vertical-align:center">${cls.dataValues['TotalMale']}</td>`;
            dataToReplace.ClassRow += `<td style="text-align: center;vertical-align:center">${cls.dataValues['TotalFemale']}</td>`;
            dataToReplace.ClassRow += `<td style="text-align: center;vertical-align:center">${cls.dataValues['TotalOther']}</td>`;
            dataToReplace.ClassRow += `<td style="text-align: center;vertical-align:center"><b>${cls.dataValues['Total']}</b></td>`;
            dataToReplace.ClassRow += `</tr>`;
        });

        dbCastes.forEach((cst) => {
            dataToReplace.TotalRow += `<td style="text-align: center;vertical-align:center">${cst.dataValues.TotalMale}</td>
            <td style="text-align: center;vertical-align:center">${cst.dataValues.TotalFemale}</td>
            <td style="text-align: center;vertical-align:center">${cst.dataValues.TotalOther}</td>`;
        });
        dataToReplace.TotalRow += `<td style="text-align: center;vertical-align:center">${dbStudent.filter((e) => e.dataValues.Gender == enums.Gender.Male.value && e.dataValues.CasteCategoryId != null).length}</td>
        <td style="text-align: center;vertical-align:center">${dbStudent.filter((e) => e.dataValues.Gender == enums.Gender.Female.value && e.dataValues.CasteCategoryId != null).length}</td>
        <td style="text-align: center;vertical-align:center">${dbStudent.filter((e) => e.dataValues.Gender == enums.Gender.Other.value && e.dataValues.CasteCategoryId != null).length}</td>
        <td style="text-align: center;vertical-align:center"><b>${dbStudent.filter((e) => e.dataValues.CasteCategoryId != null).length}</b></td>
        `;

        // generate invoice
        var html = await common.readFileAsync(__dirname + '/student-caste-report.html', 'utf8');
        var template = handlebars.compile(JSON.parse(JSON.stringify(html)));

        browser = await puppeteer.launch({
            executablePath: '/snap/bin/chromium',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
            // defaultViewport: { width: 1920, height: 1080 }
        });

        var htmlToSend = template(dataToReplace);
        // we are using headless mode
        page = await browser.newPage();
        // We set the page content as the generated html by handlebars
        await page.setContent(htmlToSend, { waitUntil: 'domcontentloaded' });
        const pdfBuffer = await page.pdf({ printBackground: true, format: 'A4', preferCSSPageSize: true });
        await page.close();
        await browser.close();
        res.writeHead(200, {
            'Content-Type': 'application/pdf',
            'Content-Length': pdfBuffer.length,
            'Content-disposition': 'attachment;',
        });
        res.end(pdfBuffer);

        auditLog.addAuditLogs(
            AuditModules.UdiseReport,
            enums.AuditAction.Generated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
    } catch (error) {
        await page.close();
        await browser.close();
        common.throwException(error, res);
    }
};

exports.GetAcademicYearStudentWise = async (req, res) => {
    try {
        const studentId = req.token.StudentId;
        if (!studentId) {
            res.status(400).json({ message: 'Student Not Found.' });
        }
        const studentMappings = await db.StudentAcademicYearMapping.findAll({
            where: { StudentId: studentId },
            include: [
                {
                    model: db.Student,
                    attributes: ['FirstName', 'LastName'],
                },
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: ['StartDate', 'EndDate', 'Title', 'Code'],
                },
            ],
        });

        const response = studentMappings?.map((mapping) => ({
            AcademicYearId: mapping.AcademicYearId,
            FirstName: mapping.Student.FirstName,
            LastName: mapping.Student.LastName,
            StartDate: mapping.AcademicYear.StartDate,
            EndDate: mapping.AcademicYear.EndDate,
            Title: mapping.AcademicYear.Title,
            Code: mapping.AcademicYear.Code,
        }));

        res.json(response);
    } catch (error) {
        res.status(HttpStatusCode.INTERNAL_SERVER_ERROR).json({ error: 'An error occurred while fetching data' });
    }
};

exports.ParentByStudentDetails = async (req, res) => {
    try {
        var dbParent = await db.Student.findAll({
            where: {
                ParentId: req.token.ParentId,
                IsDeleted: false,
            },
            attributes: ['Id', 'FirstName', 'LastName', 'BranchId', 'UserProfileId'],
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: {
                        IsDeleted: false,
                        IsActive: true
                    },
                    // attributes:['Id','AcademicYearId','StudentId', 'ClassId'],
                    include: [
                        {
                            model: db.AcademicYear,
                            as: 'AcademicYear',
                            attributes: ['Id', 'Title', 'Code'],
                        },
                        {
                            model: db.Class,
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
                {
                    model: db.Branch,
                    attributes: ['Id', 'InstituteId', 'Name'],
                    include: [
                        {
                            model: db.Institute,
                            attributes: ['Id', 'Name'],
                        },
                    ],
                },
                {
                    model: db.UserProfile,
                },
            ],
        });
        if(dbParent.length == 0) {
            return res.status(HttpStatusCode.BAD_REQUEST).json({
            status: HttpStatusCode.BAD_REQUEST,
            data: "There is no Active Children",
        });
        }

        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: dbParent,
        });
    } catch (err) {
        common.throwException(err, res);
    }
};

exports.SwitchStudentProfile = async (req, res) => {
    try {
        var dbStudentAcademicYearMapping = await db.StudentAcademicYearMapping.findOne({
            where: {
                IsDeleted: false,
                Id: req.body.StudentAcademicYearMappingId,
            },
            attributes: ['Id', 'StudentId', 'AcademicYearId'],
            include: [
                {
                    model: db.Student,
                    attributes: ['Id', 'BranchId', 'UserId', 'UserProfileId'],
                    include: [
                        {
                            model: db.Branch,
                            attributes: ['Id', 'InstituteId'],
                            include: [
                                {
                                    model: db.Institute,
                                    attributes:['Id','Name']
                                }
                            ]
                        },
                        {
                            model: db.Parent,
                            attributes: ['Id', 'Image'],
                        },
                    ],
                },
            ],
            raw: true,
            nest: true,
        });

        
        let tokenData = new Object({
            UserId: req.token.UserId,
            // ParentId: req.token.ParentId,
            // UserProfileId: req.token.UserProfileId,
            // FirstName: req.token.FirstName,
            // LastName: req.token.LastName,
            // ContactNumber: req.token.ContactNumber,
            // Email: req.token.Email,
            UserRoleId: req.token.UserRoleId,
            // PermissionSetId: req.token.PermissionSetId,
            // StudentId: dbStudentAcademicYearMapping.StudentId,
            StudentYearMappingId: dbStudentAcademicYearMapping.Id,
            AcademicYearId: dbStudentAcademicYearMapping.AcademicYearId,
            BranchId: dbStudentAcademicYearMapping.Student.BranchId,
            InstituteId: dbStudentAcademicYearMapping.Student.Branch.InstituteId,
            SessionId: req.token.SessionId
            // StudentUserId: dbStudentAcademicYearMapping.Student.UserId,
            // StudentUserProfileId: dbStudentAcademicYearMapping.Student.UserProfileId,
            // UserProfileImage: dbStudentAcademicYearMapping?.Student?.Parent?.Image
            //     ? dbStudentAcademicYearMapping?.Student?.Parent?.Image
            //     : null,
        });

       
        let token = await generateToken(tokenData);

        var userData = {
            UserProfileId: req.token.UserProfileId,
            UserId: req.token.UserId,
            ParentId: req.token.ParentId,
            FirstName: req.token.FirstName,
            LastName: req.token.LastName,
            ContactNumber: req.token.ContactNumber,
            InstituteName: dbStudentAcademicYearMapping?.Student?.Branch?.Institute?.Name || null,
            Email: req.token.Email,
            PermissionSetId: req.token.PermissionSetId,
            StudentId: dbStudentAcademicYearMapping.StudentId,
            StudentYearMappingId: dbStudentAcademicYearMapping.Id,
            AcademicYearId: dbStudentAcademicYearMapping.AcademicYearId,
            BranchId: dbStudentAcademicYearMapping.Student.BranchId,
            InstituteId: dbStudentAcademicYearMapping.Student.Branch.InstituteId,
            StudentUserId: dbStudentAcademicYearMapping.Student.UserId,
            StudentUserProfileId: dbStudentAcademicYearMapping.Student.UserProfileId,
            UserProfileImage: dbStudentAcademicYearMapping?.Student?.Parent?.Image
                ? dbStudentAcademicYearMapping?.Student?.Parent?.Image
                : null,

        }
        return res.status(HttpStatusCode.OK).json({
            status: HttpStatusCode.OK,
            data: token,
            UserData: userData
        });
    } catch (err) {
        return await common.throwException(err, 'Parent Student Details', req, res);
    }
};

exports.GetStudentsByClassBoard = async function (req, res) {
    try {
        let studentCond = [
            { AcademicYearId: req?.body?.AcademicYearId ? Number(req.body.AcademicYearId) : req.token.AcademicYearId},
            { IsDeleted: false },
            { IsActive: true },
        ];

        if (req.body.LocationIds && req.body.LocationIds.length > 0) {
            studentCond.push({ LocationId: { $in: req.body.LocationIds } });
        }
        if (req.body.ClassIds && req.body.ClassIds.length > 0) {
            studentCond.push({ ClassId: { $in: req.body.ClassIds } });
        }
        if (req.body.SectionIds && req.body.SectionIds.length > 0) {
            let studentSecData = await db.StudentAcademicYearSectionMapping.findAll({
                where: { SectionId: { $in: req.body.SectionIds } },
            });
            studentCond.push({ Id: { $in: studentSecData.map((e) => e.StudentAcademicYearMappingId) } });
        }

        let studentData = await db.StudentAcademicYearMapping.findAll({
            where: studentCond,
            attributes: [
                'Id',
                'AcademicYearId',
                'ClassId',
                'LocationId',
                'IsActive',
                [Sequelize.fn('concat', Sequelize.literal('Student.FirstName'), ' ', Sequelize.literal('Student.LastName')), 'StudentName'],
            ],
            include: [
                {
                    model: db.Student,
                    attributes: [],
                    require: true,
                    where: {
                        BoardId: { $in: req.body.BoardIds },
                        BranchId: Number(req.token.BranchId),
                        IsDeleted: false,
                        IsStudentLeft: false,
                    },
                    include: {
                        model: db.Board,
                        attributes: ['Id'],
                    },
                },
            ],
        });

         auditLog.addAuditLogs(
             AuditModules.FeesCollection,
             enums.AuditAction.Visited.key,
             req.token.UserId,
             req.token.BranchId,
             req.token.FirstName + ' ' + req.token.LastName,
             null,
             null,
             false
         );

        return res.json({
            status: HttpStatusCode.OK,
            data: studentData,
            total: studentData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

exports.GetStudentsByFilterV2 = async function (req, res) {
    try {
        let studentCond = [
            { AcademicYearId: req?.body?.AcademicYearId ? Number(req.body.AcademicYearId) : req.token.AcademicYearId },
            { IsDeleted: false },
            { IsActive: true },
        ];

        if (req.body.LocationIds && req.body.LocationIds.length > 0) {
            studentCond.push({ LocationId: { $in: req.body.LocationIds } });
        }
        if (req.body.ClassIds && req.body.ClassIds.length > 0) {
            studentCond.push({ ClassId: { $in: req.body.ClassIds } });
        }
        if (req.body.SectionIds && req.body.SectionIds.length > 0) {
            let studentSecData = await db.StudentAcademicYearSectionMapping.findAll({
                where: { SectionId: { $in: req.body.SectionIds } },
            });
            studentCond.push({ Id: { $in: studentSecData.map((e) => e.StudentAcademicYearMappingId) } });
        }

        let studentData = await db.StudentAcademicYearMapping.findAll({
            where: studentCond,
            attributes: [
                'Id',
                'AcademicYearId',
                'ClassId',
                'LocationId',
                'IsActive',
                [Sequelize.fn('concat', Sequelize.col('Student.UserProfile.FirstName'), ' ',Sequelize.col('Student.UserProfile.MiddleName'), ' ', Sequelize.col('Student.UserProfile.LastName')), 'StudentName'],
                [Sequelize.col('Student.Id'), 'StudentId'],
                [Sequelize.col('Student.Board.Name'), 'BoardName'],
                [Sequelize.col('Student.RollNo'), 'RollNo'],
                [Sequelize.col('Location.Name'), 'LocationName'],
                [Sequelize.col('Class.Name'), 'ClassName'],
                [Sequelize.col('StudentAcademicYearSectionMappings.Section.Name'), 'SectionName'],
                [Sequelize.col('AcademicYear.Title'), 'AcademicYearTitle'],
            ],
            include: [
                {
                    model: db.Student,
                    attributes: [],
                    require: true,
                    where: {
                        BoardId: { $in: req.body.BoardIds },
                        BranchId: Number(req.token.BranchId),
                        IsDeleted: false,
                        IsStudentLeft: false,
                    },
                    include: [
                        {
                            model: db.Board,
                            attributes: [],
                        },
                        {
                            model: db.UserProfile,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.StudentAcademicYearSectionMapping,
                    as: 'StudentAcademicYearSectionMappings',
                    attributes: [],
                    include: [
                        {
                            model: db.Section,
                            attributes: [],
                        },
                    ],
                },
                {
                    model: db.AcademicYear,
                    as: 'AcademicYear',
                    attributes: [],
                },
                {
                    model: db.Class,
                    attributes: [],
                },
                {
                    model: db.Location,
                    attributes: [],
                },
            ],
        });

        auditLog.addAuditLogs(
            AuditModules.FeesCollection,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        return res.json({
            status: HttpStatusCode.OK,
            data: studentData,
            total: studentData.length,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};


// SCRIPT TO UPDATE SECTIONS AND SUBJECTS
// let studentYearMappingData = await db.StudentAcademicYearMapping.findAll({
//     where: {
//         AcademicYearId: Number(req.token.AcademicYearId),
//         LocationId: {{locationId}},
//     },
//     include: [{
//         model: db.Student,
//         attributes: ['Id'],
//         where: {
//             IsDeleted: false,
//             IsStudentLeft: false,
//             RollNo: { $in: req.body.DataToImport.map(e => e.RollNo) }
//         }
//     }],
//     attributes: {
//         include: [
//             [Sequelize.col('Student.RollNo'), 'RollNo'],
//         ]
//     },
// })

// let finalSectionData = []
// let finalSubjectData = []
// req.body.DataToImport.forEach(data => {
//     let acaYaerMapping = studentYearMappingData.find(e => data.RollNo == e.dataValues.RollNo)
//     data.StudentAcademicYearMappingId = acaYaerMapping.dataValues.Id
//     data.SectionIds.forEach(id => {
//         finalSectionData.push({
//             StudentAcademicYearMappingId: data.StudentAcademicYearMappingId,
//             SectionId: id
//         })
//     })
//     data.SubjectIds.forEach(id => {
//         finalSubjectData.push({
//             StudentAcademicYearMappingId: data.StudentAcademicYearMappingId,
//             SubjectId: id
//         })
//     })
// })

// await db.StudentAcademicYearSectionMapping.destroy({
//     where: {
//         StudentAcademicYearMappingId: { $in: req.body.DataToImport.map(e => e.StudentAcademicYearMappingId) }
//     }
// })
// await db.StudentAcademicYearSubjectMapping.destroy({
//     where: {
//         StudentAcademicYearMappingId: { $in: req.body.DataToImport.map(e => e.StudentAcademicYearMappingId) }
//     }
// })
// await db.StudentAcademicYearSectionMapping.bulkCreate(finalSectionData)
// await db.StudentAcademicYearSubjectMapping.bulkCreate(finalSubjectData)

// Get All Students Using devExtreme

exports.GetAllStudentWithDevExtremeFilter = async function (req, res) {
    try {
        var whereConditionAcademicBranch = {};

        // grid filters
        let academicYearCond = {
            AcademicYearId: Number(req.token.AcademicYearId),
            IsDeleted: false,
            IsActive: true,
        };

        let customFilters = {};

        if (req.body.IsPromoted === true) {
            academicYearCond.PromotedAcademicYearId = null;
        }

        // student status condition
        if (req.body.customFilters.IsActive === false) {
            academicYearCond.IsActive = false;
        }

        if (req.body.customFilters.IsAlumina === true) {
            customFilters.IsAlumina = true;
        }

        if (req.body.customFilters.IsAlumina === false) {
            customFilters.IsAlumina = false;
        }

        // if (req?.query?.AcademicBranchId) {
        //     whereConditionAcademicBranch.AcademicBranchId = req?.query?.AcademicBranchId;
        // }

        // if faculty login
        if (req.token.UserRoleId == enums.UserRole.Faculty.value) {
            // get faculty classes
            let facultyClassIds = (await db.FacultyClassMapping.findAll({
                where: {
                    FacultyId: req.token.FacultyId,
                },
                attributes: ['ClassId'],
            })).map((ele) => ele.ClassId);
            academicYearCond.ClassId = {
                $in: facultyClassIds,
            };

            // get faculty locations
            let facultyLocationIds = (await db.FacultyLocationMapping.findAll({
                where: {
                    FacultyId: req.token.FacultyId,
                },
                attributes: ['LocationId'],
            })).map((ele) => ele.LocationId);
            academicYearCond.LocationId = {
                $in: facultyLocationIds,
            };
        }
        // if admin login
        else if (req.token.UserRoleId == enums.UserRole.Admin.value) {
            // get admin locations
            let adminLocationIds = (await db.AdminLocationMapping.findAll({
                where: {
                    AdminId: req.token.AdminId,
                },
                attributes: ['LocationId'],
            })).map((ele) => ele.LocationId);
            academicYearCond.LocationId = {
                $in: adminLocationIds,
            };
        }

        // if (req.body.customFilters.AcademicBranchId) {
        //     whereConditionAcademicBranch.AcademicBranchId = req.body.customFilters.AcademicBranchId;
        // }

        let classCond = {};
        // class custom filter
        if (req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) {
            academicYearCond.ClassId = {
                $in: [...req.body.customFilters.ClassIds],
            };
            classCond.ClassId = {
                $in: [...req.body.customFilters.ClassIds],
            };
        }

        let dbClassSubjectMapping = await db.ClassSubjectMapping.findAll({
            where: classCond,
            include: [
                {
                    model: db.Class,
                    where: {
                        IsDeleted: false,
                    },
                    attributes: [],
                },
            ],
            raw: true,
        });

        // location custom filter
        if (req.body.customFilters.LocationId) req.body.customFilters.LocationIds = [req.body.customFilters.LocationId];
        if (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0) {
            academicYearCond.LocationId = {
                $in: [...req.body.customFilters.LocationIds],
            };
        }

        // get student section mapping
        let dbStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: academicYearCond,
                },
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'SectionName']],
            },
        });
        let dbStuAcaYearSectionMappingIds = [];
        if (req.body.customFilters.SectionIds && req.body.customFilters.SectionIds.length > 0) {
            dbStuAcaYearSectionMapping = dbStuAcaYearSectionMapping.filter((e) => req.body.customFilters.SectionIds.includes(e.SectionId));
            dbStuAcaYearSectionMappingIds = dbStuAcaYearSectionMapping.map((e) => e.StudentAcademicYearMappingId);
            academicYearCond.Id = { $in: dbStuAcaYearSectionMappingIds };
        }

        // get student subject mapping
        let dbStuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    required: true,
                    where: academicYearCond,
                },
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
            },
        });
        let dbStuAcaYearSubjectMappingIds = [];
        if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
            dbStuAcaYearSubjectMapping = dbStuAcaYearSubjectMapping.filter((e) => req.body.customFilters.SubjectIds.includes(e.SubjectId));
            dbStuAcaYearSubjectMappingIds = dbStuAcaYearSubjectMapping.map((e) => e.StudentAcademicYearMappingId);
            academicYearCond.Id = { $in: dbStuAcaYearSubjectMappingIds };
        }

        if (
            req.body.customFilters.SectionIds &&
            req.body.customFilters.SectionIds.length > 0 &&
            req.body.customFilters.SubjectIds &&
            req.body.customFilters.SubjectIds.length > 0
        ) {
            academicYearCond.Id = {
                $in: await common.getSameValuesFromArrays([dbStuAcaYearSectionMappingIds, dbStuAcaYearSubjectMappingIds]),
            };
        }
        // get year mapping data
        let yearStudentData = await db.StudentAcademicYearMapping.findAll({
            where: academicYearCond,
            attributes: {
                include: [
                    [Sequelize.literal('Class.Name'), 'ClassName'],
                    [Sequelize.literal('Location.Name'), 'LocationName'],
                ],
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
            ],
        });

        let yearStudentIds = yearStudentData.map((x) => x.StudentId);

        // get all section related to students
        let dbAllStuAcaYearSectionMapping = await db.StudentAcademicYearSectionMapping.findAll({
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: { StudentId: { $in: yearStudentIds } },
                },
                {
                    model: db.Section,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Section.Name'), 'SectionName']],
            },
        });
        // get all subjects related to students
        let dbAllStuAcaYearSubjectMapping = await db.StudentAcademicYearSubjectMapping.findAll({
            include: [
                {
                    model: db.StudentAcademicYearMapping,
                    where: { StudentId: { $in: yearStudentIds } },
                },
                {
                    model: db.Subject,
                    attributes: [],
                },
            ],
            attributes: {
                include: [[Sequelize.literal('Subject.Name'), 'SubjectName']],
            },
        });

        // custom filters
        // let userProfileFilter;
        // let userFilter;
        // // let locationFilter;
        // let boardFilter;

        // if (req.body.state.filter) {
        //     let removeValFromIndex = [];
        //     for (i = 0; i < req.body.state.filter.filters.length; i++) {
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Email') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Email');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'ContactNumber') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'ContactNumber');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'BirthDate') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'BirthDate');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Age') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Age');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'AddressLine1') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'AddressLine1');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'NamePrefix') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'NamePrefix');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'MiddleName') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'MiddleName');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'JoiningDate') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'JoiningDate');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Gender') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Gender');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'AdharcardNumber') {
        //             userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'AdharcardNumber');
        //             removeValFromIndex.push(i);
        //         }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Username') {
        //             userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Username');
        //             removeValFromIndex.push(i);
        //         }
        //         // if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'LocationName') {
        //         //     locationFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], "Name")
        //         //     removeValFromIndex.push(i)
        //         // }
        //         if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'BoardName') {
        //             boardFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Name');
        //             removeValFromIndex.push(i);
        //         }
        //     }
        //     for (var i = removeValFromIndex.length - 1; i >= 0; i--) req.body.state.filter.filters.splice(removeValFromIndex[i], 1);
        // }

        // let { filters, sort, page, pageSize } = await common.getKendoObject(req);

        const modelIncludes = [
            {
                model: db.User,
                as: 'UserIdData',
                attributes: [
                    'Id',
                    'PermissionSetId',
                    'Username'
                ],
            },
            {
                model: db.UserProfile,
                as: 'UserProfileIdData',
                attributes: [
                    'Id',
                    'Email',
                    'FirstName',
                    'LastName',
                    'ContactNumber',
                    'UserProfileImage',
                    'MiddleName',
                    'AddressLine1',
                    'NamePrefix',
                    'BirthDate',
                    'Age',
                    'JoiningDate',
                    'AdharcardNumber',
                ],
            },
            {
                model: db.Board,
                attributes: [
                    'Id',
                    "Name"
                ],
            },
            {
                model: db.AcademicBranch,
                as: 'AcademicBranch',
                attributes: [],
            },
            {
                model: db.Parent,
                as: 'Parent',
                attributes: [
                    'Id',
                    'FirstName',
                    'LastName',
                    'Mobile',
                    'Gender',
                    'Email',
                    'AlternateContactNumber'
                ],
            },
            {
                model: db.Relation,
                as: 'Relation',
                attributes: [
                    'Id',
                    "Name"
                ],
            },
            {
                model: db.House,
                as: 'House',
                attributes: [
                    'Id',
                    'Name'
                ],
            },
            {
                model: db.School,
                as: 'School',
                attributes: [
                    'Id',
                    'Name'
                ],
            },
            // {
            //     model: db.StudentAcademicYearMapping,
            //     as: 'StudentAcademicYearMappings',
            //     include: [
            //         {
            //             model: db.Class,
            //             attributes: ['Id', 'Name'],
            //         },
            //         {
            //             model: db.Location,
            //             attributes: ['Id', 'Name'],
            //         },
            //     ],
            // },

        ];

        const columnOptions = {};

        // Custom attributes from associations
        const attributes = [
            'Id',
            'FirstName',
            'LastName',
            'RollNo',
            'CreatedOn',
            'ParentMobile',
            'ParentEmail',
            'FatherName',
            'FatherContactNumberOffice',
            'DateOfAdmission',
            'EnrolmentNo',
            'SchoolSrNo',
            [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
            [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
            [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
            [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
            [Sequelize.literal('UserProfileIdData.NamePrefix'), 'NamePrefix'],
            [Sequelize.literal('UserProfileIdData.MiddleName'), 'MiddleName'],
            [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
            [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
            [Sequelize.literal('UserProfileIdData.Age'), 'Age'],
            [Sequelize.literal('UserProfileIdData.Id'), 'UserProfileId'],
            [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
            [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
            [Sequelize.literal('UserIdData.Username'), 'Username'],
            [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
            [Sequelize.literal('UserIdData.Id'), 'UserId'],
            [Sequelize.col('Board.Name'), 'BoardName'],
            [Sequelize.col('AcademicBranch.Name'), 'AcademicBranchName'],
            [Sequelize.literal('Parent.FirstName'), 'ParentFirstName'],
            [Sequelize.literal('Parent.LastName'), 'ParentLastName'],
            [Sequelize.literal('Parent.Mobile'), 'ParentMobile'],
            [Sequelize.literal('Parent.Gender'), 'ParentGender'],
            [Sequelize.literal('Parent.Email'), 'ParentEmail'],
            [Sequelize.literal('Parent.AlternateContactNumber'), 'AlternateContactNumber'],
            [Sequelize.literal('House.Name'), 'HouseName'],
            [Sequelize.literal('School.Name'), 'SchoolName'],

        ];

        // Generate devExtremeFilters response
        const responseObj = await devExtremeFilters.devExtremeFilters(
            req.body,
            db.Student.name,
            modelIncludes,
            columnOptions,
            attributes,
            { CreatedBy: false, UpdatedBy: false },
            null
        );


        // set board custom filter

        if (req.body.customFilters.BoardIds && req.body.customFilters.BoardIds.length > 0) {
            customFilters.BoardId = { $in: req.body.customFilters.BoardIds };
        }
        if (req.body.customFilters.Name && req.body.customFilters.Name.length > 0) {
            customFilters = {
                $or: [
                    { FirstName: { $like: '%' + req.body.customFilters.Name + '%' } },
                    { LastName: { $like: '%' + req.body.customFilters.Name + '%' } },
                ],
            };
        }
        if (req.body.customFilters.RollNo && req.body.customFilters.RollNo.length > 0) {
            customFilters.RollNo = req.body.customFilters.RollNo;
        }

        // student status condition
        let statusCond = {
            IsInActive: false
        }
        if (req.body.customFilters.IsInActive === true) {
            statusCond.IsInActive = true;
        }

        // get students
        let dbStudent = await db.Student.findAll({
            where: {
                $and: [
                    { IsDeleted: false, IsStudentLeft: false },
                    { BranchId: Number(req.token.BranchId) },
                    {
                        Id: {
                            $in: yearStudentIds,
                        },
                    },
                    customFilters,
                    statusCond,
                    // filters,
                ],
                ...responseObj.dxCondition,
                ...whereConditionAcademicBranch,
            },
            include: responseObj.include,
            attributes: responseObj.attributes,
            order: responseObj.order,
            group: responseObj.group,
            offset: responseObj.offset,
            limit: responseObj.limit,
            subQuery: false,
            // raw: true
        });

        let studentCount = await db.Student.count({
            where: {
                $and: [
                    { IsDeleted: false, IsStudentLeft: false },
                    { BranchId: Number(req.token.BranchId) },
                    {
                        Id: {
                            $in: yearStudentIds,
                        },
                    },
                    customFilters,
                    statusCond,
                    // filters,
                ],
                ...responseObj.dxCondition,
                ...whereConditionAcademicBranch,
            },

            include: responseObj.includeWithoutAttributes,
        });

        dbStudent = JSON.parse(JSON.stringify(dbStudent));
        dbStudent.forEach((data) => {
            let stuAcaYearMapping = yearStudentData.filter(({ StudentId }) => StudentId === data.Id).pop();
            let sectionData = dbAllStuAcaYearSectionMapping.filter((e) => e.StudentAcademicYearMappingId == stuAcaYearMapping.Id);
            let subjectData = dbAllStuAcaYearSubjectMapping.filter((e) => e.StudentAcademicYearMappingId == stuAcaYearMapping.Id);

            let CompulsorySubjectIds = [];
            let OptionalSubjectIds = [];
            let AdditionalSubjectIds = [];
            let PracticalSubjectIds = [];
            // dbClassSubjectMapping
            //     .filter((cs) => cs.ClassId == stuAcaYearMapping.dataValues.ClassId)
            //     .forEach((row) => {
            //         if (row?.SubjectType == enums.SubjectType.Compulsory.value) {
            //             CompulsorySubjectIds.push(row.SubjectId);
            //         } else if (row?.SubjectType == enums.SubjectType.Optional.value) {
            //             OptionalSubjectIds.push(row.SubjectId);
            //         } else if (row?.SubjectType == enums.SubjectType.Additional.value) {
            //             AdditionalSubjectIds.push(row.SubjectId);
            //         } else if (row?.SubjectType == enums.SubjectType.Practical.value) {
            //             PracticalSubjectIds.push(row.SubjectId);
            //         }
            //     });


            dbAllStuAcaYearSubjectMapping
                .filter((cs) => cs.StudentAcademicYearMappingId == stuAcaYearMapping.dataValues.Id)
                .forEach((row) => {
                    if (row?.SubjectType == enums.SubjectType.Compulsory.value) {
                        CompulsorySubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Optional.value) {
                        OptionalSubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Additional.value) {
                        AdditionalSubjectIds.push(row.SubjectId);
                    } else if (row?.SubjectType == enums.SubjectType.Practical.value) {
                        PracticalSubjectIds.push(row.SubjectId);
                    }
                });

            data.StudentAcademicYearMappingId = stuAcaYearMapping.dataValues.Id;
            data.IsDeleted = stuAcaYearMapping.IsDeleted;
            data.IsActive = stuAcaYearMapping.IsActive;
            data.TotalDays = stuAcaYearMapping.dataValues.TotalDays;
            data.PresentDays = stuAcaYearMapping.dataValues.PresentDays;
            data.ClassId = stuAcaYearMapping.dataValues.ClassId;
            data.ClassName = stuAcaYearMapping.dataValues.ClassName;
            // data.StudentAcademicYearMapping = stuAcaYearMapping.dataValues;
            // data.StudentAcademicYearMapping = yearStudentData.filter(({ StudentId }) => StudentId === data.Id).pop();
            data.LocationId = stuAcaYearMapping.dataValues.LocationId;
            data.LocationName = stuAcaYearMapping.dataValues.LocationName;
            data.SectionIds = [...new Set(sectionData.filter((e) => e.SectionId).map((e) => e.SectionId))];
            data.OldSectionIds = [...new Set(sectionData.filter((e) => e.SectionId).map((e) => e.SectionId))];
            data.SectionNames = [...new Set(sectionData.filter((e) => e.dataValues.SectionName).map((e) => e.dataValues.SectionName))].join(
                ', '
            );
            data.SubjectIds = [...new Set(subjectData.filter((e) => e.SubjectId).map((e) => e.SubjectId))];
            data.OldSubjectIds = [...new Set(subjectData.filter((e) => e.SubjectId).map((e) => e.SubjectId))];
            data.SubjectNames = [...new Set(subjectData.filter((e) => e.dataValues.SubjectName).map((e) => e.dataValues.SubjectName))].join(
                ', '
            );
            data.CompulsorySubjectIds = subjectData.filter((i) => CompulsorySubjectIds.includes(i.SubjectId)).map((i) => i.SubjectId);
            data.OptionalSubjectIds = subjectData.filter((i) => OptionalSubjectIds.includes(i.SubjectId)).map((i) => i.SubjectId);
            data.AdditionalSubjectIds = subjectData.filter((i) => AdditionalSubjectIds.includes(i.SubjectId)).map((i) => i.SubjectId);
            data.PracticalSubjectIds = subjectData.filter((i) => PracticalSubjectIds.includes(i.SubjectId)).map((i) => i.SubjectId);
            data.CompulsorySubjectNames = [
                ...new Set(subjectData.filter((i) => CompulsorySubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            ].join(', ');
            data.OptionalSubjectNames = [
                ...new Set(subjectData.filter((i) => OptionalSubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            ].join(', ');
            data.AdditionalSubjectNames = [
                ...new Set(subjectData.filter((i) => AdditionalSubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            ].join(', ');

            data.PracticalSubjectNames = [
                ...new Set(subjectData.filter((i) => PracticalSubjectIds.includes(i.SubjectId)).map((i) => i.dataValues.SubjectName)),
            ].join(', ');
        });


        if (req.body.group) {
            dbStudent = await devExtremeFilters.formattingGroupedData(req.body.group, dbStudent);
        }

        // hide confidential user data
        // dbStudent.rows = await common.hideConfidentialData(req.userAccess, dbStudent.rows)

        // audit log
        auditLog.addAuditLogs(
            AuditModules.Student,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );

        // save grid filters
        common.saveGridFilters(con.GRID_STUDENT, req.body, req.token.UserId);

        return res.json({
            data: dbStudent,
            total: studentCount,
        });

    } catch (error) {
        common.throwException(error, res);
    }
};