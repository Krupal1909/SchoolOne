SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column Remarks in FeesReceipt

ALTER TABLE [dbo].[FeesReceipt] ADD Remarks [nvarchar](255) NULL;
