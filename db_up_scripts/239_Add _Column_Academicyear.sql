SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column  in Customer
ALTER TABLE [dbo].[DiscussionForum] ADD [AcademicYearId] [int] NULL;

ALTER TABLE [dbo].[DiscussionForum]  WITH CHECK ADD CONSTRAINT [FK_DiscussionForum_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);
