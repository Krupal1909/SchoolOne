SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Table AppBanner - Add Column  AcademicYearId, BranchId 
ALTER TABLE [dbo].[AppBanner] ADD [AcademicYearId] [int] NULL, [BranchId] [int] NULL;
    
ALTER TABLE [dbo].[AppBanner] WITH CHECK ADD CONSTRAINT [FK_AppBanner_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[AppBanner] WITH CHECK ADD CONSTRAINT [FK_AppBanner_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);