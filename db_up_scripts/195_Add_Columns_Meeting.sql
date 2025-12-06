SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Table Meeting - Add Column Date, MeetingAgenda, MeetingTopic, Duration
ALTER TABLE [dbo].[Meeting] 
ADD [Date] [date] NULL,
[MeetingAgenda] [nvarchar](max) NULL,
[MeetingTopic] [nvarchar](max) NULL,
[Duration] [int] NULL;









