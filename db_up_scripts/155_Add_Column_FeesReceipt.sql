SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column DiscountId in FeesReceipt
ALTER TABLE [dbo].[FeesReceipt]
ADD DiscountId [int] NULL;

ALTER TABLE [dbo].[FeesReceipt]  WITH CHECK ADD CONSTRAINT [FK_FeesConfig_Discount_DiscountId] FOREIGN KEY([DiscountId])
REFERENCES [dbo].[Discount] ([Id])


