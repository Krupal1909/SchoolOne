SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column CreatedAt in Assignment

ALTER TABLE [dbo].[Assignment] ADD [CreatedAt] [datetime2](7) NULL;