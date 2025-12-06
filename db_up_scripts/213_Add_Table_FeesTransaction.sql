SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[FeesTransaction]
ALTER COLUMN [OrderId] [nvarchar](max) NULL;

ALTER TABLE [dbo].[FeesTransaction]
ALTER COLUMN [FeesStudentMappingId] [int] NULL;

ALTER TABLE [dbo].[FeesTransaction]
ADD [MerchantId] [nvarchar](max) NULL;