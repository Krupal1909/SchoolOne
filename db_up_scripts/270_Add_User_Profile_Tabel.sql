SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- UserProfile Table

ALTER TABLE [dbo].[UserProfile] ADD [Designation] [nvarchar](255) NULL;
ALTER TABLE [dbo].[UserProfile] ADD [Website] [nvarchar](500) NULL;
ALTER TABLE [dbo].[UserProfile] ADD [CompanyName] [nvarchar](255) NULL;
