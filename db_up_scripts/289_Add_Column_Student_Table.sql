SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

ALTER TABLE [dbo].[Student] 
ADD [AcademicBranchId] [int] NULL;


ALTER TABLE [dbo].[Student] WITH CHECK ADD CONSTRAINT [FK_Student_AcademicBranch_AcademicBranchId] FOREIGN KEY([AcademicBranchId])
REFERENCES [dbo].[AcademicBranch] ([Id]);