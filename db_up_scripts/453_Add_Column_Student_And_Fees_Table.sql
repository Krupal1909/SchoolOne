SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

--Add Column IsActivity in Student 
ALTER TABLE [dbo].[Student] ADD IsActivity [bit] NOT NULL DEFAULT 0;

--Add Column RTEType in Fees 
ALTER TABLE [dbo].[Fees] ADD RTEType [int] NULL;