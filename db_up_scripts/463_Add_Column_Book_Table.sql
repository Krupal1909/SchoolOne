SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column TotalCopies in Book

ALTER TABLE [dbo].[Book] ADD [TotalCopies] [int] NULL;