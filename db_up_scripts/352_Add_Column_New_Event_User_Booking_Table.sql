SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[NewEventUserBooking] ADD [Remark] [nvarchar](max) NULL;
ALTER TABLE [dbo].[NewEventUserBooking] ADD [RefundAmount] [decimal](18, 2) NULL;
ALTER TABLE [dbo].[NewEventUserBooking] ADD [RefundModeId] [int] NULL;
ALTER TABLE [dbo].[NewEventUserBooking] ADD [IsRefundable] [bit] NOT NULL default 0;

ALTER TABLE [dbo].[NewEventUserBooking] WITH CHECK ADD CONSTRAINT [FK_NewEventUserBooking_RefundMode_RefundModeId] FOREIGN KEY([RefundModeId])
REFERENCES [dbo].[RefundMode] ([Id]);

