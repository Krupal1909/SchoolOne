SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column BackgroundURL, ShowSystemHeaderFooter in ReportCardConfig
ALTER TABLE [dbo].[ReportCardConfig] 
ADD [BackgroundURL] [nvarchar](max) NULL,
	[ShowSystemHeaderFooter] [bit] NOT NULL DEFAULT 1;
