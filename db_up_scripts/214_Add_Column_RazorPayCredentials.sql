SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[FeesTransaction] ADD [BranchId] [int] NULL;

ALTER TABLE [dbo].[FeesTransaction] WITH CHECK ADD CONSTRAINT [FK_FeesTransaction_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);


ALTER TABLE [dbo].[FeesTransaction] ADD [RazorPayCredentialsId] [int] NULL;

ALTER TABLE [dbo].[FeesTransaction] WITH CHECK ADD CONSTRAINT [FK_FeesTransaction_RazorPayCredentials_RazorPayCredentialsId] FOREIGN KEY([RazorPayCredentialsId])
REFERENCES [dbo].[RazorPayCredentials] ([Id]);