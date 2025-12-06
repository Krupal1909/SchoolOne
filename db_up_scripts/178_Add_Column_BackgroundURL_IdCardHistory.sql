SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column BackgroundURL in IdCardHistory
ALTER TABLE [dbo].[IdCardHistory]
ADD [BackgroundURL] [nvarchar](max) NULL; 

ALTER TABLE [dbo].[IdCardHistory] ADD AcademicYearId [int] NULL;

ALTER TABLE [dbo].[IdCardHistory]  WITH CHECK ADD CONSTRAINT [FK_IdCardHistory_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])