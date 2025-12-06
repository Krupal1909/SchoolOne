SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column FeesType in Fees
ALTER TABLE [dbo].[Fees] ADD FeesType [int] null CHECK (FeesType IN (1,2,3));

-- Add Column FeesType in FeesStudentMapping
ALTER TABLE [dbo].[FeesStudentMapping] ADD FeesType [int] null CHECK (FeesType IN (1,2,3));
