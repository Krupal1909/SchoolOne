SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[SuperStar] 
ADD [LocationId] [int] NULL,
[BoardId] [int] NULL,
[ClassId] [int] NULL,
[SectionId] [int] NULL,
[StudentAcademicYearMappingId] [int] NULL;

ALTER TABLE [dbo].[SuperStar] WITH CHECK ADD CONSTRAINT [FK_SuperStar_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id]);

ALTER TABLE [dbo].[SuperStar] WITH CHECK ADD CONSTRAINT [FK_SuperStar_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id]);

ALTER TABLE [dbo].[SuperStar] WITH CHECK ADD CONSTRAINT [FK_SuperStar_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[SuperStar] WITH CHECK ADD CONSTRAINT [FK_SuperStar_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id]);

ALTER TABLE [dbo].[SuperStar] WITH CHECK ADD CONSTRAINT [FK_SuperStar_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);
