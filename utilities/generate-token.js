var jwt = require('jsonwebtoken');
var constants = require('../constant');
const enums = require('../enum');

const generateToken = async function (payload) {
    var userInfo = {
        FirstName: payload.FirstName,
        LastName: payload.LastName,
        Gender: payload.Gender,
        UserId: payload.UserId,
        Email: payload.Email,
        ContactNumber: payload.ContactNumber,
        IsFirstTimeLogin: payload.IsFirstTimeLogin,
        UserRoleId: payload.UserRoleId,
        InstituteId: payload.InstituteId,
        BranchId: payload.BranchId,
        AcademicYearId: payload.AcademicYearId,
        AcademicYearCode: payload.AcademicYearCode,
        BranchName: payload.BranchName,
        BranchCount: payload.BranchCount,
        PrincipalId: payload.PrincipalId,
        AdminId: payload.AdminId,
        FacultyId: payload.FacultyId,
        IsClassTeacher: payload.IsClassTeacher,
        ClassTeacherOfClassId: payload.ClassTeacherOfClassId,
        ClassTeacherOfSectionId: payload.ClassTeacherOfSectionId,
        StudentId: payload.StudentId,
        DriverId: payload.DriverId,
        LocationId: payload.LocationId,
        ClassId: payload.ClassId,
        SectionIds: payload.SectionIds,
        SubjectIds: payload.SubjectIds,
        InstituteName: payload.InstituteName,
        HasMultiBranch: payload.HasMultiBranch,
        PermissionSetId: payload.PermissionSetId,
        Environment: process.env.NODE_ENV,
        Status: payload.Status,
        Username: payload.Username,
        PlanId: payload.PlanId,
        PlanPriceId: payload.PlanPriceId,
        PlanExpireOn: payload.PlanExpireOn,
        StudentAcademicYearMappingId: payload.StudentYearMappingId,
        IsSsp: payload.IsSsp,
        IsInstituteWhatsAppNotification: payload.IsInstituteWhatsAppNotification,
        ProjectType: enums.ProjectType.School.value,
        IsAlumni: payload.IsAlumni,
        AcademicBranch: payload.AcademicBranch,
        AcademicBranchId: payload.AcademicBranchId,
        UserProfileImage: payload.UserProfileImage,
        UserProfileId: payload.UserProfileId,
        ParentId: payload.ParentId,
        StudentUserId: payload.StudentUserId,
        StudentUserProfileId: payload.StudentUserProfileId,
        SessionId: payload.SessionId
    };

    var token = jwt.sign(userInfo, constants.jwtConfig.secretKey);

    return token;
};

module.exports = generateToken;
