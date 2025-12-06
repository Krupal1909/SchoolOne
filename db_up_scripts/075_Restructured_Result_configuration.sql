IF OBJECT_ID(N'dbo.ResultConfigurationSecondaryExamMapping', N'U') IS NOT NULL  
BEGIN
   DROP TABLE [dbo].[ResultConfigurationSecondaryExamMapping];  
END

IF OBJECT_ID(N'dbo.ResultConfigurationPrimaryExamMapping', N'U') IS NOT NULL  
BEGIN
   DROP TABLE [dbo].[ResultConfigurationPrimaryExamMapping];  
END

IF OBJECT_ID(N'dbo.ResultHistoryPrimaryExamMapping', N'U') IS NOT NULL  
BEGIN
   DROP TABLE [dbo].[ResultHistoryPrimaryExamMapping];  
END

IF OBJECT_ID(N'dbo.ResultHistorySecondaryExamMapping', N'U') IS NOT NULL  
BEGIN
   DROP TABLE [dbo].[ResultHistorySecondaryExamMapping];  
END

/****** Object:  Table [dbo].[ResultHistoryPrimaryExamMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ResultHistoryPrimaryExamMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ResultHistoryId] [int] NULL,
	[PrimaryExamId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ResultHistoryPrimaryExamMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistoryPrimaryExamMapping_ResultHistory_ResultHistoryId] FOREIGN KEY([ResultHistoryId])
REFERENCES [dbo].[ResultHistory] ([Id])

ALTER TABLE [dbo].[ResultHistoryPrimaryExamMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistoryPrimaryExamMapping_Exam_PrimaryExamId] FOREIGN KEY([PrimaryExamId])
REFERENCES [dbo].[Exam] ([Id])



/****** Object:  Table [dbo].[ResultHistorySecondaryExamMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ResultHistorySecondaryExamMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ResultHistoryId] [int] NULL,
	[SecondaryExamId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ResultHistorySecondaryExamMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistorySecondaryExamMapping_ResultHistory_ResultHistoryId] FOREIGN KEY([ResultHistoryId])
REFERENCES [dbo].[ResultHistory] ([Id])

ALTER TABLE [dbo].[ResultHistorySecondaryExamMapping]  WITH CHECK ADD  CONSTRAINT [FK_ResultHistorySecondaryExamMapping_Exam_SecondaryExamId] FOREIGN KEY([SecondaryExamId])
REFERENCES [dbo].[Exam] ([Id])