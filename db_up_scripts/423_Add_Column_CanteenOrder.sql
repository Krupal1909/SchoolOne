SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column RazorPayPaymentId in CanteenOrder

ALTER TABLE [dbo].[CanteenOrder] ADD RazorPayPaymentId [int] null;

ALTER TABLE [dbo].[CanteenOrder] WITH CHECK ADD CONSTRAINT [FK_CanteenOrder_RazorPayPayment_RazorPayPaymentId] FOREIGN KEY([RazorPayPaymentId])
REFERENCES [dbo].[RazorPayPayment] ([Id]);