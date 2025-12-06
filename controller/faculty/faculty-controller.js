const HttpStatusCode = require('http-status-codes');
const Sequelize = require('sequelize');

const db = require('../../models');
const enums = require('../../enum');
const con = require('../../constant');
const validator = require('../../utilities/validate-data');
const common = require('../../utilities/common-function.js');
const auditLog = require('../audit-logs/audit-log-controller.js');
const userController = require('../user/user-controller.js');
const excelJS = require('exceljs');
const { parsePhoneNumberFromString } = require('libphonenumber-js');
const AuditModules = require('../../constants/AuditModules.js');
const { Op } = require('sequelize');
const devExtremeFilters = require('../../utilities/dev-extreme-filters.js');

const facultyModel = {
    FirstName: 'required',
    LastName: 'required',
    PermissionSetId: 'required',
};

// create, update and delete - Faculty
exports.ManageFaculty = async function (req, res) {
    try {
        // validate request data
        let { isValidate, validationError } = await validator(req.body, facultyModel);
        if (!isValidate)
            return res.json({
                status: HttpStatusCode.UNPROCESSABLE_ENTITY,
                data: validationError,
            });

        const mobileEmailStudentUniqueFields = {
            model: db.UserProfile.name,
            exclude: req?.body?.UserProfileId ? [req?.body?.UserProfileId] : [],
            condition: {
                UserRoleId: { [Op.in]: [enums.UserRole.Faculty.value] },
                BranchId: req.token.BranchId
            },
            fields: [
                {
                    field: 'ContactNumber',
                    value: req.body.ContactNumber.toLowerCase(),
                    name: 'ContactNumber',
                },
                {
                    field: 'Email',
                    value: req.body.Email.toLowerCase(),
                    name: 'Email',
                },
            ],
        };
        const mobileEmailResponse = await common.checkUniqueFields(mobileEmailStudentUniqueFields);

        if (mobileEmailResponse && mobileEmailResponse.status != HttpStatusCode.OK) {
            return res.json({
                status: HttpStatusCode.BAD_REQUEST,
                data: mobileEmailResponse?.message || 'Some fields already exists.',
                fields: mobileEmailResponse?.fields,
            });
        }

        // validate class of class-teacher
        if (req.body.IsClassTeacher) {
            let cond = { ClassTeacherOfClassId: req.body.ClassTeacherOfClassId, ClassTeacherOfSectionId: req.body.ClassTeacherOfSectionId };
            if (req.body.Id) {
                cond.Id = { $ne: req.body.Id };
            }
            let dbFaculty = await common.getAssociatedData(con.TABLE_Faculty, cond, Number(req.token.BranchId));
            if (dbFaculty.length > 0)
                return res.json({
                    status: HttpStatusCode.CONFLICT,
                    data: con.ERR_CLASS_SECTION_ALREADY_HAS_CLASS_TEACHER.replace(
                        'FACULTY_NAME',
                        dbFaculty[0].FirstName + ' ' + (dbFaculty[0].LastName ?? '')
                    ),
                });
        }

        // create object from request data
        req.body.UserRoleId = enums.UserRole.Faculty.value;
        req.body.BranchId = Number(req.token.BranchId);
        if (req?.body?.Password) {
            req.body.IsAgreeToTerms = true;
            req.body.Status = enums.UserStatus.Activated.value;
        }
        let objToManage = new Object({
            FirstName: req.body.FirstName,
            LastName: req.body.LastName,
            QualificationId: req.body.QualificationId,
            ExperienceInYear: req.body.ExperienceInYear,
            ExperienceInMonth: req.body.ExperienceInMonth,
            TimingSetId: req.body.TimingSetId,
            IsClassTeacher: req.body.IsClassTeacher,
            ClassTeacherOfClassId: req.body.ClassTeacherOfClassId,
            ClassTeacherOfSectionId: req.body.ClassTeacherOfSectionId,
            BranchId: req.body.BranchId,
            // IsActive: req.body.IsActive,
            RetirementDate: req.body.RetirementDate,
            JobTitle: req.body.JobTitle,
            Address: req.body.Address,
            IdCardNumber: req.body.IdCardNumber,
        });

        // it will update existing record
        let resMes, auditAction, userName;
        if (req.body.Id) {
            //update user tables
            let userUpdated = await userController.updateUser(req.body, req.token);
            if (userUpdated.status != HttpStatusCode.OK) {
                return res.json({
                    status: userUpdated.status,
                    data: userUpdated.data,
                });
            }

            objToManage.UpdatedBy = req.token.UserId;
            objToManage.UpdatedOn = await common.getDate();
            objToManage.IsDeleted = req.body.IsDeleted == true ? true : false;
            // validate data before delete
            if (objToManage.IsDeleted) {
                await userController.deleteUser(req.body, req.token);
            }

            await db.Faculty.update(objToManage, {
                where: {
                    Id: req.body.Id,
                },
            });

            await updateMappingEntries(req.body, res);

            auditAction = objToManage.IsDeleted ? enums.AuditAction.Deleted.key : enums.AuditAction.Updated.key;
            resMes = objToManage.IsDeleted ? con.FACULTY_DELETED : con.FACULTY_UPDATED;
        }

        // it will create new record
        else {
            //create user tables
            let userCreated = await userController.createUser(req.body, req.token);
            if (userCreated.status == HttpStatusCode.OK) {
                objToManage.UserProfileId = userCreated.data.UserProfileId;
                objToManage.UserId = userCreated.data.UserId;
            } else {
                return res.json({
                    status: userCreated.status,
                    data: userCreated.data,
                });
            }

            objToManage.CreatedBy = req.token.UserId;
            objToManage.CreatedOn = await common.getDate();

            let dbFaculty = await db.Faculty.create(objToManage);
            req.body.FacultyId = dbFaculty.Id;
            await updateMappingEntries(req.body, res);

            // update setup assistant data
            if (req.body.IsUpdateSetupAssistant) await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Faculties');
            const dbUser = await db.User.findOne({
                where: {
                    Id: dbFaculty?.UserId,
                    IsDeleted: false,
                },
            });
            userName = dbUser?.Username;
            auditAction = enums.AuditAction.Created.key;
            resMes = con.FACULTY_CREATED;
        }

        auditLog.addAuditLogs(
            AuditModules.Faculty,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            objToManage.FirstName + ' ' + objToManage.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
            userName: userName,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

async function updateMappingEntries(reqBody, res) {
    try {
        // if faculty deleted
        if (reqBody.IsDeleted) {
            await db.FacultyClassMapping.destroy({
                where: {
                    FacultyId: reqBody.Id,
                },
            });
            await db.FacultySubjectMapping.destroy({
                where: {
                    FacultyId: reqBody.Id,
                },
            });
            await db.FacultyLocationMapping.destroy({
                where: {
                    FacultyId: reqBody.Id,
                },
            });
            return true;
        }

        // destroy class mapping which deleted
        if (reqBody.Id) {
            reqBody.ClassIdsRemoved = reqBody.ClassData.filter((e) => !reqBody.ClassIds.includes(e.ClassId)).map((e) => e.ClassId);
            await db.FacultyClassMapping.destroy({
                where: {
                    FacultyId: reqBody.Id,
                    ClassId: { $in: reqBody.ClassIdsRemoved },
                },
            });
            reqBody.ClassIds = reqBody.ClassIds.filter((e) => !reqBody.ClassData.map((f) => f.ClassId).includes(e));
        }
        // create class mapping entries
        let classDataToInsert = reqBody.ClassIds.map(
            (m) =>
                new Object({
                    FacultyId: reqBody.Id ?? reqBody.FacultyId,
                    ClassId: m,
                })
        );
        await db.FacultyClassMapping.bulkCreate(classDataToInsert);

        // destroy subject mapping which deleted
        if (reqBody.Id) {
            reqBody.SubjectIdsRemoved = reqBody.SubjectData.filter((e) => !reqBody.SubjectIds.includes(e.SubjectId)).map(
                (e) => e.SubjectId
            );
            await db.FacultySubjectMapping.destroy({
                where: {
                    FacultyId: reqBody.Id,
                    SubjectId: { $in: reqBody.SubjectIdsRemoved },
                },
            });
            reqBody.SubjectIds = reqBody.SubjectIds.filter((e) => !reqBody.SubjectData.map((f) => f.SubjectId).includes(e));
        }
        // create subject mapping entries
        let subjectDataToInsert = reqBody.SubjectIds.map(
            (m) =>
                new Object({
                    FacultyId: reqBody.Id ?? reqBody.FacultyId,
                    SubjectId: m,
                })
        );
        await db.FacultySubjectMapping.bulkCreate(subjectDataToInsert);

        // destroy location mapping which deleted
        if (reqBody.Id) {
            reqBody.LocationIdsRemoved = reqBody.LocationData.filter((e) => !reqBody.LocationIds.includes(e.LocationId)).map(
                (e) => e.LocationId
            );
            await db.FacultyLocationMapping.destroy({
                where: {
                    FacultyId: reqBody.Id,
                    LocationId: { $in: reqBody.LocationIdsRemoved },
                },
            });
            reqBody.LocationIds = reqBody.LocationIds.filter((e) => !reqBody.LocationData.map((f) => f.LocationId).includes(e));
        }
        // create location mapping entries
        let locationDataToInsert = reqBody.LocationIds.map(
            (m) =>
                new Object({
                    FacultyId: reqBody.Id ?? reqBody.FacultyId,
                    LocationId: m,
                })
        );
        await db.FacultyLocationMapping.bulkCreate(locationDataToInsert);

        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// delete - Faculty
exports.DeleteFaculty = async function (req, res) {
    const transaction = await db.sequelize.transaction();
    try {
        const dbFaculty = await db.Faculty.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
        });

        if (!dbFaculty) {
            await common.rollbackTransaction(transaction);
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.FACULTY_NOT_FOUND,
            });
        }

        let currentDate = await common.getDate();
        let objToManage = {
            IsDeleted: true,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };

        dbFaculty.set(objToManage);
        await dbFaculty.save({
            transaction,
        });
        await userController.deleteUser(
            {
                UserId: dbFaculty.UserId,
                UserProfileId: dbFaculty.UserProfileId,
            },
            req.token,
            transaction
        );

        let auditAction = enums.AuditAction.Deleted.key;
        let resMes = con.FACULTY_DELETED;

        auditLog.addAuditLogs(
            AuditModules.Faculty,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbFaculty.FirstName + ' ' + dbFaculty.LastName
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

// update status
exports.UpdateStatusFaculty = async function (req, res) {
    try {
        const dbFaculty = await db.Faculty.findOne({
            where: {
                Id: req.params.id,
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            include: {
                model: db.User,
            }
        });

        if (!dbFaculty) {
            return res.status(HttpStatusCode.NOT_FOUND).json({
                status: HttpStatusCode.NOT_FOUND,
                data: con.FACULTY_NOT_FOUND,
            });
        }

        let currentDate = await common.getDate();
        let objToManage = {
            // IsActive: !dbFaculty.IsActive,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        };

        dbFaculty.set(objToManage);
        await dbFaculty.save();

        dbFaculty.User.set( {
            IsActive: req.body.IsActive,
            UpdatedBy: req.token.UserId,
            UpdatedOn: currentDate,
        });
        await dbFaculty.User.save();


        let auditAction = enums.AuditAction.Updated.key;
        let resMes = con.FACULTY_UPDATED;

        auditLog.addAuditLogs(
            AuditModules.Faculty,
            auditAction,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            objToManage,
            dbFaculty.FirstName + ' ' + dbFaculty.LastName
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: resMes,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Faculty for listing
exports.GetAllFaculty = async function (req, res) {
    try {
        let classFilter = {},
            subjectFilter = {},
            locationFilter = {},
            nameFilter = {};

        // custom filters
        if (req.body.customFilters) {
            if (req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) {
                classFilter = { ClassId: { $in: req.body.customFilters.ClassIds } };
            }
            if (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0) {
                locationFilter = { LocationId: { $in: req.body.customFilters.LocationIds } };
            }
            if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
                subjectFilter = { SubjectId: { $in: req.body.customFilters.SubjectIds } };
            }
            if (req.body.customFilters.Name && req.body.customFilters.Name.length > 0) {
                const name = req.body.customFilters.Name.trim();
                const [first, last] = name.split(' ');

                nameFilter = {
                    $or: [
                        { FirstName: { $like: `%${name}%` } },
                        { LastName: { $like: `%${name}%` } },
                        {
                            $and: [{ FirstName: { $like: `%${first}%` } }, { LastName: { $like: `%${last ?? ''}%` } }],
                        },
                    ],
                };
            }
        }

        // get class data
        let facultyClasses = await db.FacultyClassMapping.findAll({
            where: classFilter,
            attributes: {
                include: [[Sequelize.literal('ClassIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: [],
                },
                {
                    model: db.Faculty,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });
        // get location data
        let facultyLocations = await db.FacultyLocationMapping.findAll({
            where: locationFilter,
            attributes: {
                include: [[Sequelize.literal('LocationIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Location,
                    as: 'LocationIdData',
                    attributes: [],
                },
                {
                    model: db.Faculty,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });
        // get subject data
        let facultySubjects = await db.FacultySubjectMapping.findAll({
            where: subjectFilter,
            attributes: {
                include: [[Sequelize.literal('SubjectIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
                {
                    model: db.Faculty,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });

        let facultyIds = await common.getSameValuesFromArrays([
            facultyClasses.map((e) => e.FacultyId),
            facultySubjects.map((e) => e.FacultyId),
            facultyLocations.map((e) => e.FacultyId),
        ]);

        // kendo filters
        let userProfileFilter, userFilter;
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
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'JoiningDate') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'JoiningDate');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'BaseSalary') {
                    userProfileFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'BaseSalary');
                    removeValFromIndex.push(i);
                }
                if (req.body.state.filter.filters.length > 0 && req.body.state.filter.filters[i].filters[0].field == 'Username') {
                    userFilter = await common.getKendoCustomFilter(req.body.state.filter.filters[i], 'Username');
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
            } else if (req.body.state.sort[0].field == 'BaseSalary') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'BaseSalary', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'JoiningDate') {
                sort = [{ model: db.UserProfile, as: 'UserProfileIdData' }, 'JoiningDate', req.body.state.sort[0].dir];
            } else if (req.body.state.sort[0].field == 'Username') {
                sort = [{ model: db.User, as: 'UserIdData' }, 'Username', req.body.state.sort[0].dir];
            }
        }

        // get faculty
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        };
        if (
            req.body.customFilters &&
            ((req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) ||
                (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0) ||
                (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0))
        ) {
            matchCond.Id = { $in: facultyIds };
        }

        let statusCond = {
            IsActive: true,
        };
        if (req.body?.customFilters?.IsActive == false) statusCond.IsActive = false;

        let responseData = await db.Faculty.findAndCountAll({
            where: {
                // $and: [matchCond, filters, statusCond],
                $and: [matchCond, filters],
                ...nameFilter,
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
                    [Sequelize.literal('UserProfileIdData.BaseSalary'), 'BaseSalary'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.literal('UserIdData.IsActive'), 'IsActive'],
                    [Sequelize.literal('QualificationIdData.Name'), 'QualificationName'],
                    [Sequelize.literal('TimingSet.Name'), 'TimingSetName'],
                ],
                exclude: ['IsActive'],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    // required: userFilter ? true : false,
                    where: {
                        ...(userFilter || {}),
                        ...statusCond,
                    },
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                    required: userProfileFilter ? true : false,
                    where: userProfileFilter,
                },
                {
                    model: db.Qualification,
                    as: 'QualificationIdData',
                    attributes: [],
                },
                {
                    model: db.TimingSet,
                    attributes: [],
                },
            ],
            order: [sort],
            offset: page,
            limit: pageSize,
        });

        // set class and subject data in faculties
        responseData.rows.forEach((data) => {
            data.dataValues.IsFiltered = true;
            data.dataValues.ClassData = facultyClasses.filter((e) => e.FacultyId == data.Id);
            data.dataValues.ClassIds = data.dataValues.ClassData.map((e) => e.ClassId);
            data.dataValues.LocationData = facultyLocations.filter((e) => e.FacultyId == data.Id);
            data.dataValues.LocationNames = facultyLocations
                .filter((e) => e.FacultyId == data.Id)
                .map((e) => e.dataValues.Name)
                .join(', ');
            data.dataValues.LocationIds = data.dataValues.LocationData.map((e) => e.LocationId);
            data.dataValues.SubjectNames = facultySubjects
                .filter((e) => e.FacultyId == data.Id)
                .map((e) => e.dataValues.Name)
                .join(', ');
            data.dataValues.SubjectData = facultySubjects.filter((e) => e.FacultyId == data.Id);
            data.dataValues.SubjectIds = data.dataValues.SubjectData.map((e) => e.SubjectId);
        });

        // hide confidential user data
        // responseData.rows = await common.hideConfidentialData(req.userAccess, responseData.rows)

        // save grid filters
        common.saveGridFilters(con.GRID_FACULTY, req.body, req.token.UserId);

        auditLog.addAuditLogs(
            AuditModules.Faculty,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            null,
            null,
            false
        );
        return res.json({
            data: responseData.rows,
            total: responseData.count,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get all Faculty names for dropdown
exports.GetAllFacultyName = async function (req, res) {
    try {
        // let tokenData = await common.getTokenData(req);

        let matchCond = [{ IsDeleted: false }, { BranchId: Number(req.token.BranchId) }];

        // filters
        if (req.body.ClassId) req.body.ClassIds = [req.body.ClassId];
        if (req.body.ClassIds && req.body.ClassIds.length > 0) {
            let facultyClasses = await db.FacultyClassMapping.findAll({
                where: { ClassId: { $in: req.body.ClassIds } },
            });
            matchCond.push({ Id: { $in: facultyClasses.map((e) => e.FacultyId) } });
        }

        if (req.body.LocationId) req.body.LocationIds = [req.body.LocationId];
        if (req.body.LocationIds && req.body.LocationIds.length > 0) {
            let facultyLocations = await db.FacultyLocationMapping.findAll({
                where: { LocationId: { $in: req.body.LocationIds } },
            });
            matchCond.push({ Id: { $in: facultyLocations.map((e) => e.FacultyId) } });
        }

        if (req.body.SubjectId) req.body.SubjectIds = [req.body.SubjectId];
        if (req.body.SubjectIds && req.body.SubjectIds.length > 0) {
            let facultySubjects = await db.FacultySubjectMapping.findAll({
                where: { SubjectId: { $in: req.body.SubjectIds } },
            });
            matchCond.push({ Id: { $in: facultySubjects.map((e) => e.FacultyId) } });
        }

        let statusCond = {
            IsActive: true,
        };
        if (req.body?.IsActive == false) statusCond.IsActive = false;

        // matchCond.push(statusCond);

        let responseData = await db.Faculty.findAll({
            where: matchCond,
            attributes: ['Id', 'FirstName', 'LastName', 'UserId', 'UserProfileId'],
            include: {
                model: db.User,
                where: statusCond,
                attributes: []
            }
        });

        return res.json({
            data: responseData,
            status: HttpStatusCode.OK,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// get Faculty by Id for edit
exports.GetFacultyById = async function (req, res) {
    try {
        let responseData = await db.Faculty.findOne({
            where: {
                Id: Number(req.params.id),
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.UserRoleId'), 'UserRoleId'],
                    [Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.AddressLine2'), 'AddressLine2'],
                    [Sequelize.literal('UserProfileIdData.NamePrefix'), 'NamePrefix'],
                    [Sequelize.literal('UserProfileIdData.MiddleName'), 'MiddleName'],
                    [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
                    [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
                    [Sequelize.literal('UserProfileIdData.Age'), 'Age'],
                    [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
                    [Sequelize.literal('UserProfileIdData.BaseSalary'), 'BaseSalary'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.literal('QualificationIdData.Name'), 'QualificationName'],
                    [Sequelize.literal('UserProfileIdData.BloodGroup'), 'BloodGroup'],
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
                    model: db.Qualification,
                    as: 'QualificationIdData',
                    attributes: [],
                },
            ],
            raw: true,
            nest: true,
        });

        // get class data
        responseData.ClassData = await db.FacultyClassMapping.findAll({
            where: {
                FacultyId: Number(req.params.id),
            },
            attributes: {
                include: [[Sequelize.literal('ClassIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: [],
                },
            ],
        });
        // get location data
        responseData.LocationData = await db.FacultyLocationMapping.findAll({
            where: {
                FacultyId: Number(req.params.id),
            },
            attributes: {
                include: [[Sequelize.literal('LocationIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Location,
                    as: 'LocationIdData',
                    attributes: [],
                },
            ],
        });
        responseData.LocationIds = responseData.LocationData.map((e) => e.LocationId);
        // get subject data
        responseData.SubjectData = await db.FacultySubjectMapping.findAll({
            where: {
                FacultyId: Number(req.params.id),
            },
            attributes: {
                include: [[Sequelize.literal('SubjectIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
            ],
        });
        responseData.SubjectIds = responseData.SubjectData.map((e) => e.SubjectId);

        let dbInstitute = await db.Institute.findOne({
            where: {
                Id: Number(req.token.InstituteId),
            },
            attributes: ['Id', 'Name'],
            raw: true,
        });

        responseData.InstituteName = dbInstitute.Name;

        responseData = JSON.parse(JSON.stringify(responseData));
        // hide confidential user data
        // responseData = await common.hideConfidentialData(req.userAccess, responseData)

        auditLog.addAuditLogs(
            AuditModules.Faculty,
            enums.AuditAction.Viewed.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            responseData,
            responseData.FirstName + ' ' + responseData.LastName,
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

// faculty bulk create
exports.BulkImportFaculty = async function (req, res) {
    try {
        // validate data to import
        let errResponseData = await validateData(req, res);
        if (errResponseData.length > 0)
            return res.json({
                status: HttpStatusCode.MULTI_STATUS,
                data: errResponseData,
            });

        // create bulk user entries and send credential email
        let dbUsersCreated = await userController.bulkCreateUser(req.body.DataToImport, req.token, Number(req.token.BranchId));
        if (dbUsersCreated.status != HttpStatusCode.OK) {
            return res.json({
                status: dbUsersCreated.status,
                data: dbUsersCreated.data,
            });
        }

        // create bulk Faculty entries
        let facultyCreated = await db.Faculty.bulkCreate(dbUsersCreated.data, {
            returning: true,
        });

        // update mapping entries
        await createMappingEntries(req, facultyCreated, res);

        // update setup assistant data
        if (req.body.IsUpdateSetupAssistant) await common.updateSetupAssistantData(Number(req.token.BranchId), 'Create Faculties');

        auditLog.addAuditLogs(
            AuditModules.Faculty,
            enums.AuditAction.BulkCreated.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            dbUsersCreated.data
        );
        res.json({
            status: HttpStatusCode.OK,
            data: con.FACULTY_BULK_IMPORTED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};
async function validateData(req, res) {
    try {
        let classes = [],
            subjects = [],
            locations = [];
        req.body.DataToImport.forEach((element) => {
            classes = [...classes, ...element.Class];
            subjects = [...subjects, ...element.Subject];
            locations = [...locations, ...element.Location];
        });

        // Fetch existing data from the database
        let dbExistingUsers = await db.UserProfile.findAll({
            where: {
                [Op.or]: [
                    { ContactNumber: { $in: req.body.DataToImport.map((e) => e.ContactNumber) } },
                    { Email: { $in: req.body.DataToImport.map((e) => e.Email.toLowerCase()) } },
                ],
                UserRoleId: { [Op.notIn]: [enums.UserRole.Parent.value] },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'ContactNumber', 'Email'],
        });

        // Convert the existing user data into a format for easy lookup
        dbExistingUsers = JSON.parse(JSON.stringify(dbExistingUsers));
        const existingContactNumbers = dbExistingUsers.map((user) => user.ContactNumber);
        const existingEmails = dbExistingUsers.map((user) => user.Email.toLowerCase());

        let dbClassData = await db.Class.findAll({
            where: {
                Name: {
                    $in: classes,
                },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'Name'],
        });
        // dbClassData = dbClassData.map((ele) => ele.Name)
        let dbLocationData = await db.Location.findAll({
            where: {
                Name: {
                    $in: locations,
                },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'Name'],
        });
        // dbLocationData = dbLocationData.map((ele) => ele.Name)
        let dbSubjectData = await db.Subject.findAll({
            where: {
                Name: {
                    $in: subjects,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        // dbSubjectData = dbSubjectData.map((ele) => ele.Name)
        let dbClassSubMappingData = await db.ClassSubjectMapping.findAll({
            where: {
                ClassId: {
                    $in: dbClassData.map((ele) => ele.Id),
                },
            },
            attributes: ['SubjectId', 'ClassId'],
        });
        let dbQualification = await db.Qualification.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: req.body.DataToImport.map((e) => e.Qualification),
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbQualification = JSON.parse(JSON.stringify(dbQualification));
        let dbTimingSet = await db.TimingSet.findAll({
            where: {
                IsDeleted: false,
                Name: {
                    $in: req.body.DataToImport.map((e) => e.TimingSet),
                },
                BranchId: Number(req.token.BranchId),
            },
        });
        dbTimingSet = JSON.parse(JSON.stringify(dbTimingSet));
        let dbPermissionSets = await db.PermissionSet.findAll({
            where: {
                Name: {
                    $in: req.body.DataToImport.map((e) => e.PermissionSet),
                },
                BranchId: Number(req.token.BranchId),
                RoleId: enums.UserRole.Faculty.value,
            },
        });
        let dbDefaultPermission = await db.PermissionSet.findOne({
            where: {
                Name: 'Default',
                BranchId: 0,
                RoleId: enums.UserRole.Faculty.value,
            },
        });
        dbPermissionSets = dbPermissionSets.map((ele) => new Object({ Name: ele.Name.trim().toLowerCase(), Id: ele.Id }));

        let errResponseData = [];
        req.body.DataToImport.forEach((data) => {
            let errObj = {};
            errObj.srNo = data.SrNo;
            errObj.error = [];
            data.UserRoleId = enums.UserRole.Faculty.value;

            // Check for duplicate ContactNumber
            if (data.ContactNumber && existingContactNumbers.includes(data.ContactNumber)) {
                errObj.error.push(`Duplicate ContactNumber: ${data.ContactNumber}`);
            }

            // Check for duplicate Email
            if (data.Email && existingEmails.includes(data.Email.toLowerCase())) {
                errObj.error.push(`Duplicate Email: ${data.Email}`);
            }

            let qualification = dbQualification.find((e) => e.Name.toLowerCase() == data.Qualification.toLowerCase());
            if (!qualification && data.Qualification && data.Qualification.trim() != '')
                errObj.error.push(con.ERR_QUALIFICATION_NOT_FOUND.replace('NAME', data.Qualification));
            else data.QualificationId = qualification ? qualification.Id : null;
            let timingSet = dbTimingSet.find((e) => e.Name.toLowerCase() == data.TimingSet.toLowerCase());
            if (!timingSet && data.TimingSet && data.TimingSet.trim() != '')
                errObj.error.push(con.ERR_TIMING_SET_NOT_FOUND.replace('NAME', data.TimingSet));
            else data.TimingSetId = timingSet ? timingSet.Id : null;
            let dbPerSet = dbPermissionSets.find((e) => e.Name.toLowerCase() == data.PermissionSet.toLowerCase());
            if (!dbPerSet && data.PermissionSet && data.PermissionSet != 'Default')
                errObj.error.push(
                    con.ERR_PERMISSION_SET_NOT_FOUND.replace('NAME', data.PermissionSet).replace('USER_ROLE', enums.UserRole.Admin.key)
                );
            else data.PermissionSetId = dbPerSet ? dbPerSet.Id : dbDefaultPermission.Id;
            // validate subjects
            if (data.Subject.length > 0)
                data.Subject.forEach((sub) => {
                    let dbSubObj = dbSubjectData.find((dbs) => {
                        return dbs.Name.toLowerCase() == sub.toLowerCase();
                    });
                    if (dbSubObj == undefined) errObj.error.push(con.ERR_INVALID_SUBJECT.replace('NAME', sub));
                    else if (!dbClassSubMappingData.map((ele) => ele.SubjectId).includes(dbSubObj.Id))
                        errObj.error.push(con.ERR_SUBJECT_NOT_ASSOCIATE_WITH_CLASS.replace('SUBJECT', sub));
                });
            // validate classes
            if (data.Class.length > 0)
                data.Class.forEach((cl) => {
                    if (!dbClassData.map((ele) => ele.Name).includes(cl)) errObj.error.push(con.ERR_INVALID_CLASS.replace('NAME', cl));
                });
            // validate locations
            if (data.Location.length > 0)
                data.Location.forEach((cl) => {
                    if (!dbLocationData.map((ele) => ele.Name).includes(cl))
                        errObj.error.push(con.ERR_INVALID_LOCATION.replace('NAME', cl));
                });

            // Validate phone number
            if (data.ContactNumber) {
                const phoneNumber = parsePhoneNumberFromString(data.ContactNumber);
                if (!phoneNumber || !phoneNumber.isValid()) {
                    errObj.error.push(`Invalid phone number: ${data.ContactNumber}`);
                } else {
                    data.ContactNumber = phoneNumber.number;
                }
            }

            if (errObj.error.length > 0) errResponseData.push(errObj);
        });
        return errResponseData;
    } catch (error) {
        common.throwException(error, res);
    }
}
async function createMappingEntries(req, facultyCreated, res) {
    try {
        let classes = [],
            subjects = [],
            locations = [];
        req.body.DataToImport.forEach((element) => {
            classes = [...classes, ...element.Class];
            subjects = [...subjects, ...element.Subject];
            locations = [...locations, ...element.Location];
        });
        let dbClassData = await db.Class.findAll({
            where: {
                Name: {
                    $in: classes,
                },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'Name'],
        });
        // dbClassData = dbClassData.map((ele) => ele.Name)
        let dbLocationData = await db.Location.findAll({
            where: {
                Name: {
                    $in: locations,
                },
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
            },
            attributes: ['Id', 'Name'],
        });
        // dbLocationData = dbLocationData.map((ele) => ele.Name)
        let dbSubjectData = await db.Subject.findAll({
            where: {
                Name: {
                    $in: subjects,
                },
                BranchId: Number(req.token.BranchId),
                IsDeleted: false,
            },
            attributes: ['Id', 'Name'],
        });
        let subMappingData = [];
        let classMappingData = [];
        let locationMappingData = [];
        req.body.DataToImport.forEach((data, ind) => {
            let facultyId = facultyCreated[ind].dataValues.Id;
            if (data.Subject.length > 0)
                data.Subject.forEach((sub) => {
                    let subjectId = dbSubjectData.find((ele) => {
                        return ele.Name == sub;
                    }).Id;
                    subMappingData.push({
                        FacultyId: facultyId,
                        SubjectId: subjectId,
                    });
                });
            if (data.Class.length > 0)
                data.Class.forEach((cls) => {
                    let classId = dbClassData.find((ele) => {
                        return ele.Name == cls;
                    }).Id;
                    classMappingData.push({
                        FacultyId: facultyId,
                        ClassId: classId,
                    });
                });
            if (data.Location.length > 0)
                data.Location.forEach((loc) => {
                    let locationId = dbLocationData.find((ele) => {
                        return ele.Name == loc;
                    }).Id;
                    locationMappingData.push({
                        FacultyId: facultyId,
                        LocationId: locationId,
                    });
                });
        });
        if (subMappingData.length > 0) await db.FacultySubjectMapping.bulkCreate(subMappingData);
        if (classMappingData.length > 0) await db.FacultyClassMapping.bulkCreate(classMappingData);
        if (locationMappingData.length > 0) await db.FacultyLocationMapping.bulkCreate(locationMappingData);
        return true;
    } catch (error) {
        common.throwException(error, res);
    }
}

// bulk delete - Faculty
exports.BulkDeleteFaculty = async function (req, res) {
    try {
        // delete Faculty
        await db.Faculty.update(
            { IsDeleted: true, UpdatedOn: await common.getDate(), UpdatedBy: req.token.UserId },
            {
                where: {
                    Id: { $in: req.body.DataToDelete.map((e) => e.Id) },
                },
            }
        );

        // delete user data
        let userDeleted = await userController.bulkDeleteUser(req.body.DataToDelete, req.token);
        if (userDeleted.status != HttpStatusCode.OK) {
            return res.json({
                status: userDeleted.status,
                data: userDeleted.data,
            });
        }

        // delete mapping entries
        await db.FacultySubjectMapping.destroy({
            where: {
                FacultyId: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
        });
        await db.FacultyClassMapping.destroy({
            where: {
                FacultyId: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
        });
        await db.FacultyLocationMapping.destroy({
            where: {
                FacultyId: { $in: req.body.DataToDelete.map((e) => e.Id) },
            },
        });

        auditLog.addAuditLogs(
            AuditModules.Faculty,
            enums.AuditAction.BulkDeleted.key,
            req.token.UserId,
            req.token.BranchId,
            req.token.FirstName + ' ' + req.token.LastName,
            req.body.DataToDelete
        );
        return res.json({
            status: HttpStatusCode.OK,
            data: con.FACULTY_BULK_DELETED,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};

// download excel
exports.DownloadExcelFaculty = async function (req, res) {
    try {
        let statusCond = {
            IsActive: true,
        };
        if (req.query?.IsActive == false || req.query?.IsActive == 'false') statusCond.IsActive = false;

        let dbFaculty = await db.Faculty.findAll({
            where: {
                IsDeleted: false,
                BranchId: Number(req.token.BranchId),
                // ...statusCond,
            },
            attributes: {
                include: [
                    [Sequelize.literal('UserProfileIdData.Email'), 'Email'],
                    [Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
                    [Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
                    [Sequelize.literal('UserProfileIdData.NamePrefix'), 'NamePrefix'],
                    [Sequelize.literal('UserProfileIdData.MiddleName'), 'MiddleName'],
                    [Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
                    [Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
                    // [Sequelize.literal('UserProfileIdData.Age'), 'Age'],
                    [Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
                    [Sequelize.literal('UserProfileIdData.BaseSalary'), 'BaseSalary'],
                    [Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
                    [Sequelize.literal('UserIdData.Username'), 'Username'],
                    [Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
                    [Sequelize.literal('QualificationIdData.Name'), 'QualificationName'],
                    [Sequelize.literal('TimingSet.Name'), 'TimingSetName'],
                ],
            },
            include: [
                {
                    model: db.User,
                    as: 'UserIdData',
                    attributes: [],
                    where: statusCond
                },
                {
                    model: db.UserProfile,
                    as: 'UserProfileIdData',
                    attributes: [],
                },
                {
                    model: db.Qualification,
                    as: 'QualificationIdData',
                    attributes: [],
                },
                {
                    model: db.TimingSet,
                    attributes: [],
                },
            ],
        });

        // get class data
        let facultyClasses = await db.FacultyClassMapping.findAll({
            where: { FacultyId: { $in: dbFaculty.map((e) => e.Id) } },
            attributes: {
                include: [[Sequelize.literal('ClassIdData.Name'), 'ClassName']],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: [],
                },
            ],
        });
        // get location data
        let facultyLocations = await db.FacultyLocationMapping.findAll({
            where: { FacultyId: { $in: dbFaculty.map((e) => e.Id) } },
            attributes: {
                include: [[Sequelize.literal('LocationIdData.Name'), 'LocationName']],
            },
            include: [
                {
                    model: db.Location,
                    as: 'LocationIdData',
                    attributes: [],
                },
            ],
        });
        // get subject data
        let facultySubjects = await db.FacultySubjectMapping.findAll({
            where: { FacultyId: { $in: dbFaculty.map((e) => e.Id) } },
            attributes: {
                include: [[Sequelize.literal('SubjectIdData.Name'), 'SubjectName']],
            },
            include: [
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
            ],
        });

        // set location, class and subjects in students
        dbFaculty.forEach((data) => {
            // add class data
            data.dataValues.ClassNames = [
                ...new Set(facultyClasses.filter((e) => e.FacultyId == data.Id).map((e) => e.dataValues.ClassName)),
            ].join(', ');
            // add subject data
            data.dataValues.SubjectNames = [
                ...new Set(facultySubjects.filter((e) => e.FacultyId == data.Id).map((e) => e.dataValues.SubjectName)),
            ].join(', ');
            // add location data
            data.dataValues.LocationNames = [
                ...new Set(facultyLocations.filter((e) => e.FacultyId == data.Id).map((e) => e.dataValues.LocationName)),
            ].join(', ');
        });

        // generate excel
        const workbook = new excelJS.Workbook(); // Create a new workbook
        const worksheet = workbook.addWorksheet('Students'); // New Worksheet

        // Column for data in excel. key must match data key
        worksheet.columns = [
            // { header: "Sr No", key: "SrNo" },
            { header: 'First Name', key: 'FirstName' },
            { header: 'Last Name', key: 'LastName' },
            { header: 'Username', key: 'Username' },
            { header: 'Email', key: 'Email' },
            { header: 'Contact Number', key: 'ContactNumber' },
            { header: 'Location(s)', key: 'LocationNames' },
            { header: 'Class(es)', key: 'ClassNames' },
            { header: 'Subject(s)', key: 'SubjectNames' },
            { header: 'Base Salary', key: 'BaseSalary' },
            { header: 'Birth Date', key: 'BirthDate' },
            // { header: 'Age', key: 'Age' },
            { header: 'Joining Date', key: 'JoiningDate' },
            { header: 'Qualification', key: 'QualificationName' },
            { header: 'JobTitle', key: 'JobTitle' },
            { header: 'Address', key: 'Address' },
            { header: 'RetirementDate', key: 'RetirementDate' },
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
        await dbFaculty.forEach(async (data, index) => {
            // By using destructuring we can easily dump all of the data into the row without doing much
            // We can add formulas pretty easily by providing the formula property.
            worksheet.addRow({
                FirstName: data.dataValues.FirstName,
                LastName: data.dataValues.LastName,
                Username: data.dataValues.Username,
                ClassNames: data.dataValues.ClassNames,
                LocationNames: data.dataValues.LocationNames,
                SubjectNames: data.dataValues.SubjectNames,
                BaseSalary: data.dataValues.BaseSalary,
                BirthDate: data.dataValues.BirthDate,
                // Age: data.dataValues.Age,
                JoiningDate: data.dataValues.JoiningDate,
                QualificationName: data.dataValues.QualificationName,
                Email: data.dataValues.Email,
                ContactNumber: data.dataValues.ContactNumber,
                JobTitle: data.dataValues.JobTitle,
                Address: data.dataValues.Address,
                RetirementDate: data.dataValues.RetirementDate,
            });
        });
        let currentDate = await common.getFromFormat(new Date(), '_dd-mm-yyyy_hh:ii');
        let fileName = 'Faculty_Exported_On' + currentDate + '.xlsx';
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=' + fileName);

        auditLog.addAuditLogs(
            AuditModules.Faculty,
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


// Get All Faculty Dev-Extreme

exports.GetAllFacultyDevExtreme = async function (req, res) {
    try {
        // Custom filters
        let classFilter = {},
            subjectFilter = {},
            locationFilter = {};

        // custom filters
        if (req.body.customFilters) {
            if (req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) {
                classFilter = { ClassId: { $in: req.body.customFilters.ClassIds } };
            }
            if (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0) {
                locationFilter = { LocationId: { $in: req.body.customFilters.LocationIds } };
            }
            if (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0) {
                subjectFilter = { SubjectId: { $in: req.body.customFilters.SubjectIds } };
            }
        }

        // get class data
        let facultyClasses = await db.FacultyClassMapping.findAll({
            where: classFilter,
            attributes: {
                include: [[Sequelize.literal('ClassIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Class,
                    as: 'ClassIdData',
                    attributes: [],
                },
                {
                    model: db.Faculty,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });
        // get location data
        let facultyLocations = await db.FacultyLocationMapping.findAll({
            where: locationFilter,
            attributes: {
                include: [[Sequelize.literal('LocationIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Location,
                    as: 'LocationIdData',
                    attributes: [],
                },
                {
                    model: db.Faculty,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });

        // get subject data
        let facultySubjects = await db.FacultySubjectMapping.findAll({
            where: subjectFilter,
            attributes: {
                include: [[Sequelize.literal('SubjectIdData.Name'), 'Name']],
            },
            include: [
                {
                    model: db.Subject,
                    as: 'SubjectIdData',
                    attributes: [],
                },
                {
                    model: db.Faculty,
                    attributes: [],
                    required: true,
                    where: {
                        IsDeleted: false,
                        BranchId: Number(req.token.BranchId),
                    },
                },
            ],
        });

        let facultyIds

        if (
            req.body.customFilters.ClassIds?.length > 0 &&
            req.body.customFilters.SubjectIds?.length > 0 &&
            req.body.customFilters.LocationIds?.length > 0
        ) {
            facultyIds = await common.getSameValuesFromArrays([
                facultyClasses.map((e) => e.FacultyId),
                facultySubjects.map((e) => e.FacultyId),
                facultyLocations.map((e) => e.FacultyId),
            ]);
        } else {
            facultyIds = await common.getUniqueValuesFromArrays([
                facultyClasses.map((e) => e.FacultyId),
                facultySubjects.map((e) => e.FacultyId),
                facultyLocations.map((e) => e.FacultyId),
            ]);
        }


        // Column options for devExtremeFilters
        const columnOptions = {};


        // Model includes for devExtremeFilters
        let modelIncludes = [
            {
                model: db.User,
                as: 'UserIdData',
                attributes: [
                    'Id',
                    'PermissionSetId',
                    'Username'
                ],
                required: false,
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
                    'BaseSalary',
                    'AdharcardNumber',
                ],
                required: false,
            },
            {
                model: db.Qualification,
                as: 'QualificationIdData',
                attributes: [
                    'Id',
                    'Name'
                ],
            },
            {
                model: db.TimingSet,
                attributes: [],
            },
            // {
            //     model: db.FacultyLocationMapping,
            //     include: [
            //         {
            //             model: db.Location,
            //             as: 'LocationIdData',
            //             attributes: ['Id', 'Name'],
            //         },
            //         {
            //             model: db.Faculty,
            //             attributes: [],
            //             required: true,
            //             where: {
            //                 IsDeleted: false,
            //                 BranchId: Number(req.token.BranchId),
            //             },
            //         },
            //     ],

            // },
            // {
            //     model: db.FacultySubjectMapping,
            //     include: [
            //         {
            //             model: db.Subject,
            //             as: 'SubjectIdData',
            //             attributes: ['Id', 'Name'],
            //         },
            //         {
            //             model: db.Faculty,
            //             attributes: [],
            //             required: true,
            //             where: {
            //                 IsDeleted: false,
            //                 BranchId: Number(req.token.BranchId),
            //             },
            //         },
            //     ],

            // }
        ];

        if (req.body.customFilters.LocationIds?.length > 0) {
            modelIncludes.push({
                model: db.FacultyLocationMapping,
                where: locationFilter,
                include: [
                    {
                        model: db.Location,
                        as: 'LocationIdData',
                        attributes: ['Id', 'Name'],
                    },
                    {
                        model: db.Faculty,
                        attributes: [],
                        required: true,
                        where: {
                            IsDeleted: false,
                            BranchId: Number(req.token.BranchId),
                        },
                    },
                ],
            });
        }
        if (req.body.customFilters.ClassIds?.length > 0) {
            modelIncludes.push({
                model: db.FacultyClassMapping,
                where: classFilter,
                include: [
                    {
                        model: db.Class,
                        as: 'ClassIdData',
                        attributes: ['Id', 'Name'],
                    },
                    {
                        model: db.Faculty,
                        attributes: [],
                        required: true,
                        where: {
                            IsDeleted: false,
                            BranchId: Number(req.token.BranchId),
                        },
                    },
                ],
            });
        }
        if (req.body.customFilters.SubjectIds?.length > 0) {
            modelIncludes.push({
                model: db.FacultySubjectMapping,
                where: subjectFilter,
                include: [
                    {
                        model: db.Subject,
                        as: 'SubjectIdData',
                        attributes: ['Id', 'Name'],
                    },
                    {
                        model: db.Faculty,
                        attributes: [],
                        required: true,
                        where: {
                            IsDeleted: false,
                            BranchId: Number(req.token.BranchId),
                        },
                    },
                ],
            });
        }

        // Attributes to fetch
        const attributes = [
            'Id',
            'UserId',
            'UserProfileId',
            'QualificationId',
            'FirstName',
            'LastName',
            'ExperienceInYear',
            'ExperienceInMonth',
            'BranchId',
            'IsDeleted',
            'Address',
            'RetirementDate',
            'IsActive',
            [db.Sequelize.literal('UserProfileIdData.Email'), 'Email'],
            [db.Sequelize.literal('UserProfileIdData.UserProfileImage'), 'UserProfileImage'],
            [db.Sequelize.literal('UserProfileIdData.ContactNumber'), 'ContactNumber'],
            [db.Sequelize.literal('UserProfileIdData.AddressLine1'), 'AddressLine1'],
            [db.Sequelize.literal('UserProfileIdData.NamePrefix'), 'NamePrefix'],
            [db.Sequelize.literal('UserProfileIdData.MiddleName'), 'MiddleName'],
            [db.Sequelize.literal('UserProfileIdData.Gender'), 'Gender'],
            [db.Sequelize.literal('UserProfileIdData.BirthDate'), 'BirthDate'],
            [db.Sequelize.literal('UserProfileIdData.Age'), 'Age'],
            [db.Sequelize.literal('UserProfileIdData.JoiningDate'), 'JoiningDate'],
            [db.Sequelize.literal('UserProfileIdData.BaseSalary'), 'BaseSalary'],
            [db.Sequelize.literal('UserProfileIdData.AdharcardNumber'), 'AdharcardNumber'],
            [db.Sequelize.literal('UserIdData.Username'), 'Username'],
            [db.Sequelize.literal('UserIdData.PermissionSetId'), 'PermissionSetId'],
            [db.Sequelize.literal('QualificationIdData.Name'), 'QualificationName'],
            [db.Sequelize.literal('TimingSet.Name'), 'TimingSetName'],
        ];


        // Generate devExtremeFilters response
        const responseObj = await devExtremeFilters.devExtremeFilters(
            req.body,
            db.Faculty.name,
            modelIncludes,
            columnOptions,
            attributes,
            { CreatedBy: false, UpdatedBy: false },
            null
        );

        // sorting
        // if (req.body.sort && req.body.sort.length > 0 && req.body.sort[0].selector) {
        //     const { selector, desc } = req.body.sort[0];
        //     if (selector === 'FacultyLocationMappings.LocationIdData.Name') {
        //         req.body.sort = [
        //             {
        //                 model: db.FacultyLocationMapping,
        //                 include: [{
        //                     model: db.Location,
        //                     as: 'LocationIdData'
        //                 }]
        //             },
        //             'LocationIdData',
        //             'Name',
        //             desc ? 'DESC' : 'ASC'
        //         ];
        //     }

        //     if (selector === 'FacultySubjectMapping.SubjectIdData.Name') {
        //         req.body.sort = [
        //             {
        //                 model: db.FacultySubjectMapping,
        //                 include: [{
        //                     model: db.Subject,
        //                     as: 'SubjectIdData'
        //                 }]
        //             },
        //             'SubjectIdData',
        //             'Name',
        //             desc ? 'DESC' : 'ASC'
        //         ];
        //     }
        // }

        //group
        // if (req.body.group && req.body.group.length > 0 && req.body.group[0].selector) {
        //     const { selector, desc } = req.body.group[0];
        //     if (selector === 'FacultyLocationMappings.LocationIdData.Name') {
        //         req.body.group = [
        //             {
        //                 model: db.FacultyLocationMapping,
        //                 include: [{
        //                     model: db.Location,
        //                     as: 'LocationIdData'
        //                 }]
        //             },
        //             'LocationIdData',
        //             'Name',
        //             desc ? 'DESC' : 'ASC'
        //         ];
        //     }

        //     if (selector === 'FacultySubjectMapping.SubjectIdData.Name') {
        //         req.body.group = [
        //             {
        //                 model: db.FacultySubjectMapping,
        //                 include: [{
        //                     model: db.Subject,
        //                     as: 'SubjectIdData'
        //                 }]
        //             },
        //             'SubjectIdData',
        //             'Name',
        //             desc ? 'DESC' : 'ASC'
        //         ];
        //     }
        // }




        // Apply filters and fetch data
        let matchCond = {
            IsDeleted: false,
            BranchId: Number(req.token.BranchId),
        };
        if (
            req.body.customFilters &&
            ((req.body.customFilters.ClassIds && req.body.customFilters.ClassIds.length > 0) ||
                (req.body.customFilters.LocationIds && req.body.customFilters.LocationIds.length > 0) ||
                (req.body.customFilters.SubjectIds && req.body.customFilters.SubjectIds.length > 0))
        ) {
            matchCond.Id = { $in: facultyIds };
        }

        if (req.body.customFilters?.IsActive == false) {
            matchCond.IsActive = req.body.customFilters.IsActive;
        }
        else {
            matchCond.IsActive = true
        }

        // let statusCond = {
        //     IsActive: true,
        // };


        //find faculty count
        const facultyCount = await db.Faculty.count({
            where: {
                $and: [matchCond],
                ...responseObj.dxCondition,
            },
            include: responseObj.include,
            distinct: true,
            col: 'Id',
            // include: responseObj.includeWithoutAttributes,
        });

        //find faculty
        let dbFaculty = await db.Faculty.findAll({
            where: {
                $and: [matchCond],
                ...responseObj.dxCondition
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


        // set class and subject data in faculties
        dbFaculty.forEach((data) => {
            data.dataValues.IsFiltered = true;
            data.dataValues.ClassData = facultyClasses.filter((e) => e.FacultyId == data.Id);
            data.dataValues.ClassIds = data.dataValues.ClassData.map((e) => e.ClassId);
            data.dataValues.LocationData = facultyLocations.filter((e) => e.FacultyId == data.Id);
            data.dataValues.LocationNames = facultyLocations
                .filter((e) => e.FacultyId == data.Id)
                .map((e) => e.dataValues.Name)
                .join(', ');
            data.dataValues.LocationIds = data.dataValues.LocationData.map((e) => e.LocationId);
            data.dataValues.SubjectNames = facultySubjects
                .filter((e) => e.FacultyId == data.Id)
                .map((e) => e.dataValues.Name)
                .join(', ');
            data.dataValues.SubjectData = facultySubjects.filter((e) => e.FacultyId == data.Id);
            data.dataValues.SubjectIds = data.dataValues.SubjectData.map((e) => e.SubjectId);
        });

        if (req.body.group) {
            dbFaculty = await devExtremeFilters.formattingGroupedData(req.body.group, dbFaculty);
        }

        // Audit logs
        auditLog.addAuditLogs(
            AuditModules.Faculty,
            enums.AuditAction.Visited.key,
            req.token.UserId,
            req.token.BranchId,
            `${req.token.FirstName} ${req.token.LastName}`,
            null,
            null,
            false
        );

        // Save grid filter
        common.saveGridFilters(con.GRID_FACULTY, req.body, req.token.UserId);

        return res.json({
            data: dbFaculty,
            total: facultyCount,
        });
    } catch (error) {
        common.throwException(error, res);
    }
};