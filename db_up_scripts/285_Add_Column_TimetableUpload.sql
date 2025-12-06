SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[TimetableUpload] 
ADD [LocationId] [int] NULL,
[BoardId] [int] NULL;

ALTER TABLE [dbo].[TimetableUpload] WITH CHECK ADD CONSTRAINT [FK_TimetableUpload_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id]);

ALTER TABLE [dbo].[TimetableUpload] WITH CHECK ADD CONSTRAINT [FK_TimetableUpload_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id]);
