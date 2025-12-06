SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column  in OpinionPoll

ALTER TABLE [dbo].[OpinionPoll] ADD [startDate] [datetime2](7) NULL;
ALTER TABLE [dbo].[OpinionPoll] ADD [endDate] [datetime2](7) NULL;