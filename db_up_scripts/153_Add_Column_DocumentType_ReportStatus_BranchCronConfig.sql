SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column DocumentType and ReportStatus in BranchCronConfig

ALTER TABLE [dbo].[BranchCronConfig]
ADD DocumentType [int] NOT NULL DEFAULT 1 CHECK (DocumentType IN (1,2));

ALTER TABLE [dbo].[BranchCronConfig]
ADD ReportStatus [int] NOT NULL DEFAULT 1 CHECK (ReportStatus IN (1,2));

