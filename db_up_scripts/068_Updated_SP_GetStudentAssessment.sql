CREATE OR ALTER PROCEDURE [dbo].[SP_GetStudentIndividualAssessment]
@BranchId INT,
@AcademicYearId INT,
@CurrentPeriodFrom DATE,
@CurrentPeriodTo DATE,
@PreviousPeriodFrom DATE,
@PreviousPeriodTo DATE,
@BoardIds NVARCHAR(MAX)=null,
@ClassId INT,
@StudentAcademicYearMappingId INT
AS
BEGIN
SET NOCOUNT ON;


-- #################################### Get Students ######################################
-- get student's subject
CREATE TABLE #StudentSubjectAcaYearMappingData(StudentAcademicYearMappingId INT  NOT NULL,SubjectId INT  NOT NULL)
INSERT INTO #StudentSubjectAcaYearMappingData
SELECT StudentAcademicYearMappingId, SubjectId FROM StudentAcademicYearSubjectMapping as stSub
where StudentAcademicYearMappingId = @StudentAcademicYearMappingId

-- set student ids
CREATE TABLE #StudentAcademicYearMappingIds(StudentAcademicYearMappingId INT  NOT NULL)
INSERT INTO #StudentAcademicYearMappingIds
SELECT sym.Id FROM StudentAcademicYearMapping as sym
INNER JOIN Student as s 
    on sym.StudentId = s.Id AND s.BoardId IN (SELECT * from dbo.Fn_SplitInts(@BoardIds, ','))
where sym.AcademicYearId = @AcademicYearId AND s.BranchId = @BranchId AND sym.ClassId = @ClassId
	

-- #################################### Exam Marks ######################################
-- get exam ids by board
CREATE TABLE #ExamIdsByBoard (ExamId INT  NOT NULL)
INSERT INTO #ExamIdsByBoard
SELECT ExamId FROM ExamBoardMapping WHERE BoardId in (SELECT * from dbo.Fn_SplitInts(@BoardIds, ','))

-- get exam ids by subject
CREATE TABLE #ExamIdsBySubject (ExamId INT  NOT NULL)
INSERT INTO #ExamIdsBySubject
SELECT ExamId FROM ExamSubjectMapping WHERE SubjectId in (SELECT SubjectId from #StudentSubjectAcaYearMappingData)

SELECT emSub.*,'ExamMark' as TableModule, [s].FirstName +' '+ ISNULL([s].LastName,'')   as 'StudentName', [s].EnrolmentNo  as 'EnrolmentNo',[sch].[Name]  as 'SchoolName', sym.Id as "StudentAcademicYearMappingId" , 
[sub].[Name] as 'SubjectName', Exam.Date,Exam.Name as "ExamName", examSub.TotalMarks FROM ExamMarkSubjectMapping as emSub
INNER JOIN ExamMark as em on em.Id = emSub.ExamMarkId
INNER JOIN [Subject] as sub on sub.Id = emSub.SubjectId
INNER JOIN StudentAcademicYearMapping as sym on sym.Id = em.StudentYearMappingId
INNER JOIN Student as s on sym.StudentId = s.Id
LEFT JOIN School as sch on sch.Id = s.SchoolId
INNER JOIN Exam on Exam.Id = em.ExamId
INNER JOIN ExamSubjectMapping as examSub on examSub.Id = emSub.ExamSubjectMappingId
WHERE((Exam.[Date] >= @CurrentPeriodFrom AND Exam.[Date]  <= @CurrentPeriodTo) OR 
(Exam.[Date] >= @PreviousPeriodFrom AND Exam.[Date]  <= @PreviousPeriodTo))
AND em.StudentYearMappingId in (select StudentAcademicYearMappingId FROM #StudentAcademicYearMappingIds)
AND Exam.ClassId  = @ClassId
AND emSub.SubjectId in (SELECT SubjectId from #StudentSubjectAcaYearMappingData)
AND Exam.Id in (select ExamId from #ExamIdsByBoard)
AND Exam.BranchId = @BranchId
AND Exam.IsDeleted = 0
AND Exam.AcademicYearId = @AcademicYearId
AND emSub.AchievedMarks is not NULL


-- #################################### Assignment ######################################
-- get assignment ids by board
CREATE TABLE #AssignmentIdsByBoard (AssignmentId INT  NOT NULL)
INSERT INTO #AssignmentIdsByBoard
SELECT AssignmentId FROM AssignmentBoardMapping WHERE BoardId in (SELECT * from dbo.Fn_SplitInts(@BoardIds, ','))

SELECT assSub.*,'Assignment' as TableModule, [s].FirstName  +' '+ ISNULL([s].LastName,'')as 'StudentName', [s].EnrolmentNo  as 'EnrolmentNo',sym.Id as "StudentAcademicYearMappingId", 
Assignment.CreatedOn as "Date",Assignment.Title as "Title", [Subject].Id as "SubjectId", [Subject].[Name] as "SubjectName",[sch].[Name]  as 'SchoolName' FROM AssignmentSubmission as assSub
INNER JOIN StudentAcademicYearMapping as sym on sym.Id = assSub.StudentAcademicYearMappingId
INNER JOIN Student as s on sym.StudentId = s.Id
INNER JOIN Assignment on Assignment.Id = assSub.AssignmentId AND Assignment.IsDeleted = 0
INNER JOIN [Subject] on [Subject].Id = Assignment.SubjectId
LEFT JOIN School as sch on sch.Id = s.SchoolId
WHERE((Assignment.[CreatedOn] >= @CurrentPeriodFrom AND Assignment.[CreatedOn]  <= @CurrentPeriodTo) OR 
(Assignment.[CreatedOn] >= @PreviousPeriodFrom AND Assignment.[CreatedOn]  <= @PreviousPeriodTo))
AND assSub.StudentAcademicYearMappingId in (select StudentAcademicYearMappingId FROM #StudentAcademicYearMappingIds)
AND Assignment.ClassId  = @ClassId
AND Assignment.SubjectId in (SELECT SubjectId from #StudentSubjectAcaYearMappingData)
AND Assignment.Id in (select AssignmentId from #AssignmentIdsByBoard)
AND Assignment.BranchId = @BranchId
AND Assignment.AcademicYearId = @AcademicYearId
AND assSub.WorkFlowStatusId is not NULL
AND assSub.IsPublish = 1


-- #################################### Attendance ######################################
-- get attendace ids by board
CREATE TABLE #AttendanceIdsByBoard (AttendanceId INT  NOT NULL)
INSERT INTO #AttendanceIdsByBoard
SELECT AttendanceId FROM AttendanceBoardMapping WHERE BoardId in (SELECT * from dbo.Fn_SplitInts(@BoardIds, ','))

-- get user ids by academic year mapping
CREATE TABLE #UserIdsByStudentAcademicYearMapping (UserId INT  NOT NULL, StudentAcademicYearMappingId INT  NOT NULL, EnrolmentNo NVARCHAR(250)  NULL, SchoolName NVARCHAR(250)  NULL)
INSERT INTO #UserIdsByStudentAcademicYearMapping
SELECT UserId,sym.Id, s.EnrolmentNo,[sch].[Name] as SchoolName FROM StudentAcademicYearMapping as sym
INNER JOIN Student as s on s.Id = sym.StudentId
LEFT JOIN School as sch on sch.Id = s.SchoolId
WHERE sym.Id in (select StudentAcademicYearMappingId FROM #StudentAcademicYearMappingIds)

SELECT usrAtt.*,'Attendance' as TableModule, [User].FirstName +' '+ ISNULL([User].LastName,'') as 'StudentName', 
[Subject].Id as "SubjectId", [Subject].[Name] as "SubjectName",
sym.StudentAcademicYearMappingId as "StudentAcademicYearMappingId", [sym].EnrolmentNo  as 'EnrolmentNo',[sym].[SchoolName]  as 'SchoolName', Attendance.Date as "Date" FROM AttendanceUserStatusMapping as usrAtt
INNER JOIN [User] on [User].Id = usrAtt.UserId
INNER JOIN Attendance on Attendance.Id = usrAtt.AttendanceId
INNER JOIN [Subject] on [Subject].Id = Attendance.SubjectId
LEFT JOIN #UserIdsByStudentAcademicYearMapping as sym on sym.UserId = usrAtt.UserId
WHERE((Attendance.[Date] >= @CurrentPeriodFrom AND Attendance.[Date]  <= @CurrentPeriodTo) OR 
(Attendance.[Date] >= @PreviousPeriodFrom AND Attendance.[Date]  <= @PreviousPeriodTo))
AND usrAtt.UserId in (select UserId FROM #UserIdsByStudentAcademicYearMapping)
AND Attendance.ClassId  = @ClassId
AND Attendance.SubjectId in (SELECT SubjectId from #StudentSubjectAcaYearMappingData)
AND Attendance.Id in (select AttendanceId from #AttendanceIdsByBoard)
AND usrAtt.BranchId = @BranchId
AND usrAtt.AcademicYearId = @AcademicYearId
AND usrAtt.Status is not NULL
AND usrAtt.IsDeleted = 0

END
