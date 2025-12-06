SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Ideas] ADD [ApprovedById] [int] NULL;

ALTER TABLE [dbo].[Ideas]  WITH CHECK ADD CONSTRAINT [FK_Ideas_User_ApprovedById] FOREIGN KEY([ApprovedById])
REFERENCES [dbo].[User] ([Id]);