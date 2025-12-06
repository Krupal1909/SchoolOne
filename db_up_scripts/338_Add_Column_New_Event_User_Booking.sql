SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[NewEventUserBooking] ADD [NewEventId] [int] NULL;

ALTER TABLE [dbo].[NewEventUserBooking]  WITH CHECK ADD CONSTRAINT [FK_NewEventUserBooking_NewEvent_NewEventId] FOREIGN KEY([NewEventId])
REFERENCES [dbo].[NewEvent] ([Id]);
