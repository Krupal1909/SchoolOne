	CREATE OR ALTER PROCEDURE [dbo].[SP_GetDashboardByUser]
	@UserRoleId INT,
	@UserId INT,
	@EntityId INT,
	@BranchId INT,
	@AcademicYearId INT,
	@UserProfileId INT,
	@StudentUserId INT
	AS
	BEGIN
	SET NOCOUNT ON;


		-- #################################### Upcoming Birthdays (In 7 days) ######################################
		SELECT 'Birthday' as TableModule, up.Id,up.BirthDate,  up.FirstName,  up.MiddleName,  up.LastName,  up.Email,  up.UserRoleId
		FROM UserProfile up
		LEFT JOIN Student s ON up.Id = s.UserProfileId
		INNER JOIN StudentAcademicYearMapping sa ON s.Id = sa.StudentId
			WHERE MONTH(up.BirthDate) = MONTH(GETDATE()) 
			AND DAY(up.BirthDate) = DAY(GETDATE())
			AND up.BranchId = @BranchId AND sa.AcademicYearId = @AcademicYearId AND up.IsDeleted = 0 AND up.Id Not In (@UserProfileId);

		-- -- #################################### Activity (In last month and upcoming month) ##########################
		-- SELECT TOP(10) fd.*,'Activity' as TableModule, ActivityType.[Name] as ActivityType 
		-- FROM Activity as fd
		-- Left Join ActivityType on ActivityType.Id = fd.ActivityTypeId
		-- 	WHERE [StartDate] >  DATEADD(month, -1,GETDATE()) AND [StartDate] <  DATEADD(month, 1,GETDATE()) 
		-- 	AND fd.AcademicYearId = @AcademicYearId AND fd.BranchId = @BranchId AND fd.IsDeleted = 0;

		-- #################################### Notes ############################################
		SELECT TOP(10)*,'Note' as TableModule FROM Notes 
			WHERE BranchId = @BranchId AND UserId = @UserId AND IsDeleted = 0 ;

		-- #################################### Holidays ############################################
		SELECT *,'Holiday' as TableModule FROM Holiday 
			WHERE BranchId = @BranchId AND IsDeleted = 0; --AND AcademicYearId = @AcademicYearId

		-- #################################### Issued Book ############################################
		SELECT TOP(10) bt.*,'IssuedBook' as TableModule,[User].FirstName as BorrowerFirstName, [User].LastName as BorrowerLastName , Book.Name as BookName
		FROM BookIssue as bt
		INNER JOIN Book ON Book.Id = bt.BookId 
		Left JOIN [User] on [User].Id = bt.UserId
		WHERE bt.BranchId = @BranchId AND IsReturned = 0 AND bt.UserId = @UserId OR bt.UserId = @StudentUserId;

		IF(@UserRoleId IN (1)) -- Super Admin to Admin User-roles
		BEGIN  

			-- #################################### Activity (In last month and upcoming month) ##########################
			SELECT TOP(10) fd.*,'Activity' as TableModule 
			FROM Activity as fd
			-- Left Join ActivityType on ActivityType.Id = fd.ActivityTypeId
				WHERE fd.AcademicYearId = @AcademicYearId AND fd.BranchId = @BranchId AND fd.IsDeleted = 0
				-- AND [EndDate] >= format(GETDATE(),'yyyy-MM-dd') AND [StartDate] <  DATEADD(month, -1,GETDATE())
				AND fd.EndDate >= CAST(GETDATE() AS DATE)  -- Ensuring EndDate is today or later
				AND fd.StartDate >= DATEADD(MONTH, -1, GETDATE())  -- Ensuring StartDate is within the last month
				AND fd.StartDate <= DATEADD(MONTH, 1, GETDATE())  -- Ensuring StartDate is within the next month
				AND Status = 2;

		END;

		IF(@UserRoleId NOT IN (1)) -- Non-Super Admin Users
	BEGIN  
		-- #################################### Activity (In last month and upcoming month) ##########################
		SELECT TOP(10) fd.*, 'Activity' AS TableModule
		FROM Activity AS fd
		OUTER APPLY OPENJSON(fd.UserIdsJSON) WITH (Id INT '$') AS UserIds
		WHERE fd.AcademicYearId = @AcademicYearId 
			AND fd.BranchId = @BranchId 
			AND fd.IsDeleted = 0
			AND fd.EndDate >= CAST(GETDATE() AS DATE)  -- Ensuring EndDate is today or later
			AND fd.StartDate >= DATEADD(MONTH, -1, GETDATE())  -- Ensuring StartDate is within the last month
			AND fd.StartDate <= DATEADD(MONTH, 1, GETDATE())  -- Ensuring StartDate is within the next month
			AND (
				-- Show all activities if UserIdsJSON is empty OR filter by UserId
				NOT EXISTS (SELECT 1 FROM OPENJSON(fd.UserIdsJSON))  
				OR UserIds.Id = @UserId
			)
			AND fd.Status = 2;
	END;



		IF(@UserRoleId IN (1,2,3,4,5)) -- Super Admin to Admin User-roles
		BEGIN  

			-- #################################### Available Faculties ############################################
			-- Select 'AvailableFaculties' as TableModule,* from Faculty where Id not in (
			-- 	select t.FacultyId from Timetable t 
			-- 	Left join TimingSlot ts on ts.Id  = t.TimingSlotId 
			-- 	where ts.StartTime <= SUBSTRING(CONVERT(varchar,CONVERT(TIME, GETDATE())),1,5) 
			-- 	AND SUBSTRING(CONVERT(varchar,CONVERT(TIME, GETDATE())),1,5) <= ts.EndTime
			-- ) AND BranchId = @BranchId AND IsDeleted = 0;

			SELECT
				'AvailableFaculties' AS TableModule,
				f.*
			FROM
				Faculty f
				LEFT JOIN Timetable t ON f.Id = t.FacultyId
				LEFT JOIN TimingSlot ts ON ts.Id = t.TimingSlotId
				AND ts.StartTime <= SUBSTRING(CONVERT(varchar, CONVERT(TIME, GETDATE())), 1, 5)
				AND SUBSTRING(CONVERT(varchar, CONVERT(TIME, GETDATE())), 1, 5) <= ts.EndTime
			WHERE
				t.FacultyId IS NULL
				AND f.BranchId = @BranchId
				AND f.IsDeleted = 0
				AND f.IsActive = 1
				AND NOT EXISTS (
				SELECT 1 
				FROM AttendanceUserStatusMapping usrAtt
				LEFT JOIN AttendanceStatus ats ON usrAtt.AttendanceStatusId = ats.Id
				WHERE ats.Name = 'Absent'
				AND usrAtt.UserId = f.UserId
				AND usrAtt.IsDeleted = 0
			);
			-- #################################### Notice Board ############################################
			SELECT TOP(50) NoticeBoard.*,'NoticeBoard' as TableModule FROM NoticeBoard
			WHERE NoticeBoard.BranchId = @BranchId AND (NoticeBoard.AcademicYearId = @AcademicYearId OR NoticeBoard.AcademicYearId IS NULL) AND NoticeBoard.IsDeleted = 0 AND NoticeBoard.Status = 2;

			-- #################################### User Counts ############################################
			DECLARE @UserCounts table(
				AdminCount int NULL,
				ActiveAdminCount int NULL,
				InActiveAdminCount int NULL,
				DeletedAdminCount int NULL,
				FacultyCount int NULL,
				ActiveFacultyCount int NULL,
				InActiveFacultyCount int NULL,
				DeletedFacultyCount int NULL,
				StudentCount int NULL,
				ActiveStudentCount int NULL,
				InActiveStudentCount int NULL,
				DeletedStudentCount int NULL,
				DriverCount int NULL,
				AgentCount int NULL,
				ActiveAgentCount int NULL,
				InActiveAgentCount int NULL,
				DeletedAgentCount int NULL
			)
			INSERT INTO @UserCounts Values ((SELECT COUNT(*) FROM [Admin] WHERE IsDeleted = 0 AND BranchId = @BranchId),
			(SELECT COUNT(*) FROM Admin INNER JOIN [User] ON [User].Id = Admin.UserId WHERE Admin.IsDeleted = 0 AND [User].IsActive = 1 AND Admin.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Admin INNER JOIN [User] ON [User].Id = Admin.UserId WHERE Admin.IsDeleted = 0 AND [User].IsActive = 0 AND Admin.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Admin INNER JOIN [User] ON [User].Id = Admin.UserId WHERE Admin.IsDeleted = 1 AND [User].IsDeleted = 1 AND Admin.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Faculty WHERE IsDeleted = 0 AND BranchId = @BranchId),
			(SELECT COUNT(*) FROM Faculty INNER JOIN [User] ON [User].Id = Faculty.UserId WHERE Faculty.IsDeleted = 0 AND [User].IsActive = 1 AND Faculty.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Faculty INNER JOIN [User] ON [User].Id = Faculty.UserId WHERE Faculty.IsDeleted = 0 AND [User].IsActive = 0 AND Faculty.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Faculty INNER JOIN [User] ON [User].Id = Faculty.UserId WHERE Faculty.IsDeleted = 1 AND [User].IsDeleted = 1 AND Faculty.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Student INNER JOIN StudentAcademicYearMapping ON StudentAcademicYearMapping.StudentId = Student.Id WHERE StudentAcademicYearMapping.IsDeleted = 0 AND StudentAcademicYearMapping.AcademicYearId = @AcademicYearId AND Student.IsDeleted = 0 AND Student.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Student INNER JOIN StudentAcademicYearMapping ON StudentAcademicYearMapping.StudentId = Student.Id WHERE StudentAcademicYearMapping.IsDeleted = 0 AND StudentAcademicYearMapping.IsActive = 1 AND StudentAcademicYearMapping.AcademicYearId = @AcademicYearId AND Student.IsDeleted = 0 AND Student.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Student INNER JOIN StudentAcademicYearMapping ON StudentAcademicYearMapping.StudentId = Student.Id WHERE StudentAcademicYearMapping.IsDeleted = 0 AND StudentAcademicYearMapping.IsActive = 0 AND StudentAcademicYearMapping.AcademicYearId = @AcademicYearId AND Student.IsDeleted = 0 AND Student.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Student INNER JOIN StudentAcademicYearMapping ON StudentAcademicYearMapping.StudentId = Student.Id WHERE StudentAcademicYearMapping.IsDeleted = 1 AND StudentAcademicYearMapping.AcademicYearId = @AcademicYearId AND Student.IsDeleted = 1 AND Student.BranchId = @BranchId),
			(SELECT COUNT(*) FROM Driver WHERE IsDeleted = 0 AND BranchId = @BranchId),
			(SELECT COUNT(*) FROM Agent WHERE IsDeleted = 0 AND BranchId = @BranchId),
			(SELECT COUNT(*) FROM Agent WHERE IsDeleted = 0 AND IsActive = 1 AND BranchId = @BranchId),
			(SELECT COUNT(*) FROM Agent WHERE IsDeleted = 0 AND IsActive = 0 AND BranchId = @BranchId),
			(SELECT COUNT(*) FROM Agent WHERE IsDeleted = 1 AND BranchId = @BranchId))
			SELECT * ,'UserCount' as TableModule FROM @UserCounts;

			-- #################################### PTM (In upcoming month) ##########################
			SELECT TOP(10) PTM.*,'Ptm' as TableModule  FROM PTM
			-- Left Join Class on Class.Id = PTM.ClassId
			-- Left Join Section on Section.Id = PTM.SectionId
			WHERE [Date] >=  DATEADD(day, 1,GETDATE()) AND PTM.BranchId = @BranchId AND PTM.IsDeleted = 0 AND PTM.AcademicYearId = @AcademicYearId;

			-- #################################### Meeting ##########################################
			SELECT TOP(10) Meeting.*,'Meeting' as TableModule,Class.[Name] as ClassName, Section.[Name] as SectionName FROM Meeting 
			Left Join Class on Class.Id = Meeting.ClassId
			Left Join Section on Section.Id = Meeting.SectionId
			WHERE Meeting.BranchId = @BranchId AND Meeting.IsDeleted = 0 AND [Date] >= format(GETDATE(),'yyyy-MM-dd')

			-- #################################### Absent Students(Today) ########################################
			Select TOP(20) 'AbsentStudent' as TableModule, ad.Id,usrAtt.Status,ad.[Date],sd.FirstName,sd.LastName,
			cl.[Name] as ClassName,se.[Name] as SectionName,su.[Name] as SubjectName,loc.[Name] as LocationName, ats.Name as AttendanceStatusName 
			from AttendanceUserStatusMapping as usrAtt
			Left Join Attendance as ad on ad.Id = usrAtt.AttendanceId
			Left join [User] as sd on sd.Id = usrAtt.UserId
			Left join Class as cl on cl.Id = ad.ClassId
			Left join Section as se on se.Id = ad.SectionId
			Left join [Subject] as su on su.Id = ad.SubjectId
			Left join [Location] as loc on loc.Id = ad.LocationId
			Left join AttendanceStatus as ats on usrAtt.AttendanceStatusId = ats.Id
			WHERE sd.UserRoleId = 7 AND usrAtt.BranchId = @BranchId AND usrAtt.AcademicYearId = @AcademicYearId 
			AND usrAtt.IsDeleted = 0 AND ats.Name = 'Absent' 
			AND 1 = (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()) / 365.25)) - (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()-1) / 365.25));

			-- #################################### Absent Faculties(Today) ########################################
			Select TOP(20) 'AbsentFaculty' as TableModule, ad.Id,usrAtt.Status,ad.[Date],sd.FirstName,sd.LastName, cl.[Name] as ClassName,
			se.[Name] as SectionName,su.[Name] as SubjectName,loc.[Name] as LocationName, ats.Name as AttendanceStatusName
			from AttendanceUserStatusMapping as usrAtt
			Left Join Attendance as ad on ad.Id = usrAtt.AttendanceId
			Left join [User] as sd on sd.Id = usrAtt.UserId
			Left join Class as cl on cl.Id = ad.ClassId
			Left join Section as se on se.Id = ad.SectionId
			Left join [Subject] as su on su.Id = ad.SubjectId
			Left join [Location] as loc on loc.Id = ad.LocationId
			Left join AttendanceStatus as ats on usrAtt.AttendanceStatusId = ats.Id
			WHERE sd.UserRoleId = 6 AND usrAtt.BranchId = @BranchId AND usrAtt.AcademicYearId = @AcademicYearId 
			AND usrAtt.IsDeleted = 0 AND ats.Name = 'Absent' 
			AND 1 = (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()) / 365.25)) - (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()-1) / 365.25));

	END



	IF(@UserRoleId IN (1,2,3,4))
	BEGIN 
		-- #################################### Pending Task  ############################################
		SELECT TOP(10) Task.*,'PendingTask' as TableModule,
		AssigneeUser.FirstName + AssigneeUser.LastName as AssigneeName,
		ReporterUser.FirstName + ReporterUser.LastName as AssigneeName,
		TaskType.[Name] as TaskTypeName
		FROM Task 
		Left join TaskType on TaskType.Id = Task.TaskTypeId
		Left join WorkFlowStatus on WorkFlowStatus.Id = Task.WorkFlowStatusId
		Left join [User] as AssigneeUser on AssigneeUser.Id = Task.AssigneeUserId
		Left join [User] as ReporterUser on ReporterUser.Id = Task.CreatedBy
		WHERE AssigneeUserId = @UserId AND WorkFlowStatusId = (select Id from WorkFlowStatus where [Name] = 'To Do') 
		AND Task.BranchId = @BranchId AND Task.IsDeleted = 0;

		-- #################################### Complaint ############################################
		SELECT TOP(10) Complaint.*,'Complaint' as TableModule,
		ComplaintAgainst.FirstName + ComplaintAgainst.LastName as ComplaintAgainstName,
		ComplaintTo.FirstName + ComplaintTo.LastName as ComplaintToName,
		ComplaintBy.FirstName + ComplaintBy.LastName as ComplaintByName
		FROM Complaint
		Left join [User] as ComplaintAgainst on ComplaintAgainst.Id = Complaint.ComplaintAgainstUserId 
		Left join [User] as ComplaintTo on ComplaintTo.Id = Complaint.ComplaintToUserId 
		Left join [User] as ComplaintBy on ComplaintBy.Id = Complaint.ComplaintByUserId 
		WHERE Complaint.ComplaintAgainstUserId  != @UserId AND Complaint.BranchId = @BranchId AND Complaint.IsDeleted = 0;

		-- #################################### Recently Added Users(10)  ######################################
		Select TOP(10) [User].*,'RecentlyAddedUser' as TableModule from [User]
		WHERE [User].BranchId = @BranchId AND [User].IsDeleted = 0;
	END



	IF(@UserRoleId IN (5))
	BEGIN  

		-- #################################### Pending Leave Applications(10)  #################################
		Select TOP(10) Leave.*,'PendingLeave' as TableModule,
		SeekerUser.FirstName + SeekerUser.LastName as SeekerUserName,
		ReporterUser.FirstName + ReporterUser.LastName AS ReporterUserName, 
		LeaveType.[Name] as LeaveTypeName,
		CASE 
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Pending') THEN 'Pending'
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Approved') THEN 'Present'
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Rejected') THEN 'Absent'
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Cancelled') THEN 'Cancelled'
			ELSE 'Unknown'
		END AS LeaveStatus
		from Leave
		LEFT join [User] AS ReporterUser ON ReporterUser.Id = Leave.ReporterUserId
		Left join [User] as SeekerUser on SeekerUser.Id = Leave.SeekerUserId
		Left join LeaveType on LeaveType.Id = Leave.LeaveTypeId
		WHERE Leave.BranchId = @BranchId AND Leave.IsDeleted = 0 AND (Leave.EndDate >= CAST(GETDATE() AS DATE));
	END




	IF(@UserRoleId IN (5,6))
	BEGIN 

		-- #################################### Pending Task  ############################################
		SELECT TOP(10) Task.*,'PendingTask' as TableModule,
		AssigneeUser.FirstName + AssigneeUser.LastName as AssigneeName,
		ReporterUser.FirstName + ReporterUser.LastName as AssigneeName,
		TaskType.[Name] as TaskTypeName
		FROM Task 
		Left join TaskType on TaskType.Id = Task.TaskTypeId
		Left join WorkFlowStatus on WorkFlowStatus.Id = Task.WorkFlowStatusId
		Left join [User] as AssigneeUser on AssigneeUser.Id = Task.AssigneeUserId
		Left join [User] as ReporterUser on ReporterUser.Id = Task.CreatedBy
		WHERE AssigneeUserId = @UserId AND WorkFlowStatusId = (select Id from WorkFlowStatus where [Name] = 'To Do') 
		AND Task.BranchId = @BranchId AND Task.IsDeleted = 0;

		-- #################################### Complaint ############################################
		SELECT TOP(10) Complaint.*,'Complaint' as TableModule,
		ComplaintAgainst.FirstName + ComplaintAgainst.LastName as ComplaintAgainstName,
		ComplaintTo.FirstName + ComplaintTo.LastName as ComplaintToName,
		ComplaintBy.FirstName + ComplaintBy.LastName as ComplaintByName
		FROM Complaint
		Left join [User] as ComplaintAgainst on ComplaintAgainst.Id = Complaint.ComplaintAgainstUserId 
		Left join [User] as ComplaintTo on ComplaintTo.Id = Complaint.ComplaintToUserId 
		Left join [User] as ComplaintBy on ComplaintBy.Id = Complaint.ComplaintByUserId 
		WHERE Complaint.ComplaintAgainstUserId  != @UserId AND Complaint.BranchId = @BranchId AND Complaint.IsDeleted = 0;
	END



	IF(@UserRoleId IN (6))
	BEGIN  

	-- #################################### Available Faculties ############################################
		SELECT
				'AvailableFaculties' AS TableModule,
				f.*
			FROM
				Faculty f
				LEFT JOIN Timetable t ON f.Id = t.FacultyId
				LEFT JOIN TimingSlot ts ON ts.Id = t.TimingSlotId
				AND ts.StartTime <= SUBSTRING(CONVERT(varchar, CONVERT(TIME, GETDATE())), 1, 5)
				AND SUBSTRING(CONVERT(varchar, CONVERT(TIME, GETDATE())), 1, 5) <= ts.EndTime
			WHERE
				t.FacultyId IS NULL
				AND f.BranchId = @BranchId
				AND f.IsDeleted = 0
				AND f.IsActive = 1
				AND NOT EXISTS (
				SELECT 1 
				FROM AttendanceUserStatusMapping usrAtt
				LEFT JOIN AttendanceStatus ats ON usrAtt.AttendanceStatusId = ats.Id
				WHERE ats.Name = 'Absent'
				AND usrAtt.UserId = f.UserId
				AND usrAtt.IsDeleted = 0
			);

		-- #################################### User Counts ############################################
		SELECT TOP(20) NoticeBoard.*,'NoticeBoard' as TableModule FROM NoticeBoard
		WHERE NoticeBoard.BranchId = @BranchId AND (NoticeBoard.AcademicYearId = @AcademicYearId OR NoticeBoard.AcademicYearId IS NULL) AND NoticeBoard.IsDeleted = 0 AND NoticeBoard.Status = 2 
		AND NoticeBoard.Id in 
			(select NoticeBoardId from NoticeBoardClassMapping 
				WHERE ClassId in (Select ClassId from FacultyClassMapping where FacultyId = @EntityId)
			);


		-- #################################### Pending Leave Applications(10)  #################################
		Select TOP(10) Leave.*,'PendingLeave' as TableModule,
		SeekerUser.FirstName + SeekerUser.LastName as SeekerUserName,
		LeaveType.[Name] as LeaveTypeName,
		CASE 
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Pending') THEN 'Pending'
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Approved') THEN 'Present'
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Rejected') THEN 'Absent'
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Cancelled') THEN 'Cancelled'
			ELSE 'Unknown'
		END AS LeaveStatus
		from Leave
		Left join [User] as SeekerUser on SeekerUser.Id = Leave.SeekerUserId
		Left join LeaveType on LeaveType.Id = Leave.LeaveTypeId
		WHERE Leave.BranchId = @BranchId AND Leave.IsDeleted = 0 AND SeekerUserId = @UserId AND (Leave.EndDate >= CAST(GETDATE() AS DATE));

		-- #################################### Absent Students(today) ########################################
		Select TOP(20) 'AbsentStudent' as TableModule, ad.Id,usrAtt.Status,ad.[Date],sd.FirstName,sd.LastName,cl.[Name] as ClassName,
		se.[Name] as SectionName,su.[Name] as SubjectName,loc.[Name] as LocationName, ats.Name as AttendanceStatusName
		from AttendanceUserStatusMapping as usrAtt
		Left Join Attendance as ad on ad.Id = usrAtt.AttendanceId
		Left join [User] as sd on sd.Id = usrAtt.UserId
		Left join Class as cl on cl.Id = ad.ClassId
		Left join Section as se on se.Id = ad.SectionId
		Left join [Subject] as su on su.Id = ad.SubjectId
		Left join [Location] as loc on loc.Id = ad.LocationId
		Left join AttendanceStatus as ats on usrAtt.AttendanceStatusId = ats.Id
		INNER JOIN FacultyClassMapping AS fcm ON fcm.ClassId = ad.ClassId
		WHERE sd.UserRoleId = 7 AND usrAtt.BranchId = @BranchId 
		AND usrAtt.AcademicYearId = @AcademicYearId AND usrAtt.IsDeleted = 0 AND ats.Name = 'Absent' AND fcm.FacultyId = @EntityId
		AND 1 = (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()) / 365.25)) - (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()-1) / 365.25));

		-- #################################### Absent Faculties(Today) ########################################
			Select TOP(20) 'AbsentFaculty' as TableModule, ad.Id,usrAtt.Status,ad.[Date],sd.FirstName,sd.LastName, cl.[Name] as ClassName,
			se.[Name] as SectionName,su.[Name] as SubjectName,loc.[Name] as LocationName, ats.Name as AttendanceStatusName
			from AttendanceUserStatusMapping as usrAtt
			Left Join Attendance as ad on ad.Id = usrAtt.AttendanceId
			Left join [User] as sd on sd.Id = usrAtt.UserId
			Left join Class as cl on cl.Id = ad.ClassId
			Left join Section as se on se.Id = ad.SectionId
			Left join [Subject] as su on su.Id = ad.SubjectId
			Left join [Location] as loc on loc.Id = ad.LocationId
			Left join AttendanceStatus as ats on usrAtt.AttendanceStatusId = ats.Id
			WHERE sd.UserRoleId = 6 AND usrAtt.BranchId = @BranchId AND usrAtt.AcademicYearId = @AcademicYearId 
			AND usrAtt.IsDeleted = 0 AND ats.Name = 'Absent' 
			AND 1 = (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()) / 365.25)) - (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()-1) / 365.25));


		-- #################################### Syllabus ########################################
		Select Syllabus.*,'Syllabus' as TableModule, 
		Class.[Name] as ClassName, 
		[Subject].[Name] as SubjectName
		from Syllabus 
		Left Join Class on Class.Id = Syllabus.ClassId
		Left Join [Subject] on [Subject].Id = Syllabus.SubjectId
		Where Syllabus.ClassId IN (Select ClassId from FacultyClassMapping where FacultyId = @EntityId) 
		And SubjectId IN (Select SubjectId from FacultySubjectMapping where FacultyId = @EntityId) 
		ANd Syllabus.IsDeleted = 0 ANd Syllabus.BranchId = @BranchId;

		-- #################################### Study Material(Upto 10) ########################################
		Select TOP(10)*,'StudyMaterial' as TableModule from StudyMaterial WHERE IsDeleted = 0 ANd BranchId = @BranchId;


	END



	IF(@UserRoleId IN (7))
	BEGIN 
		
	SELECT TOP(10) sm.*, 'StudyMaterial' AS TableModule
	FROM StudyMaterial sm
	INNER JOIN StudentAcademicYearMapping sa ON sa.ClassId = sm.ClassId
	WHERE sm.IsDeleted = 0
		AND sm.BranchId = @BranchId
		AND sa.StudentId = @EntityId
		AND sa.AcademicYearId = @AcademicYearId;

		Select TOP(10) Leave.*,'PendingLeave' as TableModule, 
		SeekerUser.FirstName + SeekerUser.LastName as SeekerUserName ,
		ReporterUser.FirstName + ReporterUser.LastName as ReporterUserName ,
		LeaveType.[Name] as LeaveTypeName,
		CASE 
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Pending') THEN 'Pending'
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Approved') THEN 'Present'
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Rejected') THEN 'Absent'
			WHEN Leave.WorkFlowStatusId = (SELECT Id FROM WorkFlowStatus WHERE [Name] = 'Cancelled') THEN 'Cancelled'
			ELSE 'Unknown'
		END AS LeaveStatus
		from Leave
		Left join [User] as ReporterUser on ReporterUser.Id = Leave.ReporterUserId  
		Left join [User] as SeekerUser on SeekerUser.Id = Leave.SeekerUserId  
		Left join LeaveType on LeaveType.Id = Leave.LeaveTypeId
		WHERE Leave.AcademicYearId = @AcademicYearId 
		AND Leave.BranchId = @BranchId AND Leave.IsDeleted = 0 AND 	(Leave.SeekerUserId = @UserId OR Leave.SeekerUserId = @StudentUserId) AND (Leave.EndDate >= CAST(GETDATE() AS DATE));


		-- -- #################################### User Counts ############################################
		-- SELECT TOP(20) NoticeBoard.*,'NoticeBoard' as TableModule, Class.[Name] as ClassName, Section.[Name] as SectionName FROM NoticeBoard

		-- WHERE NoticeBoard.BranchId = @BranchId AND NoticeBoard.IsDeleted = 0
		-- -- WHERE ClassId = (Select ClassId from StudentAcademicYearMapping where StudentId = @EntityId AND [AcademicYearId] = @AcademicYearId) AND SectionId = (Select SectionId from StudentYearMapping where StudentId = @EntityId AND [Year] = @AcademicYearId) AND NoticeBoard.BranchId = @BranchId AND NoticeBoard.IsDeleted = 0 

	END



	END



