SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Timetable]
ADD ClubbedClassRoomId [int] NULL;

ALTER TABLE [dbo].[Timetable]  WITH CHECK ADD CONSTRAINT [FK_Timetable_ClassRoom_ClubbedClassRoomId] FOREIGN KEY([ClubbedClassRoomId])
REFERENCES [dbo].[ClassRoom] ([Id]);