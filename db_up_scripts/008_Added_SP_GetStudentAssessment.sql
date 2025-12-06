CREATE OR ALTER PROCEDURE [dbo].[SP_GetStudentAssessment]
@BranchId INT,
@CurrentPeriodFrom DATE,
@CurrentPeriodTo DATE,
@PreviousPeriodFrom DATE,
@PreviousPeriodTo DATE,
@LocationIds NVARCHAR(MAX)=null,
@ClassIds NVARCHAR(MAX)=null,
@SectionIds NVARCHAR(MAX)=null,
@SubjectIds NVARCHAR(MAX)=null,
@StudentIds NVARCHAR(MAX)=null
AS
BEGIN
SET NOCOUNT ON;


-- CREATE TABLE #StudentIds(StudentId INT  NOT NULL)

-- IF(@StudentIds is not null)
-- 	BEGIN  
-- 		INSERT INTO #StudentIds
-- 		SELECT * from dbo.Fn_SplitInts(@StudentIds, ',')       
-- 	END
-- ELSE IF(@LocationIds is not null)
-- 	BEGIN  
-- 		INSERT INTO #StudentIds
-- 		SELECT Id FROM StudentDetails where LocationId IN (SELECT * from dbo.Fn_SplitInts(@LocationIds, ','))       
-- 	END
-- ELSE
-- 	BEGIN  
-- 		INSERT INTO #StudentIds
-- 		SELECT Id FROM StudentDetails
-- 	END

-- #################################### Exam Marks ######################################
-- SELECT em.*,'ExamMark' as TableModule,StudentDetails.FirstName+' '+StudentDetails.LastName as StudentName,StudentDetails.SchoolName as StudentSchool, SubjectDetails.[Name] as SubjectName ,Exam.[Date] FROM ExamMark as em
-- RIGHT JOIN Exam on Exam.Id = em.ExamId
-- LEFT JOIN StudentDetails on StudentDetails.Id = em.StudentId
-- LEFT JOIN SubjectDetails on SubjectDetails.Id = em.SubjectId
-- WHERE((Exam.[Date] >= @CurrentPeriodFrom AND Exam.[Date]  <= @CurrentPeriodTo) OR (Exam.[Date] >= @PreviousPeriodFrom AND Exam.[Date]  <= @PreviousPeriodTo)) AND em.StudentId IN (Select * from #StudentIds) 
-- AND (@ClassIds is null or em.ClassId in (SELECT * from dbo.Fn_SplitInts(@ClassIds, ',')))
-- AND (@SectionIds is null or em.SectionId in (SELECT * from dbo.Fn_SplitInts(@SectionIds, ',')))
-- AND (@SubjectIds is null or em.SubjectId in (SELECT * from dbo.Fn_SplitInts(@SubjectIds, ',')))
-- AND em.BranchId = @BranchId


-- #################################### Assignment ######################################
-- SELECT asssub.*,SubmittedOn as [Date],'Assignment' as TableModule,StudentDetails.FirstName+' '+StudentDetails.LastName as StudentName, StudentDetails.SchoolName as StudentSchool, StudentDetails.SchoolName as StudentSchool, SubjectDetails.[Name] as SubjectName FROM AssignmentSubmission as asssub
-- RIGHT JOIN Assignment on Assignment.Id = asssub.AssignmentId
-- LEFT JOIN StudentDetails on StudentDetails.Id = asssub.StudentId
-- LEFT JOIN SubjectDetails on SubjectDetails.Id = asssub.SubjectId
-- WHERE((SubmittedOn >= @CurrentPeriodFrom AND SubmittedOn  <= @CurrentPeriodTo) OR (SubmittedOn >= @PreviousPeriodFrom AND SubmittedOn  <= @PreviousPeriodTo)) AND asssub.StudentId IN (Select * from #StudentIds) 
-- AND (@ClassIds is null or asssub.ClassId in (SELECT * from dbo.Fn_SplitInts(@ClassIds, ',')))
-- AND (@SectionIds is null or asssub.SectionId in (SELECT * from dbo.Fn_SplitInts(@SectionIds, ',')))
-- AND (@SubjectIds is null or asssub.SubjectId in (SELECT * from dbo.Fn_SplitInts(@SubjectIds, ',')))
-- AND asssub.BranchId = @BranchId


-- #################################### Attendance ######################################
-- SELECT *,'Attendance' as TableModule,StudentDetails.FirstName+' '+StudentDetails.LastName as StudentName,SubjectDetails.[Name] as SubjectName FROM AttandanceDetails as atte
-- LEFT JOIN StudentDetails on StudentDetails.Id = atte.StudentId
-- LEFT JOIN SubjectDetails on SubjectDetails.Id = atte.SubjectId
-- WHERE(([Date] >= @CurrentPeriodFrom AND [Date]  <= @CurrentPeriodTo) OR ([Date] >= @PreviousPeriodFrom AND [Date]  <= @PreviousPeriodTo)) AND atte.StudentId IN (Select * from #StudentIds) 
-- AND (@ClassIds is null or atte.ClassId in (SELECT * from dbo.Fn_SplitInts(@ClassIds, ',')))
-- AND (@SectionIds is null or atte.SectionId in (SELECT * from dbo.Fn_SplitInts(@SectionIds, ',')))
-- AND (@SubjectIds is null or atte.SubjectId in (SELECT * from dbo.Fn_SplitInts(@SubjectIds, ',')))
-- AND atte.BranchId = @BranchId

END








