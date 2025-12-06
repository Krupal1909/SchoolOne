SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Table UserDocument - Add Column Name
ALTER TABLE [dbo].[UserDocument] 
ADD [Name] [nvarchar](255) NULL;
