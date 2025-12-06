SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Admission in ReportCardConfig

ALTER TABLE [dbo].[Admission]
ADD [LocationId] [int] NULL,
    [BoardId] [int] NULL

ALTER TABLE [dbo].[Admission]  WITH CHECK ADD CONSTRAINT [FK_Admission_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

ALTER TABLE [dbo].[Admission]  WITH CHECK ADD CONSTRAINT [FK_Admission_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id])