SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- MonthlyHealthReport,  Table

ALTER TABLE [dbo].[MonthlyStudyReport] ALTER COLUMN [SectionId] [int] NULL;
ALTER TABLE [dbo].[MonthlyHealthReport] ALTER COLUMN [SectionId] [int] NULL;

