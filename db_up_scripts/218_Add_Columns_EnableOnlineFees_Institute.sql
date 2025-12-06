SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column  in Institute

ALTER TABLE [dbo].[Institute] ADD [EnableOnlineFees] [bit] NOT NULL DEFAULT 0;