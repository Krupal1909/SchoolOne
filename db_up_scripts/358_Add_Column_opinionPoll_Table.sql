SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[OpinionPoll] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[OpinionPoll]  WITH CHECK ADD CONSTRAINT [FK_OpinionPoll_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

