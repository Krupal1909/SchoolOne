SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

EXEC sp_rename 'dbo.OpinionPoll.startDate', 'StartDate', 'COLUMN';
EXEC sp_rename 'dbo.OpinionPoll.endDate', 'EndDate', 'COLUMN';


