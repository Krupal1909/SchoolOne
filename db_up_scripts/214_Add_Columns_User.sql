SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Table User - Add Column  FirebaseToken 
ALTER TABLE [dbo].[User] 
ADD [FirebaseToken] [nvarchar](max) NULL;