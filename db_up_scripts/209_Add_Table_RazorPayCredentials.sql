SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- ALTER TABLE [dbo].[RazorPayCredentials]
-- ALTER COLUMN [InstituteId] [int] NULL;

-- ALTER TABLE [dbo].[RazorPayCredentials] WITH CHECK ADD CONSTRAINT [FK_RazorPayCredentials_Institute_InstituteId] FOREIGN KEY([InstituteId])
-- REFERENCES [dbo].[Institute] ([Id]);

ALTER TABLE [dbo].[RazorPayCredentials]
ADD [IsDefault] [bit] NOT NULL DEFAULT 0;