/****** Object:  Table [dbo].[ResultConfiguration]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ResultConfiguration](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](255) NULL,
	[FinalExamTypeId] [int] NULL,
	[ExamMonth] [nvarchar](50) NULL,
	[ExamYear] [nvarchar](50) NULL,
	[GradeSetId] [int] NULL,
	[IsSecondaryConsidered] [bit] NULL,
	[SecondaryExamPreference] [nvarchar](50) NULL,
	[SecondaryExamPercentage] [float] NULL,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ResultConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfiguration_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ResultConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfiguration_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ResultConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfiguration_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ResultConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfiguration_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[ResultConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfiguration_GradeSet_GradeSetId] FOREIGN KEY([GradeSetId])
REFERENCES [dbo].[GradeSet] ([Id])

ALTER TABLE [dbo].[ResultConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfiguration_Exam_FinalExamTypeId] FOREIGN KEY([FinalExamTypeId])
REFERENCES [dbo].[Exam] ([Id])


/****** Object:  Table [dbo].[ResultConfigurationPrimaryExamMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ResultConfigurationPrimaryExamMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ResultConfigurationId] [int] NULL,
	[PrimaryExamId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ResultConfigurationPrimaryExamMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfigurationPrimaryExamMapping_ResultConfiguration_ResultConfigurationId] FOREIGN KEY([ResultConfigurationId])
REFERENCES [dbo].[ResultConfiguration] ([Id])

ALTER TABLE [dbo].[ResultConfigurationPrimaryExamMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfigurationPrimaryExamMapping_Exam_PrimaryExamId] FOREIGN KEY([PrimaryExamId])
REFERENCES [dbo].[Exam] ([Id])



/****** Object:  Table [dbo].[ResultConfigurationSecondaryExamMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ResultConfigurationSecondaryExamMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ResultConfigurationId] [int] NULL,
	[SecondaryExamId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ResultConfigurationSecondaryExamMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfigurationSecondaryExamMapping_ResultConfiguration_ResultConfigurationId] FOREIGN KEY([ResultConfigurationId])
REFERENCES [dbo].[ResultConfiguration] ([Id])

ALTER TABLE [dbo].[ResultConfigurationSecondaryExamMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfigurationSecondaryExamMapping_Exam_SecondaryExamId] FOREIGN KEY([SecondaryExamId])
REFERENCES [dbo].[Exam] ([Id])



/****** Object:  Table [dbo].[ResultConfigurationSecondaryExamTypeMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ResultConfigurationSecondaryExamTypeMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ResultConfigurationId] [int] NULL,
	[SecondaryExamTypeId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ResultConfigurationSecondaryExamTypeMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfigurationSecondaryExamTypeMapping_ResultConfiguration_ResultConfigurationId] FOREIGN KEY([ResultConfigurationId])
REFERENCES [dbo].[ResultConfiguration] ([Id])

ALTER TABLE [dbo].[ResultConfigurationSecondaryExamTypeMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultConfigurationSecondaryExamTypeMapping_ExamType_SecondaryExamTypeId] FOREIGN KEY([SecondaryExamTypeId])
REFERENCES [dbo].[ExamType] ([Id])


/****** Object:  Table [dbo].[ResultHistory]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ResultHistory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ResultConfigId] [int] NULL,
	[ClassId] [int] NULL,
	[AnnouncementDate] date NULL,
	[Status] [int] NULL,
	[FileName] [nvarchar](250) NULL,
	[AcademicYearId] int NULL,
	[BranchId] int NULL,
    [CreatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ResultHistory]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistory_ResultConfig_FinalResultConfigId] FOREIGN KEY([ResultConfigId])
REFERENCES [dbo].[ResultConfiguration] ([Id])

ALTER TABLE [dbo].[ResultHistory]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ResultHistory]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ResultHistory]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistory_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[ResultHistory]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ResultHistory]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistory_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])


/****** Object:  Table [dbo].[ResultHistorySectionMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ResultHistorySectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ResultHistoryId] [int] NULL,
	[SectionId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ResultHistorySectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistorySectionMapping_ResultHistory_ResultHistoryId] FOREIGN KEY([ResultHistoryId])
REFERENCES [dbo].[ResultHistory] ([Id])

ALTER TABLE [dbo].[ResultHistorySectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistorySectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])