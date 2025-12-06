ALTER TABLE Exam
DROP CONSTRAINT FK_Exam_Subject_SubjectId;

ALTER TABLE Exam
DROP COLUMN SubjectId;




/****** Object:  Table [dbo].[ExamSubjectMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ExamSubjectMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ExamId] [int] NULL,
	[SubjectId] [int] NULL,
	[TotalMarks] [int] NULL,
	[PassingMarks] [int] NULL,
	[GradeSetId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ExamSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamSubjectMapping_Exam_ExamId] FOREIGN KEY([ExamId])
REFERENCES [dbo].[Exam] ([Id])

ALTER TABLE [dbo].[ExamSubjectMapping] CHECK CONSTRAINT [FK_ExamSubjectMapping_Exam_ExamId]

ALTER TABLE [dbo].[ExamSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamSubjectMapping_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[ExamSubjectMapping] CHECK CONSTRAINT [FK_ExamSubjectMapping_Subject_SubjectId]

ALTER TABLE [dbo].[ExamSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamSubjectMapping_GradeSet_GradeSetId] FOREIGN KEY([GradeSetId])
REFERENCES [dbo].[GradeSet] ([Id])

ALTER TABLE [dbo].[ExamSubjectMapping] CHECK CONSTRAINT [FK_ExamSubjectMapping_GradeSet_GradeSetId]




/****** Object:  Table [dbo].[ExamMarkSubjectMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ExamMarkSubjectMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [ExamSubjectMappingId] [int] NULL,
	[ExamMarkId] [int] NULL,
	[SubjectId] [int] NULL,
	[AchievedMarks] [int] NULL,
	[Grade] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ExamMarkSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamMarkSubjectMapping_ExamMark_ExamMarkId] FOREIGN KEY([ExamMarkId])
REFERENCES [dbo].[ExamMark] ([Id])

ALTER TABLE [dbo].[ExamMarkSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamMarkSubjectMapping_ExamSubjectMapping_ExamSubjectMappingId] FOREIGN KEY([ExamSubjectMappingId])
REFERENCES [dbo].[ExamSubjectMapping] ([Id])

ALTER TABLE [dbo].[ExamMarkSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamMarkSubjectMapping_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])
