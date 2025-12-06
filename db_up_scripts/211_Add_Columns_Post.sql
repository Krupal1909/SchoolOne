SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Table Post - Add Column  AcademicYearId, BranchId 
ALTER TABLE [dbo].[Post] 
ADD [AcademicYearId] [int] NULL,
    [BranchId] [int] NULL;
    
ALTER TABLE [dbo].[Post] WITH CHECK ADD CONSTRAINT [FK_Post_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[Post] WITH CHECK ADD CONSTRAINT [FK_Post_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);