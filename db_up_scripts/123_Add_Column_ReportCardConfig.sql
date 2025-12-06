SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column DeclarationDate and ReopenDate in ReportCardConfig


ALTER TABLE [dbo].[ReportCardConfig]
ADD DeclarationDate [date] NULL,ReopenDate [date] NULL;

