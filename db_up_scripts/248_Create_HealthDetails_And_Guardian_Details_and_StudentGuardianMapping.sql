SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- HealthDetails Table

CREATE TABLE [dbo].[HealthDetails](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[AllergyInformation] [nvarchar](max) NULL,
	[OtherMedicalInformation] [nvarchar](max) NULL,
	[Vaccination] [nvarchar](max) NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[IsDeleted] [bit] NOT NULL default 0,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[HealthDetails]  WITH CHECK ADD CONSTRAINT [FK_HealthDetails_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[HealthDetails]  WITH CHECK ADD CONSTRAINT [FK_HealthDetails_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[HealthDetails]  WITH CHECK ADD CONSTRAINT [FK_HealthDetails_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

-- relation
CREATE TABLE [dbo].[Relation](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
	[Description] [nvarchar](255) NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[IsDeleted] [bit] NOT NULL default 0,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[Relation]  WITH CHECK ADD CONSTRAINT [FK_Relation_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[Relation]  WITH CHECK ADD CONSTRAINT [FK_Relation_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


-- Guardian Detail
CREATE TABLE [dbo].[GuardianDetail](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FirstName] [nvarchar](255) NOT NULL,
	[LastName] [nvarchar](255) NULL,
	[ContactNumber] [nvarchar](255) NULL,
	[RelationId] [int] NOT NULL,
	[ImageFile] [nvarchar](max) NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[IsDeleted] [bit] NOT NULL default 0,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[GuardianDetail]  WITH CHECK ADD CONSTRAINT [FK_GuardianDetail_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[GuardianDetail]  WITH CHECK ADD CONSTRAINT [FK_GuardianDetail_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[GuardianDetail]  WITH CHECK ADD CONSTRAINT [FK_GuardianDetail_Relation_RelationId] FOREIGN KEY([RelationId])
REFERENCES [dbo].[Relation] ([Id]);


-- StudentGuardianMapping Table

CREATE TABLE [dbo].[StudentGuardianMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[GuardianDetailId] [int] NOT NULL
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[StudentGuardianMapping]  WITH CHECK ADD CONSTRAINT [FK_StudentGuardianMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[StudentGuardianMapping]  WITH CHECK ADD CONSTRAINT [FK_StudentGuardianMapping_GuardianDetail_GuardianDetailId] FOREIGN KEY([GuardianDetailId])
REFERENCES [dbo].[GuardianDetail] ([Id]);