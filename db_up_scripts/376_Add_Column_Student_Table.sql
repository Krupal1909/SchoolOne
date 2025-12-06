SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Student] 
ADD [UIDNumber] [nvarchar](255) NULL,
[PermanentAddress] [nvarchar](max) NULL,
[AlternateContactNumber] [nvarchar](255) NULL,
[SiblingDetails] [nvarchar](255) NULL,
[PlaceOfBirth] [nvarchar](255) NULL,
[GRNumber] [nvarchar](255) NULL,
[FatherContactNumberOffice] [nvarchar](255) NULL,
[MotherContactNumberOffice] [nvarchar](255) NULL,
[FatherPhotograph] [nvarchar](max) NULL,
[MotherPhotograph] [nvarchar](max) NULL;








