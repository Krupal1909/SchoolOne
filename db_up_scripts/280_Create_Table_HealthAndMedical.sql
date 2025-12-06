SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- HealthAndMedical Table

CREATE TABLE [dbo].[HealthAndMedical](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[IsGeneral] [bit] NOT NULL default 0,
	[IsForAll] [bit] NOT NULL default 0,
	[Remarks] [nvarchar](max) NULL,
	[DocumentJSON] [nvarchar](max) NULL,
	[StudentAcademicYearMappingId] [int] NULL,
	[TreatmentDate] [datetime2](7) NULL,
	[BranchId] [int] NOT NULL,
	[AcademicYearId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL default 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[HealthAndMedical] WITH CHECK ADD CONSTRAINT [FK_HealthAndMedical_AcademicYear_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[HealthAndMedical] WITH CHECK ADD CONSTRAINT [FK_HealthAndMedical_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[HealthAndMedical] WITH CHECK ADD CONSTRAINT [FK_HealthAndMedical_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);

ALTER TABLE [dbo].[HealthAndMedical]  WITH CHECK ADD CONSTRAINT [FK_HealthAndMedical_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[HealthAndMedical]  WITH CHECK ADD CONSTRAINT [FK_HealthAndMedical_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

