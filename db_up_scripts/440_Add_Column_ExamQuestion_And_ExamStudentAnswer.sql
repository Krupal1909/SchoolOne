SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column SubjectId in ExamQuestion

ALTER TABLE [dbo].[ExamQuestion] ADD SubjectId [int] null;

ALTER TABLE [dbo].[ExamQuestion] WITH CHECK ADD CONSTRAINT [FK_ExamQuestion_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id]);

-- Add Column SubjectId in ExamStudentAnswer

ALTER TABLE [dbo].[ExamStudentAnswer] ADD SubjectId [int] null;

ALTER TABLE [dbo].[ExamStudentAnswer] WITH CHECK ADD CONSTRAINT [FK_ExamStudentAnswer_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id]);