SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- School Authorities Table

ALTER TABLE [dbo].[SchoolAuthorities] ADD [Email] [nvarchar](255) NULL;
ALTER TABLE [dbo].[SchoolAuthorities] ADD [Mobile] [bigint] NULL;
ALTER TABLE [dbo].[SchoolAuthorities] ADD [ProfilePicture] [nvarchar](max) NULL;
ALTER TABLE [dbo].[SchoolAuthorities] ADD [IsPrivate] [bit] NULL;
