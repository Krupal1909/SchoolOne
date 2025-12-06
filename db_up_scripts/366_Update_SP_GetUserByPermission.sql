CREATE OR ALTER PROCEDURE [dbo].[SP_GetUsersByPermission]
@PermissionNames VARCHAR(MAX),
@EventName VARCHAR(250),
@UserIds VARCHAR(MAX),
@StudentAcademicYearMappingIds VARCHAR(MAX),
@UserRoleIds VARCHAR(MAX),
@BoardIds VARCHAR(MAX),
@LocationIds VARCHAR(MAX),
@ClassIds VARCHAR(MAX),
@SectionIds VARCHAR(MAX),
@SubjectIds VARCHAR(MAX),
@BranchId INT,
@AcademicYearId INT
AS
BEGIN
SET NOCOUNT ON;

Declare @UserData table(
 	UserId INT NOT NULL,
	UserRoleId INT NULL,
	Username NVARCHAR(255),
	Email NVARCHAR(255) NULL,
	ContactNumber NVARCHAR(255) NULL,
	FirebaseToken NVARCHAR(MAX) NULL
)

Declare @StudentUserIds table(
 	UserId INT NOT NULL
)

-- declare custom variables
Declare @StudentUserRoleId AS INT;
Declare @FacultyUserRoleId AS INT;
Declare @AdminUserRoleId AS INT;
Declare @IsStudentFilter AS bit = 0;
Declare @IsFacultyFilter AS bit = 0;
Declare @IsAdminFilter AS bit = 0;
Declare @IsSystemNotification AS bit = 0;
Declare @IsEmailNotification AS bit = 0;
Declare @IsWhatsAppNotification AS bit = 0;

-- get user role id
set @StudentUserRoleId = 7
set @FacultyUserRoleId = 6
set @AdminUserRoleId = 5
select @IsSystemNotification = [IsSystem], @IsEmailNotification = [IsEmail], @IsWhatsAppNotification = [IsWhatsApp]  from NotificationConfiguration as NC
	LEFT JOIN ReferenceData as rd ON rd.Id = NC.EventId
where NC.BranchId = @BranchId AND rd.EntityValue = @EventName


---- MASTER CONDITION - IF NOTIFICATION CONFIGURATION ON FOR ANY
IF (@IsSystemNotification > 0 OR @IsEmailNotification > 0 OR @IsWhatsAppNotification > 0)
	BEGIN
        IF (@StudentAcademicYearMappingIds != '')
		    BEGIN
				INSERT @StudentUserIds
				   Select st.UserId as UserId from StudentAcademicYearMapping as SYM
				   Left Join Student as st on st.Id = SYM.StudentId
				   where SYM.Id in (SELECT * from dbo.Fn_SplitInts(@StudentAcademicYearMappingIds, ','))
			END

		-- set condition for filter
		IF (@StudentUserRoleId in (SELECT * from dbo.Fn_SplitInts(@UserRoleIds, ','))
			AND (@AcademicYearId != '' OR @SectionIds != '' OR @ClassIds != '' OR @LocationIds != '' OR @BoardIds != ''))
			BEGIN
				SET @IsStudentFilter = 1
			END
		IF (@FacultyUserRoleId in (SELECT * from dbo.Fn_SplitInts(@UserRoleIds, ','))
			AND (@SubjectIds != '' OR @ClassIds != '' OR @LocationIds != ''))
			BEGIN
				SET @IsFacultyFilter = 1
			END
        IF (@AdminUserRoleId in (SELECT * from dbo.Fn_SplitInts(@UserRoleIds, ','))
			AND (@LocationIds != ''))
			BEGIN
				SET @IsAdminFilter = 1
			END
		


		-- get users by permission && filter applied - UserRoleIds, BranchId
		INSERT @UserData
			select US.Id as UserId, US.UserRoleId, US.Username as Username, up.Email as Email, up.ContactNumber as ContactNumber, US.FirebaseToken as FirebaseToken  from [User] as US
			LEFT JOIN UserProfile as up ON up.Id = US.UserProfileId
			where (@PermissionNames = '' OR US.PermissionSetId IN ( 
				select Id from PermissionSet as RnA 
				CROSS APPLY OPENJSON (RnA.AccessJson, N'$')
				  WITH (
					[index] int N'$.index',
					[label] VARCHAR(200) N'$.label',
					access VARCHAR(200) N'$.access'
				  ) AS AccessJson
				  WHERE ([label] in (SELECT * from dbo.Fn_SplitStrings(@PermissionNames, ','))) AND [access] != N'n' AND (BranchId = 0 OR BranchId = @BranchId) 
			  )) AND US.IsDeleted = 0 AND US.BranchId = @BranchId AND US.[Status] != 5
			  AND (@UserIds = '' OR US.Id in (SELECT * from dbo.Fn_SplitInts(@UserIds, ','))) 
			  AND (@UserRoleIds = '' OR US.UserRoleId in (SELECT * from dbo.Fn_SplitInts(@UserRoleIds, ','))) 
			  AND (US.UserRoleId != @StudentUserRoleId OR @StudentAcademicYearMappingIds = '' OR US.Id in (Select UserId from @StudentUserIds))

		-- If Student included in UserRoleIds && filter applied - ClassIds, BoardIds, LocationIds, SectionIds, AcademicYearId, BranchId
		IF (@IsStudentFilter > 0)
			BEGIN
				DELETE from @UserData Where UserId not in (
					Select us.Id as UserId from StudentAcademicYearMapping as SYM
					INNER JOIN Student as st ON st.Id = SYM.StudentId AND st.BranchId = @BranchId AND st.IsDeleted = 0 AND SYM.IsDeleted = 0
					LEFT JOIN [User] as us ON us.Id = st.UserId
					LEFT JOIN [StudentAcademicYearSectionMapping] as stuSec ON stuSec.StudentAcademicYearMappingId = SYM.Id AND (@SectionIds = '' OR stuSec.SectionId in  (SELECT * from dbo.Fn_SplitInts(@SectionIds, ','))) 
					LEFT JOIN [StudentAcademicYearSubjectMapping] as stuSub ON stuSub.StudentAcademicYearMappingId = SYM.Id AND (@SubjectIds = '' OR stuSub.SubjectId in  (SELECT * from dbo.Fn_SplitInts(@SubjectIds, ','))) 
					LEFT JOIN UserProfile as up ON up.Id = us.UserProfileId
					where SYM.AcademicYearId = @AcademicYearId
					AND (@SectionIds = '' OR stuSec.SectionId is not null)
					AND (@SubjectIds = '' OR stuSub.SubjectId is not null)
					AND (@ClassIds = '' OR SYM.ClassId in  (SELECT * from dbo.Fn_SplitInts(@ClassIds, ','))) 
					AND (@BoardIds = '' OR st.BoardId in  (SELECT * from dbo.Fn_SplitInts(@BoardIds, ','))) 
					AND (@LocationIds = '' OR SYM.LocationId in  (SELECT * from dbo.Fn_SplitInts(@LocationIds, ','))) 
                    AND st.UserId in (Select UserId from @UserData)
				) AND UserRoleId = @StudentUserRoleId
			END

		-- If Faculty included in UserRoleIds && filter applied - ClassIds, SubjectIds, LocationId, BranchId
		IF (@IsFacultyFilter > 0)
			BEGIN
				DELETE from @UserData Where UserId not in (
					select us.Id as UserId from Faculty as FA
					LEFT JOIN FacultyClassMapping as fc ON fc.FacultyId = FA.Id AND (@ClassIds = '' OR fc.ClassId in  (SELECT * from dbo.Fn_SplitInts(@ClassIds, ',')))
					LEFT JOIN FacultySubjectMapping as fs ON fc.FacultyId = FA.Id AND (@SubjectIds = '' OR fs.SubjectId in  (SELECT * from dbo.Fn_SplitInts(@SubjectIds, ',')))
					LEFT JOIN FacultyLocationMapping as fl ON fl.FacultyId = FA.Id AND (@LocationIds = '' OR fl.LocationId in  (SELECT * from dbo.Fn_SplitInts(@LocationIds, ',')))
					LEFT JOIN [User] as us ON us.Id = FA.UserId
					LEFT JOIN UserProfile as up ON up.Id = us.UserProfileId
					where FA.UserId in (Select UserId from @UserData) 
                    AND (@ClassIds = '' OR fc.ClassId is not null)
					AND (@SubjectIds = '' OR fs.SubjectId is not null)
					AND (@LocationIds = '' OR fl.LocationId is not null)
                ) AND UserRoleId = @FacultyUserRoleId
			END

	    -- If Admin included in UserRoleIds && filter applied - LocationId, BranchId
		IF (@IsAdminFilter > 0)
			BEGIN
				DELETE from @UserData Where UserId not in (
					select us.Id as UserId from [Admin] as ad
					LEFT JOIN AdminLocationMapping as al ON al.AdminId = ad.Id AND (@LocationIds = '' OR al.LocationId in  (SELECT * from dbo.Fn_SplitInts(@LocationIds, ',')))
					LEFT JOIN [User] as us ON us.Id = ad.UserId
					LEFT JOIN UserProfile as up ON up.Id = us.UserProfileId
					where ad.UserId in (Select UserId from @UserData) AND (@LocationIds = '' OR al.LocationId is not null)
                ) AND UserRoleId = @AdminUserRoleId
			END


	END


-- final user data to response
	SELECT 'UserData' as TableModule,
		UserId, 
		UserRoleId, 
		Username, 
		Email, 
		ContactNumber,
		FirebaseToken 
		--COUNT(*) AS CNT
	FROM @UserData
	GROUP BY UserId, 
		UserRoleId, 
		Username, 
		Email, 
		ContactNumber,
		FirebaseToken
	--select 'UserData' as TableModule, * from @UserData
	select 'NotificationConfiguration' as TableModule, @IsSystemNotification as IsSystem, @IsEmailNotification as IsEmail, @IsWhatsAppNotification as IsWhatsApp


END
