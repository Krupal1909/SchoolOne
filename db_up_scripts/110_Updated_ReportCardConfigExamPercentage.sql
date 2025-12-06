drop table ReportCardConfigExamPercentage


/****** Object:  Table [dbo].[ReportCardConfigExamPercentage]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ReportCardConfigExamPercentage](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [ReportCardConfigId] [int] NULL,
    [ReportCardConfigExamTypeIds] [nvarchar](250) NULL,
    [CalculationType] [int] NULL,
    [Percentage] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ReportCardConfigExamPercentage]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfigExamPercentage_ReportCardConfig_ReportCardConfigId] FOREIGN KEY([ReportCardConfigId])
REFERENCES [dbo].[ReportCardConfig] ([Id])




IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'PracticalTotalMarks' AND OBJECT_ID = OBJECT_ID(N'ReportCardConfigExam'))
BEGIN
    Alter Table ReportCardConfigExam ADD [PracticalTotalMarks] INT NULL
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'PracticalExamId' AND OBJECT_ID = OBJECT_ID(N'ReportCardConfigExam'))
BEGIN
    Alter Table ReportCardConfigExam ADD [PracticalExamId] INT NULL
END

ALTER TABLE [dbo].[ReportCardConfigExam]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfigExam_Exam_PracticalExamId] FOREIGN KEY([PracticalExamId])
REFERENCES [dbo].[Exam] ([Id])
