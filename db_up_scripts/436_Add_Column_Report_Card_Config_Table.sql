SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[ReportCardConfig] ADD [GradeSetId] [int] NULL;

ALTER TABLE [dbo].[ReportCardConfig] WITH CHECK ADD CONSTRAINT [FK_ReportCardConfig_GradeSet_GradeSetId] FOREIGN KEY([GradeSetId])
REFERENCES [dbo].[GradeSet] ([Id]);