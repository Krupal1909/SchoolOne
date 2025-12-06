SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column CollectionDate in FeesStudentMapping

ALTER TABLE [dbo].[FeesStudentMapping]
ADD CollectionDate [date] NULL;

