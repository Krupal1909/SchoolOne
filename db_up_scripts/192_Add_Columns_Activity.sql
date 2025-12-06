SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column Activity
ALTER TABLE [dbo].[Activity] ADD
	[UserIdsJSON] [nvarchar](max) NULL,
	[UserRoleIdsJSON] [nvarchar](max) NULL,
	[ClassIdsJSON] [nvarchar](max) NULL,
	[SectionIdsJSON] [nvarchar](max) NULL,
	[Status] [int] NOT NULL DEFAULT 1,
	[Title] [nvarchar](max) NULL, CONSTRAINT CHECK_Activity_Status CHECK (Status IN (1,2,3));