SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- UserProfile Table

ALTER TABLE [dbo].[Institute] ADD [CurrencySymbol] [nvarchar](300) NULL;
ALTER TABLE [dbo].[Institute] ADD [BackgroundImage] [nvarchar](max) NULL;
