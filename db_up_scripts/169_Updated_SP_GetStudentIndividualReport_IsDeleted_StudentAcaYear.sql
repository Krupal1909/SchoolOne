CREATE OR ALTER PROCEDURE [dbo].[SP_GetStudentIndividualAssessment]
@BranchId INT,
@AcademicYearId INT,
@CurrentPeriodFrom DATE,
@CurrentPeriodTo DATE,
@PreviousPeriodFrom DATE,
@PreviousPeriodTo DATE,
@BoardIds NVARCHAR(MAX)=null,
@ClassId INT,
@SubjectIds NVARCHAR(MAX)=null,
@StudentAcademicYearMappingId INT
AS
BEGIN
SET NOCOUNT ON;


-- #################################### Get Students ######################################
-- get class's section
CREATE TABLE #ClassSectionIds(SectionId INT  NOT NULL)
INSERT INTO #ClassSectionIds
SELECT SectionId FROM ClassSectionMapping as csm
where ClassId = @ClassId

-- get class's subject
CREATE TABLE #ClassSubjectIds(SubjectId INT  NOT NULL)
INSERT INTO #ClassSubjectIds
SELECT SubjectId FROM ClassSubjectMapping as csm
where ClassId = @ClassId

-- get student's section
CREATE TABLE #StudentSectionAcaYearIds(StudentAcademicYearMappingId INT  NOT NULL)
INSERT INTO #StudentSectionAcaYearIds
SELECT StudentAcademicYearMappingId FROM StudentAcademicYearSectionMapping as stSub
where SectionId IN (Select SectionId from #ClassSectionIds)

-- get student's subject
CREATE TABLE #StudentSubjectAcaYearIds(StudentAcademicYearMappingId INT  NOT NULL)
INSERT INTO #StudentSubjectAcaYearIds
SELECT StudentAcademicYearMappingId FROM StudentAcademicYearSubjectMapping 
where SubjectId IN (SELECT * from dbo.Fn_SplitInts(@SubjectIds, ','))
-- where SubjectId IN (Select SubjectId from #ClassSubjectIds)

-- set student ids
CREATE TABLE #StudentAcademicYearMappingIds(StudentAcademicYearMappingId INT  NOT NULL)
INSERT INTO #StudentAcademicYearMappingIds
SELECT sym.Id FROM StudentAcademicYearMapping as sym
INNER JOIN Student as s 
    on sym.StudentId = s.Id AND sym.IsDeleted = 0 AND sym.IsActive = 1 and s.IsDeleted = 0 AND s.BoardId IN (SELECT * from dbo.Fn_SplitInts(@BoardIds, ','))
where sym.AcademicYearId = @AcademicYearId AND s.BranchId = @BranchId AND sym.ClassId = @ClassId 
AND sym.Id in (select StudentAcademicYearMappingId from #StudentSectionAcaYearIds)
AND sym.Id in (select StudentAcademicYearMappingId from #StudentSubjectAcaYearIds)
	

-- #################################### Exam Marks ######################################
-- get exam ids by board
CREATE TABLE #ExamIdsByBoard (ExamId INT  NOT NULL)
INSERT INTO #ExamIdsByBoard
SELECT ExamId FROM ExamBoardMapping WHERE BoardId in (SELECT * from dbo.Fn_SplitInts(@BoardIds, ','))

-- get exam ids by section
CREATE TABLE #ExamIdsBySection (ExamId INT  NOT NULL)
INSERT INTO #ExamIdsBySection
SELECT ExamId FROM ExamSectionMapping WHERE SectionId in (Select SectionId from #ClassSectionIds)

SELECT emSub.*,'ExamMark' as TableModule, [s].FirstName +' '+ ISNULL([s].LastName,'')   as 'StudentName', [s].EnrolmentNo  as 'EnrolmentNo',[s].CreatedOn as 'StudentCreatedOn',[sch].[Name]  as 'SchoolName', sym.Id as "StudentAcademicYearMappingId" , 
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
-- AND emSub.SubjectId in (Select SubjectId from #ClassSubjectIds)
AND emSub.SubjectId in (SELECT * from dbo.Fn_SplitInts(@SubjectIds, ','))
AND Exam.Id in (select ExamId from #ExamIdsByBoard)
AND Exam.Id in (select ExamId from #ExamIdsBySection)
AND Exam.BranchId = @BranchId
AND Exam.IsDeleted = 0
AND Exam.AcademicYearId = @AcademicYearId
AND em.WorkFlowStatusId is not NULL


-- #################################### Assignment ######################################
-- get assignment ids by board
CREATE TABLE #AssignmentIdsByBoard (AssignmentId INT  NOT NULL)
INSERT INTO #AssignmentIdsByBoard
SELECT AssignmentId FROM AssignmentBoardMapping WHERE BoardId in (SELECT * from dbo.Fn_SplitInts(@BoardIds, ','))

-- get assignment ids by section
CREATE TABLE #AssignmentIdsBySection (AssignmentId INT  NOT NULL)
INSERT INTO #AssignmentIdsBySection
SELECT AssignmentId FROM AssignmentSectionMapping WHERE SectionId in (Select SectionId from #ClassSectionIds)


SELECT assSub.*,'Assignment' as TableModule, [s].FirstName  +' '+ ISNULL([s].LastName,'')as 'StudentName', [s].EnrolmentNo  as 'EnrolmentNo',[s].CreatedOn as 'StudentCreatedOn',sym.Id as "StudentAcademicYearMappingId", 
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
AND Assignment.SubjectId in (SELECT * from dbo.Fn_SplitInts(@SubjectIds, ','))
-- AND Assignment.SubjectId in (Select SubjectId from #ClassSubjectIds)
AND Assignment.Id in (select AssignmentId from #AssignmentIdsBySection)
AND Assignment.Id in (select AssignmentId from #AssignmentIdsByBoard)
AND Assignment.BranchId = @BranchId
AND Assignment.AcademicYearId = @AcademicYearId
AND assSub.WorkFlowStatusId is not NULL
AND assSub.IsPublish = 1
AND Assignment.IsDeleted = 0


-- #################################### Attendance ######################################
-- get attendace ids by board
CREATE TABLE #AttendanceIdsByBoard (AttendanceId INT  NOT NULL)
INSERT INTO #AttendanceIdsByBoard
SELECT AttendanceId FROM AttendanceBoardMapping WHERE BoardId in (SELECT * from dbo.Fn_SplitInts(@BoardIds, ','))

-- get user ids by academic year mapping
CREATE TABLE #UserIdsByStudentAcademicYearMapping (UserId INT  NOT NULL, StudentAcademicYearMappingId INT  NOT NULL, EnrolmentNo NVARCHAR(250)  NULL,StudentCreatedOn datetime2(7)  NULL, SchoolName NVARCHAR(250)  NULL)
INSERT INTO #UserIdsByStudentAcademicYearMapping
SELECT UserId,sym.Id, s.EnrolmentNo,s.CreatedOn as StudentCreatedOn,[sch].[Name] as SchoolName FROM StudentAcademicYearMapping as sym
INNER JOIN Student as s on s.Id = sym.StudentId
LEFT JOIN School as sch on sch.Id = s.SchoolId
WHERE sym.Id in (select StudentAcademicYearMappingId FROM #StudentAcademicYearMappingIds)

SELECT usrAtt.*,'Attendance' as TableModule, [User].FirstName +' '+ ISNULL([User].LastName,'') as 'StudentName', 
[Subject].Id as "SubjectId", [Subject].[Name] as "SubjectName",
sym.StudentAcademicYearMappingId as "StudentAcademicYearMappingId", [sym].EnrolmentNo  as 'EnrolmentNo',[sym].StudentCreatedOn as 'StudentCreatedOn',[sym].[SchoolName]  as 'SchoolName', Attendance.Date as "Date" FROM AttendanceUserStatusMapping as usrAtt
INNER JOIN [User] on [User].Id = usrAtt.UserId
INNER JOIN Attendance on Attendance.Id = usrAtt.AttendanceId
INNER JOIN [Subject] on [Subject].Id = Attendance.SubjectId
LEFT JOIN #UserIdsByStudentAcademicYearMapping as sym on sym.UserId = usrAtt.UserId
WHERE((Attendance.[Date] >= @CurrentPeriodFrom AND Attendance.[Date]  <= @CurrentPeriodTo) OR 
(Attendance.[Date] >= @PreviousPeriodFrom AND Attendance.[Date]  <= @PreviousPeriodTo))
AND usrAtt.UserId in (select UserId FROM #UserIdsByStudentAcademicYearMapping)
AND Attendance.ClassId  = @ClassId
AND Attendance.SubjectId in (SELECT * from dbo.Fn_SplitInts(@SubjectIds, ','))
-- AND Attendance.SubjectId in (Select SubjectId from #ClassSubjectIds)
AND Attendance.SectionId in (Select SectionId from #ClassSectionIds)
AND Attendance.Id in (select AttendanceId from #AttendanceIdsByBoard)
AND usrAtt.BranchId = @BranchId
AND usrAtt.AcademicYearId = @AcademicYearId
AND usrAtt.AttendanceStatusId is not NULL
-- AND usrAtt.Status is not NULL
-- AND usrAtt.Status != 5
AND usrAtt.IsDeleted = 0

END
