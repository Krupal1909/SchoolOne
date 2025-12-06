SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column ShowPercentage in ReportCardConfig

ALTER TABLE [dbo].[ReportCardConfig]
ADD ShowPercentage [bit] NOT NULL DEFAULT 1;

-- Add Column ShowRank in ReportCardConfig

ALTER TABLE [dbo].[ReportCardConfig]
ADD ShowRank [bit] NOT NULL DEFAULT 1;

-- Add Column ShowDivision in ReportCardConfig

ALTER TABLE [dbo].[ReportCardConfig]
ADD ShowDivision [bit] NOT NULL DEFAULT 1;

-- Add Column ShowDistinction in ReportCardConfig

ALTER TABLE [dbo].[ReportCardConfig]
ADD ShowDistinction [int] NOT NULL DEFAULT(1);

