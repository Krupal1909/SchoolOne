SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- UserDocumentType Table

ALTER TABLE [dbo].[UserDocumentType] ADD [IsSystemDefault] [bit] NOT NULL default 0;


-- DocumentCategory Table

ALTER TABLE [dbo].[DocumentCategory] 
ADD [IsSystemDefault] [bit] NOT NULL default 0,
[IsHidden] [bit] NOT NULL default 0;

