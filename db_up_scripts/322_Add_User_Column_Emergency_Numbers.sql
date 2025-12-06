SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[EmergencyNumber] ADD [Relation] [nvarchar](100) NULL;
ALTER TABLE [dbo].[EmergencyNumber] ADD [UserId] [int] NULL;
ALTER TABLE [dbo].[EmergencyNumber] ADD [IsPersonal] [bit] NOT NULL DEFAULT 0;

ALTER TABLE [dbo].[EmergencyNumber]  WITH CHECK ADD CONSTRAINT [FK_EmergencyNumber_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);