DROP TABLE PtmClassSectionMapping
DROP TABLE PtmUserMapping
DROP TABLE Ptm

/****** Object:  Table [dbo].[Ptm]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Ptm](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[OrganizerUserId] [int] NULL,
	[WorkFlowStatusId] [int] NULL,
	[Topic] [nvarchar](100) NULL,
	[Description] [nvarchar](MAX) NULL,
	[Date] [date] NULL,
	[StartTime] [nvarchar](50) NULL,
	[EndTime] [nvarchar](50) NULL,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_Ptm] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_WorkFlowStatus_WorkFlowStatusId] FOREIGN KEY([WorkFlowStatusId])
REFERENCES [dbo].[WorkFlowStatus] ([Id])

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_User_OrganizerUserId] FOREIGN KEY([OrganizerUserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])



/****** Object:  Table [dbo].[PtmStudentMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[PtmStudentMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[PtmId] [int] NULL,
	[StudentAcademicYearMappingId] [int] NULL,
 CONSTRAINT [PK_PtmStudentMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[PtmStudentMapping]  WITH CHECK ADD CONSTRAINT [FK_PtmStudentMapping_Ptm_PtmId] FOREIGN KEY([PtmId])
REFERENCES [dbo].[Ptm] ([Id])

ALTER TABLE [dbo].[PtmStudentMapping]  WITH CHECK ADD CONSTRAINT [FK_PtmStudentMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])


/****** Object:  Table [dbo].[Activity]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[PtmClassSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[PtmId] [int] NULL,
	[ClassSectionMappingId] [int] NULL
 CONSTRAINT [PK_PtmClassSectionMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[PtmClassSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_PtmClassSectionMapping_ClassSectionMapping_ClassSectionMappingId] FOREIGN KEY([ClassSectionMappingId])
REFERENCES [dbo].[ClassSectionMapping] ([Id])

ALTER TABLE [dbo].[PtmClassSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_PtmClassSectionMapping_Ptm_PtmId] FOREIGN KEY([PtmId])
REFERENCES [dbo].[Ptm] ([Id])
