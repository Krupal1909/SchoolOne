SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[User] 
ADD [ContactNumberPrivacy] [bit] NOT NULL default 0,
[BirthDatePrivacy] [bit] NOT NULL default 0;