SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column ShowGradeAndMarks  in ReportCardConfig


ALTER TABLE [dbo].[ReportCardConfig]
ADD ShowGradeAndMarks [int] NOT NULL DEFAULT(1);

