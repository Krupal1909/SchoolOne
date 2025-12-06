SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Table Activity - Add Column  DocumentJson2 
ALTER TABLE [dbo].[Activity] 
ADD [DocumentJson2] [nvarchar](max) NULL,
[IsCompleted] [bit] NOT NULL DEFAULT 0;