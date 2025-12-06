/****** Object:  Table [dbo].[Ptm]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Ptm](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Topic] [nvarchar](100) NOT NULL,
	[Description] [nvarchar](MAX) NULL,
	[Date] [date] NULL,
	[StartTime] [nvarchar](50) NULL,
	[EndTime] [nvarchar](50) NULL,
	[FacultyId] [int] NULL,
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

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_Faculty_FacultyId] FOREIGN KEY([FacultyId])
REFERENCES [dbo].[Faculty] ([Id])

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Ptm] WITH CHECK ADD CONSTRAINT [FK_Ptm_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])



/****** Object:  Table [dbo].[PtmUserMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[PtmUserMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[PtmId] [int] NULL,
	[UserId] [int] NULL,
 CONSTRAINT [PK_PtmUserMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[PtmUserMapping]  WITH CHECK ADD CONSTRAINT [FK_PtmUserMapping_Ptm_PtmId] FOREIGN KEY([PtmId])
REFERENCES [dbo].[Ptm] ([Id])

ALTER TABLE [dbo].[PtmUserMapping]  WITH CHECK ADD CONSTRAINT [FK_PtmUserMapping_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])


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



SET IDENTITY_INSERT [dbo].[WorkFlowEntity] ON 

INSERT [dbo].[WorkFlowEntity] ([Id], [Name]) VALUES (10, N'Ptm')

SET IDENTITY_INSERT [dbo].[WorkFlowEntity] OFF


SET IDENTITY_INSERT [dbo].[WorkFlowEntityStatusMapping] ON 

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (31, 10, 21)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (32, 10, 13)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (33, 10, 15)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (34, 10, 9)

SET IDENTITY_INSERT [dbo].[WorkFlowEntityStatusMapping] OFF
