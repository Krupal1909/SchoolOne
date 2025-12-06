SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- SyllabusUpload Table

ALTER TABLE [dbo].[SyllabusUpload] ADD [LocationId] [int] NULL,
[BoardId] [int] NULL;


ALTER TABLE [dbo].[SyllabusUpload]  WITH CHECK ADD  CONSTRAINT [FK_SyllabusUpload_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])


ALTER TABLE [dbo].[SyllabusUpload]  WITH CHECK ADD  CONSTRAINT [FK_SyllabusUpload_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id])

