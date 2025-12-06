CREATE OR ALTER PROCEDURE [dbo].[SP_GetDashboardByUser]
@UserRoleId INT,
@UserId INT,
@EntityId INT,
@BranchId INT,
@AcademicYearId INT
AS
BEGIN
SET NOCOUNT ON;


-- #################################### Upcoming Birthdays (In 7 days) ######################################
SELECT 'Birthday' as TableModule,
	Id,BirthDate,  FirstName,  MiddleName,  LastName,  Email,  UserRoleId
FROM UserProfile
WHERE 1 = (FLOOR(DATEDIFF(dd,BirthDate,GETDATE()) / 365.25)) - (FLOOR(DATEDIFF(dd,BirthDate,GETDATE()-1) / 365.25)) AND BranchId = @BranchId AND IsDeleted = 0

-- #################################### Activity (In last month and upcoming month) ##########################
SELECT TOP(10) fd.*,'Activity' as TableModule, ActivityType.[Name] as ActivityType FROM Activity as fd
Left Join ActivityType on ActivityType.Id = fd.ActivityTypeId
WHERE [StartDate] >  DATEADD(month, -1,GETDATE()) AND [StartDate] <  DATEADD(month, 1,GETDATE())  AND fd.AcademicYearId = @AcademicYearId AND fd.BranchId = @BranchId AND fd.IsDeleted = 0

-- #################################### Notes ############################################
SELECT TOP(10)*,'Note' as TableModule FROM Notes WHERE BranchId = @BranchId AND UserId = @UserId AND IsDeleted = 0 

-- #################################### Holidays ############################################
SELECT *,'Holiday' as TableModule FROM Holiday WHERE BranchId = @BranchId AND IsDeleted = 0 --AND AcademicYearId = @AcademicYearId

-- #################################### Issued Book ############################################
SELECT TOP(10) bt.*,'IssuedBook' as TableModule,[User].FirstName as BorrowerFirstName, [User].LastName as BorrowerLastName FROM BookTransaction as bt
Left JOIN [User] on [User].Id = bt.UserId
WHERE bt.BranchId = @BranchId AND IsReturned = 0 AND UserId = @UserId



IF(@UserRoleId IN (1,2,3,4,5)) -- Super Admin to Admin User-roles
BEGIN  

-- #################################### Available Faculties ############################################
Select 'AvailableFaculties' as TableModule,* from Faculty where Id not in (
	select t.FacultyId from Timetable t 
	Left join TimingSlot ts on ts.Id  = t.TimingSlotId 
	where ts.StartTime <= SUBSTRING(CONVERT(varchar,CONVERT(TIME, GETDATE())),1,5) AND SUBSTRING(CONVERT(varchar,CONVERT(TIME, GETDATE())),1,5) <= ts.EndTime
) AND BranchId = @BranchId AND IsDeleted = 0

-- #################################### Notic Board ############################################
SELECT TOP(20) NoticeBoard.*,'NoticeBoard' as TableModule, Class.[Name] as ClassName, Section.[Name] as SectionName FROM NoticeBoard
Left Join Class on Class.Id = NoticeBoard.ClassId
Left Join Section on Section.Id = NoticeBoard.SectionId
WHERE NoticeBoard.BranchId = @BranchId AND NoticeBoard.IsDeleted = 0

-- #################################### User Counts ############################################
DECLARE @UserCounts table(
	AdminCount int  NULL,
	FacultyCount int NULL,
	StudentCount int NULL,
	DriverCount int NULL,
	AgentCount int NULL
)
INSERT INTO @UserCounts Values ((SELECT COUNT(*) FROM [Admin] WHERE IsDeleted = 0 AND BranchId = @BranchId),
(SELECT COUNT(*) FROM Faculty WHERE IsDeleted = 0 AND BranchId = @BranchId),
(SELECT COUNT(*) FROM Student INNER JOIN StudentAcademicYearMapping ON StudentAcademicYearMapping.StudentId = Student.Id WHERE StudentAcademicYearMapping.IsDeleted = 0 AND Student.IsDeleted = 0 AND Student.BranchId = @BranchId),
(SELECT COUNT(*) FROM Driver WHERE IsDeleted = 0 AND BranchId = @BranchId),
(SELECT COUNT(*) FROM Agent WHERE IsDeleted = 0 AND BranchId = @BranchId))
SELECT * ,'UserCount' as TableModule FROM @UserCounts

-- #################################### PTM (In upcoming month) ##########################
SELECT TOP(10) PTM.*,'Ptm' as TableModule  FROM PTM
-- Left Join Class on Class.Id = PTM.ClassId
-- Left Join Section on Section.Id = PTM.SectionId
WHERE [Date] >=  DATEADD(day, 1,GETDATE())  AND PTM.BranchId = @BranchId AND PTM.IsDeleted = 0

-- #################################### Meeting ##########################################
SELECT TOP(10) Meeting.*,'Meeting' as TableModule,Class.[Name] as ClassName, Section.[Name] as SectionName FROM Meeting 
Left Join Class on Class.Id = Meeting.ClassId
Left Join Section on Section.Id = Meeting.SectionId
WHERE Meeting.BranchId = @BranchId AND Meeting.IsDeleted = 0

-- #################################### Upcoming Exams  ############################################
-- SELECT TOP(10) Exam.*,'Exam' as TableModule,
-- Class.[Name] as ClassName, 
-- Section.[Name] as SectionName,
-- Subject.[Name] as SubjectName,
-- ExamType.[Name] as ExamTypeName
-- FROM Exam
-- Left Join ExamType on ExamType.Id = Exam.ExamTypeId
-- Left Join Class on Class.Id = Exam.ClassId
-- Left Join Section on Section.Id = Exam.SectionId
-- Left Join Subject on Subject.Id = Exam.SubjectId
-- WHERE [Date] >= format(GETDATE(),'yyyy-MM-dd') AND Exam.BranchId = @BranchId AND Exam.IsDeleted = 0

-- #################################### Absent Students(Today) ########################################
Select TOP(20) 'AbsentStudent' as TableModule, ad.Id,usrAtt.Status,ad.[Date],sd.FirstName,sd.LastName,cl.[Name] as ClassName,se.[Name] as SectionName,su.[Name] as SubjectName,loc.[Name] as LocationName from AttendanceUserStatusMapping as usrAtt
Left Join Attendance as ad on ad.Id = usrAtt.AttendanceId
Left join [User] as sd on sd.Id = usrAtt.UserId
Left join Class as cl on cl.Id = ad.ClassId
Left join Section as se on se.Id = ad.SectionId
Left join [Subject] as su on su.Id = ad.SubjectId
Left join [Location] as loc on loc.Id = ad.LocationId
WHERE sd.UserRoleId = 7 AND usrAtt.BranchId = @BranchId AND usrAtt.AcademicYearId = @AcademicYearId AND usrAtt.IsDeleted = 0 AND usrAtt.Status = 4 AND 1 = (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()) / 365.25)) - (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()-1) / 365.25))

-- #################################### Absent Faculties(Today) ########################################
Select TOP(20) 'AbsentFaculty' as TableModule, ad.Id,usrAtt.Status,ad.[Date],sd.FirstName,sd.LastName,cl.[Name] as ClassName,se.[Name] as SectionName,su.[Name] as SubjectName,loc.[Name] as LocationName from AttendanceUserStatusMapping as usrAtt
Left Join Attendance as ad on ad.Id = usrAtt.AttendanceId
Left join [User] as sd on sd.Id = usrAtt.UserId
Left join Class as cl on cl.Id = ad.ClassId
Left join Section as se on se.Id = ad.SectionId
Left join [Subject] as su on su.Id = ad.SubjectId
Left join [Location] as loc on loc.Id = ad.LocationId
WHERE sd.UserRoleId = 6 AND usrAtt.BranchId = @BranchId AND usrAtt.AcademicYearId = @AcademicYearId AND usrAtt.IsDeleted = 0 AND usrAtt.Status = 4 AND 1 = (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()) / 365.25)) - (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()-1) / 365.25))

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
WHERE AssigneeUserId = @UserId AND WorkFlowStatusId = (select Id from WorkFlowStatus where [Name] = 'To Do') AND Task.BranchId = @BranchId AND Task.IsDeleted = 0 

-- #################################### Complaint ############################################
SELECT TOP(10) Complaint.*,'Complaint' as TableModule,
ComplaintAgainst.FirstName + ComplaintAgainst.LastName as ComplaintAgainstName,
ComplaintTo.FirstName + ComplaintTo.LastName as ComplaintToName,
ComplaintBy.FirstName + ComplaintBy.LastName as ComplaintByName
FROM Complaint
Left join [User] as ComplaintAgainst on ComplaintAgainst.Id = Complaint.ComplaintAgainstUserId 
Left join [User] as ComplaintTo on ComplaintTo.Id = Complaint.ComplaintToUserId 
Left join [User] as ComplaintBy on ComplaintBy.Id = Complaint.ComplaintByUserId 
WHERE Complaint.ComplaintAgainstUserId  != @UserId AND Complaint.BranchId = @BranchId AND Complaint.IsDeleted = 0 

-- #################################### Recently Added Users(10)  ######################################
Select TOP(10) [User].*,'RecentlyAddedUser' as TableModule from [User]
WHERE [User].BranchId = @BranchId AND [User].IsDeleted = 0 
END



IF(@UserRoleId IN (5))
BEGIN  

-- #################################### Pending Admission Inquiries(10)  #################################
-- Select TOP(10) AdmissionInquiries.*,'AdmissionInquiries' as TableModule, Class.[Name] as ClassName from AdmissionInquiries 
-- Left Join Class on Class.Id = AdmissionInquiries.AdmissionClass
-- WHERE IsTestSent = 0 AND Selected is null AND Rejected is null AND AdmissionInquiries.BranchId = @BranchId AND AdmissionInquiries.IsDeleted = 0 

-- #################################### Pending Staff Applications(10)  #################################
-- Select TOP(10)* , 'StaffApplication' as TableModule from StaffApplications WHERE IsTestSent = 0 AND Selected is null AND Rejected is null AND BranchId = @BranchId AND IsDeleted = 0 

-- #################################### Pending Leave Applications(10)  #################################
Select TOP(10) Leave.*,'PendingLeave' as TableModule, 
SeekerUser.FirstName + SeekerUser.LastName as SeekerUserName ,
ReporterUser.FirstName + ReporterUser.LastName as ReporterUserName ,
LeaveType.[Name] as LeaveTypeName
from Leave
Left join [User] as ReporterUser on ReporterUser.Id = Leave.ReporterUserId  
Left join [User] as SeekerUser on SeekerUser.Id = Leave.SeekerUserId  
Left join LeaveType on LeaveType.Id = Leave.LeaveTypeId
WHERE WorkFlowStatusId = (select Id from WorkFlowStatus where [Name]='Pending') AND Leave.AcademicYearId = @AcademicYearId AND Leave.BranchId = @BranchId AND Leave.IsDeleted = 0 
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
WHERE AssigneeUserId = @UserId AND AssigneeUserId = @UserId AND WorkFlowStatusId = (select Id from WorkFlowStatus where [Name] = 'To Do') AND Task.BranchId = @BranchId AND Task.IsDeleted = 0

-- #################################### Complaint ############################################
SELECT TOP(10) Complaint.*,'Complaint' as TableModule,
ComplaintAgainst.FirstName + ComplaintAgainst.LastName as ComplaintAgainstName,
ComplaintTo.FirstName + ComplaintTo.LastName as ComplaintToName,
ComplaintBy.FirstName + ComplaintBy.LastName as ComplaintByName
FROM Complaint
Left join [User] as ComplaintAgainst on ComplaintAgainst.Id = Complaint.ComplaintAgainstUserId 
Left join [User] as ComplaintTo on ComplaintTo.Id = Complaint.ComplaintToUserId 
Left join [User] as ComplaintBy on ComplaintBy.Id = Complaint.ComplaintByUserId 
WHERE Complaint.ComplaintAgainstUserId  != @UserId AND Complaint.BranchId = @BranchId AND Complaint.IsDeleted = 0 
END



IF(@UserRoleId IN (6))
BEGIN  

-- #################################### User Counts ############################################
SELECT TOP(20) NoticeBoard.*,'NoticeBoard' as TableModule, Class.[Name] as ClassName, Section.[Name] as SectionName FROM NoticeBoard
Left Join Class on Class.Id = NoticeBoard.ClassId
Left Join Section on Section.Id = NoticeBoard.SectionId
WHERE NoticeBoard.ClassId IN (Select ClassId from FacultyClassMapping where FacultyId = @EntityId) AND NoticeBoard.BranchId = @BranchId AND NoticeBoard.IsDeleted = 0 

-- #################################### Pending Leave Applications(10)  #################################
Select TOP(10) Leave.*,'PendingLeave' as TableModule,
SeekerUser.FirstName + SeekerUser.LastName as SeekerUserName,
LeaveType.[Name] as LeaveTypeName
from Leave
Left join [User] as SeekerUser on SeekerUser.Id = Leave.SeekerUserId
Left join LeaveType on LeaveType.Id = Leave.LeaveTypeId
WHERE Leave.BranchId = @BranchId AND Leave.IsDeleted = 0 AND SeekerUserId = @UserId

-- #################################### Absent Students(today) ########################################
Select TOP(20) 'AbsentStudent' as TableModule, ad.Id,usrAtt.Status,ad.[Date],sd.FirstName,sd.LastName,cl.[Name] as ClassName,se.[Name] as SectionName,su.[Name] as SubjectName,loc.[Name] as LocationName from AttendanceUserStatusMapping as usrAtt
Left Join Attendance as ad on ad.Id = usrAtt.AttendanceId
Left join [User] as sd on sd.Id = usrAtt.UserId
Left join Class as cl on cl.Id = ad.ClassId
Left join Section as se on se.Id = ad.SectionId
Left join [Subject] as su on su.Id = ad.SubjectId
Left join [Location] as loc on loc.Id = ad.LocationId
WHERE sd.UserRoleId = 7 AND usrAtt.BranchId = @BranchId AND usrAtt.AcademicYearId = @AcademicYearId AND usrAtt.IsDeleted = 0 AND usrAtt.Status = 4 AND 1 = (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()) / 365.25)) - (FLOOR(DATEDIFF(dd,ad.[Date],GETDATE()-1) / 365.25))


-- #################################### Syllabus ########################################
Select Syllabus.*,'Syllabus' as TableModule, 
Class.[Name] as ClassName, 
[Subject].[Name] as SubjectName
from Syllabus 
Left Join Class on Class.Id = Syllabus.ClassId
Left Join [Subject] on [Subject].Id = Syllabus.SubjectId
Where Syllabus.ClassId IN (Select ClassId from FacultyClassMapping where FacultyId = @EntityId) And SubjectId IN (Select ClassId from FacultySubjectMapping where FacultyId = @EntityId) ANd Syllabus.IsDeleted = 0 ANd Syllabus.BranchId = @BranchId

-- #################################### Study Material(Upto 10) ########################################
Select TOP(10)*,'StudyMaterial' as TableModule from StudyMaterial WHERE IsDeleted = 0 ANd BranchId = @BranchId 

-- ############################ Submitted Assignment(Which didn't reviewed) ###########################
-- Select TOP(10)*,'StudentAssignment' as TableModule from AssignmentSubmission Where AssignmentId in (Select Id from Assignment Where IsDeleted = 0 AND ClassId IN (Select ClassId from FacultyClassMapping where FacultyId = @EntityId) And SubjectId IN (Select ClassId from FacultySubjectMapping where FacultyId = @EntityId)) AND IsNewSubmission = 1 

END



IF(@UserRoleId IN (7))
BEGIN 
	
-- #################################### User Counts ############################################
SELECT TOP(20) NoticeBoard.*,'NoticeBoard' as TableModule, Class.[Name] as ClassName, Section.[Name] as SectionName FROM NoticeBoard
Left Join Class on Class.Id = NoticeBoard.ClassId
Left Join Section on Section.Id = NoticeBoard.SectionId
WHERE NoticeBoard.BranchId = @BranchId AND NoticeBoard.IsDeleted = 0
-- WHERE ClassId = (Select ClassId from StudentAcademicYearMapping where StudentId = @EntityId AND [AcademicYearId] = @AcademicYearId) AND SectionId = (Select SectionId from StudentYearMapping where StudentId = @EntityId AND [Year] = @AcademicYearId) AND NoticeBoard.BranchId = @BranchId AND NoticeBoard.IsDeleted = 0 

-- ################################ Attendance of Stud(Last 20 records) #################################
-- Select TOP(20) ad.Id,'Attendance' as TableModule,ad.Present,ad.ClassId,ad.SectionId,ad.[Date],sd.FirstName,sd.MiddleName,sd.LastName,cl.[Name] as ClassName,se.[Name] as SectionName from Attandance as ad
-- Left join Student as sd on sd.Id = ad.StudentId
-- Left join Class as cl on cl.Id = ad.ClassId
-- Left join Section as se on se.Id = ad.SectionId
-- WHERE ad.BranchId = @BranchId AND ad.IsDeleted = 0 AND StudentId = @EntityId 

-- #################################### Pending Leave Applications(10)  #################################
-- Select TOP(10) Leave.*,'PendingLeave' as TableModule, 
-- SeekerUser.FirstName + SeekerUser.LastName as SeekerUserName ,
-- LeaveType.[Name] as LeaveTypeName
-- from Leave
-- Left join [User] as SeekerUser on SeekerUser.Id = Leave.SeekerUserId  
-- Left join LeaveType on LeaveType.Id = Leave.LeaveTypeId
-- WHERE Leave.BranchId = @BranchId AND Leave.IsDeleted = 0 AND SeekerUserId = @UserId 

-- #################################### Syllabus ########################################
-- Select Syllabus.*,'Syllabus' as TableModule, 
-- Class.[Name] as ClassName, 
-- [Subject].[Name] as SubjectName
-- from Syllabus 
-- Left Join Class on Class.Id = Syllabus.ClassId
-- Left Join [Subject] on [Subject].Id = Syllabus.SubjectId
-- Where ClassId = (Select ClassId from StudentYearMapping where StudentId = @EntityId AND [Year] = @AcademicYearId) ANd Syllabus.IsDeleted = 0 ANd Syllabus.BranchId = @BranchId

-- #################################### Study Material(Upto 10) ########################################
-- Select TOP(10)*,'StudyMaterial' as TableModule from StudyMaterial WHERE IsDeleted = 0 ANd BranchId = @BranchId 

-- ############################ Pending Assignment(Which didn't submitted) ###########################
-- Select TOP(10) Assignment.*,'Assingment' as TableModule, 
-- [Subject].[Name] as SubjectName,
-- AssignmentCategory.[Name] as CategoryName
-- from Assignment
-- Left join [Subject] on [Subject].Id = Assignment.SubjectId
-- Left join AssignmentCategory on AssignmentCategory.Id = Assignment.CategoryId
-- Where Assignment.Id not in (Select AssignmentId from AssignmentSubmission Where StudentId = @EntityId) AND Assignment.IsDeleted = 0 AND  Assignment.ClassId = (Select ClassId from StudentYearMapping where StudentId = @EntityId AND [Year] = @AcademicYearId) 

END



END



