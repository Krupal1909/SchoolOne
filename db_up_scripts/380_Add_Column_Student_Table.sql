SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Student] 
ADD [StudentNameAsAadhaarName] [nvarchar](255) NULL,
[MotherAadhaarNo] [nvarchar](255) NULL,
[FatherAadhaarNo] [nvarchar](255) NULL,
[PENNumber] [nvarchar](255) NULL;

ALTER TABLE Student DROP COLUMN [SiblingDetails];






