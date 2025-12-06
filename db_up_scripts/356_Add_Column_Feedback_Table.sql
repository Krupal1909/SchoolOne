SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Feedback] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[Feedback]  WITH CHECK ADD CONSTRAINT [FK_Feedback_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

