SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[LateFeesConfig] ADD [InstituteId] [int] NULL;

ALTER TABLE [dbo].[LateFeesConfig] WITH CHECK ADD CONSTRAINT [FK_LateFeesConfig_Institute_InstituteId] FOREIGN KEY([InstituteId])
REFERENCES [dbo].[Institute] ([Id]);