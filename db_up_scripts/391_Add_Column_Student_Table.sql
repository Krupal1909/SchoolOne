SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Student] ADD [HouseId] [int] NULL;

ALTER TABLE [dbo].[Student] WITH CHECK ADD CONSTRAINT [FK_Student_House_HouseId] FOREIGN KEY([HouseId])
REFERENCES [dbo].[House] ([Id]);