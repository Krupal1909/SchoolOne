SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- NoticeBoard Table

ALTER TABLE [dbo].[NoticeBoard] 
ADD [SaveAsDraft] [bit] NOT NULL default 0
