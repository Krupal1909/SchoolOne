SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Dropping the ConfigId column
ALTER TABLE [dbo].[RazorPayPayment] DROP COLUMN [ConfigId];

-- Adding the RazorPayCredentialsId column
ALTER TABLE [dbo].[RazorPayPayment] ADD [RazorPayCredentialsId] [int] NULL;

ALTER TABLE [dbo].[RazorPayPayment] WITH CHECK ADD CONSTRAINT [FK_RazorPayPayment_RazorPayCredentials_RazorPayCredentialsId] FOREIGN KEY([RazorPayCredentialsId])
REFERENCES [dbo].[RazorPayCredentials] ([Id]);

