SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[StudentAcademicYearMapping] ADD [PromotedAcademicYearId] [int] NULL;

ALTER TABLE [dbo].[StudentAcademicYearMapping] WITH CHECK ADD CONSTRAINT [FK_StudentAcademicYearMapping_AcademicYear_PromotedAcademicYearId] FOREIGN KEY([PromotedAcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);