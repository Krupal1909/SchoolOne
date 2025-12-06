SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column IsNewStudent  in Student

ALTER TABLE [dbo].[Student]
ADD IsNewStudent [bit] NOT NULL DEFAULT 0;


-- Add Column ForNewStudent  in Fees

ALTER TABLE [dbo].[Fees]
ADD ForNewStudent [bit] NOT NULL DEFAULT 0;

