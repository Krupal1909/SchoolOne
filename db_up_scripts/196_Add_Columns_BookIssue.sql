SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Table BookIssue - Add Column ReturnDate, IsReturned
ALTER TABLE [dbo].[BookIssue] 
ADD [ReturnDate] [date] NULL,
[IsReturned] [bit] NOT NULL DEFAULT 0;
