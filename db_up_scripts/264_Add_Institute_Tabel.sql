SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Institute Table

ALTER TABLE [dbo].[Institute] ADD [Website] [nvarchar](500) NULL;
ALTER TABLE [dbo].[Institute] ADD [Email] [nvarchar](255) NULL;
ALTER TABLE [dbo].[Institute] ADD [Mobile] [bigint] NULL;
ALTER TABLE [dbo].[Institute] ADD [Address] [nvarchar](max) NULL;
ALTER TABLE [dbo].[Institute] ADD [Image] [nvarchar](max) NULL;
