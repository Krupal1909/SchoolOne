SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column ClassId and SectionId in Timetable
ALTER TABLE [dbo].[Timetable]
ADD ClassId [int] NULL, SectionId [int] NULL;

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD CONSTRAINT [FK_Timetable_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD CONSTRAINT [FK_Timetable_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id]);