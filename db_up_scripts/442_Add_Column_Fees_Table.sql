SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column ForStudent in Fees

ALTER TABLE [dbo].[Fees] ADD ForStudent [int] NOT NULL default 1;
