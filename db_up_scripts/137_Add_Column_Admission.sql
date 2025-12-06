SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Admission in ReportCardConfig

ALTER TABLE [dbo].[Admission]
ADD [AcademicYearId] [int] NULL,
    [FormNo] [int] NULL,
    [SchoolSrNo] [int] NULL,
    [DateOfAdmission] [date] NULL,
    [IsRte] BIT NOT NULL DEFAULT 0,
    [House] NVARCHAR(MAX) NULL,
    [ClassId] [int] NULL,
	[ParentMobile] [nvarchar](100) NULL,
    [FatherIncome] [nvarchar](255) NULL,
    [FatherOccupation] [nvarchar](255) NULL,
    [Address] [nvarchar](MAX) NULL,
    [CasteCategoryId] INT NULL,
    [AdharcardNumber] [nvarchar](255) NULL,
    [BhamashahNumber] [nvarchar](255) NULL,
	[GuardianName] [nvarchar](250) NULL,
	[GuardianMobile] [nvarchar](100) NULL,
    [GuardianAddress] [nvarchar](MAX) NULL,
	[GuardianEmail] [nvarchar](255) NULL,
    [PreviousClass] [nvarchar](255) NULL,
    [PreviousSchool] [nvarchar](255) NULL,
    [PreviousSchoolFaculty] [nvarchar](255) NULL,
    [PreviousSchoolMaxMark] [int] NULL,
    [PreviousSchoolObtainedMark] [int] NULL,
    [PreviousSchoolPercentage] NVARCHAR(10) NULL,
	[UserProfileImage] [nvarchar](max) NULL,
	[Attachments] [nvarchar](max) NULL

ALTER TABLE [dbo].[Admission]  WITH CHECK ADD CONSTRAINT [FK_Admission_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[Admission]  WITH CHECK ADD CONSTRAINT [FK_Admission_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[Admission]  WITH CHECK ADD CONSTRAINT [FK_Admission_CasteCategory_CasteCategoryId] FOREIGN KEY([CasteCategoryId])
REFERENCES [dbo].[CasteCategory] ([Id])