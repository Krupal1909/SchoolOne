SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Update Column Type in CanteenMenu
ALTER TABLE [dbo].[CanteenMenu] ALTER COLUMN [Details] [nvarchar](max) NULL;
