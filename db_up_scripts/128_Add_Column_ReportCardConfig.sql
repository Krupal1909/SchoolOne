SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column ShowAllExam  in ReportCardConfig


ALTER TABLE [dbo].[ReportCardConfig]
ADD ShowAllExam [bit] NOT NULL DEFAULT 1;

