CREATE OR ALTER PROCEDURE [dbo].[SP_GetStudentReportCardData]
@BranchId INT,
@AcademicYearId INT,
@ReportCardConfigId INT
AS
BEGIN
SET NOCOUNT ON;

-- #################################### Get Report Card Config Data #######################
Select Title, LocationId, BoardId, ClassId, InternalCount, IsPracticalOfInternal, IsHalfYearly, IsPracticalOfHalfYearly, IsYearlyExam, IsPracticalOfYearly,
DeclarationDate, ReopenDate, ShowGradeAndMarks, ShowAllExam, ShowPercentage, ShowRank, ShowDivision, ShowDistinction, BackgroundURL, ShowSystemHeaderFooter
into #ReportCardConfig 
from ReportCardConfig where Id = @ReportCardConfigId
select *, 'ReportCardConfig' as TableModule from #ReportCardConfig
-- #################################### Get Report Card Config Sections #######################
Select SectionId 
into #ReportCardConfigSection 
from ReportCardConfigSection where ReportCardConfigId = @ReportCardConfigId
select *, 'ReportCardConfigSection' as TableModule  from #ReportCardConfigSection

-- #################################### Get Report Card Config Exam Type #######################
Select Id, ExamType, ExamNo, CustomColumnName 
into #ReportCardConfigExamType 
from ReportCardConfigExamType where ReportCardConfigId = @ReportCardConfigId
select *, 'ReportCardConfigExamType' as TableModule from #ReportCardConfigExamType

-- #################################### Get Report Card Config Exam  #######################
Select ReportCardConfigExamTypeId, SubjectId, ExamId, TotalMarks, PracticalExamId, PracticalTotalMarks, IsPractical
into #ReportCardConfigExam 
from ReportCardConfigExam where ReportCardConfigExamTypeId in (select Id from #ReportCardConfigExamType)
select *, 'ReportCardConfigExam' as TableModule from #ReportCardConfigExam

-- #################################### Get Report Card Config Exam Percentage#######################
Select ReportCardConfigExamTypeIds, CalculationType, Percentage
into #ReportCardConfigExamPercentage 
from ReportCardConfigExamPercentage where ReportCardConfigId = @ReportCardConfigId
select *, 'ReportCardConfigExamPercentage' as TableModule from #ReportCardConfigExamPercentage


-- #################################### Exam Marks ######################################
SELECT emSub.*,em.ExamId as 'ExamId','ExamMark' as TableModule,em.StudentYearMappingId as 'StudentYearMappingId',cl.[Name] as 'ClassName',
[up].BirthDate,[up].UserProfileImage, [s].FirstName as 'FirstName', [s].LastName as 'LastName', [up].MiddleName as 'MiddleName', [s].FatherName,
[s].MotherName,[s].RollNo, [s].SchoolSrNo  as 'SchoolSrNo', [s].CreatedOn as 'StudentCreatedOn',[sch].[Name]  as 'SchoolName',
sym.Id as "StudentAcademicYearMappingId", [sub].[Name] as 'SubjectName', Exam.Date, examSub.TotalMarks, sym.TotalDays as 'TotalDays',
sym.PresentDays as 'PresentDays', [s].DateOfAdmission as 'DateOfAdmission', sub.SubjectPreference as SubjectPreference FROM 
ExamMarkSubjectMapping as emSub
INNER JOIN ExamMark as em on em.Id = emSub.ExamMarkId
INNER JOIN [Subject] as sub on sub.Id = emSub.SubjectId
INNER JOIN StudentAcademicYearMapping as sym on sym.Id = em.StudentYearMappingId
INNER JOIN Student as s on sym.StudentId = s.Id
INNER JOIN UserProfile as up on s.UserProfileId = up.Id
LEFT JOIN School as sch on sch.Id = s.SchoolId
INNER JOIN Exam on Exam.Id = em.ExamId
LEFT JOIN Class as cl on cl.Id = Exam.ClassId
INNER JOIN ExamSubjectMapping as examSub on examSub.Id = emSub.ExamSubjectMappingId
AND Exam.ClassId in (select ClassId from #ReportCardConfig)
AND sym.IsActive = 1
AND sym.IsDeleted = 0
AND s.IsDeleted = 0
AND sym.Id in (
    select StudentAcademicYearMappingId from StudentAcademicYearSectionMapping as saysm2 
    inner join StudentAcademicYearMapping as saym2 on saysm2.StudentAcademicYearMappingId = saym2.Id 
    inner join Student as stu2 on saym2.StudentId = stu2.Id 
    where saym2.LocationId in (select LocationId from #ReportCardConfig) 
    AND saym2.ClassId in (select ClassId from #ReportCardConfig) and AcademicYearId = @AcademicYearId
    and saysm2.SectionId in (select SectionId from #ReportCardConfigSection)
    and stu2.BoardId in (select BoardId from #ReportCardConfig)
    and stu2.BranchId = @BranchId )
AND Exam.LocationId in (select LocationId from #ReportCardConfig)
AND (Exam.Id in (select ExamId from #ReportCardConfigExam) OR Exam.Id in (select PracticalExamId from #ReportCardConfigExam))
AND emSub.SubjectId in (SELECT SubjectId from #ReportCardConfigExam)
AND Exam.BranchId = @BranchId
AND Exam.IsDeleted = 0
AND Exam.AcademicYearId = @AcademicYearId
AND em.WorkFlowStatusId is not NULL

END