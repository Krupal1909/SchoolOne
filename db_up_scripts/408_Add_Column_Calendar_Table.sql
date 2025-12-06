SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Calendar] ADD [CalendarCategoryId] [int] NULL;

ALTER TABLE [dbo].[Calendar] WITH CHECK ADD CONSTRAINT [FK_Calendar_CalendarCategory_CalendarCategoryId] FOREIGN KEY([CalendarCategoryId])
REFERENCES [dbo].[CalendarCategory] ([Id]);