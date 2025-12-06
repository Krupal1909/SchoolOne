SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Support Table

ALTER TABLE [dbo].[Support] ALTER COLUMN [Remarks] [nvarchar](max) NULL;
ALTER TABLE [dbo].[Support] ALTER COLUMN [Status] [int] NULL;