IF (OBJECT_ID('dbo.FK_HallTicketHistory_Class_ClassId', 'F') IS NOT NULL)
BEGIN
    ALTER TABLE HallTicketHistory DROP CONSTRAINT FK_HallTicketHistory_Class_ClassId
END
ALTER TABLE [dbo].[HallTicketHistory]  WITH CHECK ADD  CONSTRAINT [FK_HallTicketHistory_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

IF (OBJECT_ID('dbo.FK_HallTicketHistory_Section_SectionId', 'F') IS NOT NULL)
BEGIN
    ALTER TABLE HallTicketHistory DROP CONSTRAINT FK_HallTicketHistory_Section_SectionId
END
ALTER TABLE [dbo].[HallTicketHistory]  WITH CHECK ADD  CONSTRAINT [FK_HallTicketHistory_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

IF (OBJECT_ID('dbo.FK_HallTicketHistory_Location_LocationId', 'F') IS NOT NULL)
BEGIN
    ALTER TABLE HallTicketHistory DROP CONSTRAINT FK_HallTicketHistory_Location_LocationId
END
ALTER TABLE [dbo].[HallTicketHistory]  WITH CHECK ADD  CONSTRAINT [FK_HallTicketHistory_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

IF (OBJECT_ID('dbo.FK_HallTicketHistory_Board_BoardId', 'F') IS NOT NULL)
BEGIN
    ALTER TABLE HallTicketHistory DROP CONSTRAINT FK_HallTicketHistory_Board_BoardId
END
ALTER TABLE [dbo].[HallTicketHistory]  WITH CHECK ADD  CONSTRAINT [FK_HallTicketHistory_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id])
