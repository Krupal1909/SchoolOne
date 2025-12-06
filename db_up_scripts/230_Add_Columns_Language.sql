SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column  in Language

ALTER TABLE [dbo].[Language] ADD [IsDefault] [bit] NOT NULL default 0;

ALTER TABLE [dbo].[Label] ADD [IsDefault] [bit] NOT NULL default 0;

ALTER TABLE [dbo].[Translation] ADD [IsDefault] [bit] NOT NULL default 0;

