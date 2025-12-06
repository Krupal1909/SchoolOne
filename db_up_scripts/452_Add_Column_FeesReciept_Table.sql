SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

--Add Column LateFeesOff in FeesReceipt 
ALTER TABLE [dbo].[FeesReceipt] ADD LateFeesOff [bit] NOT NULL DEFAULT 0;

--Add Column LateFeesRemarks in FeesReceipt 
ALTER TABLE [dbo].[FeesReceipt] ADD LateFeesRemarks [nvarchar](max) NULL;

--Add Column LateFeesOffBy in FeesReceipt 
ALTER TABLE [dbo].[FeesReceipt] ADD [LateFeesOffBy] [int] NULL;

ALTER TABLE [dbo].[FeesReceipt] WITH CHECK ADD CONSTRAINT [FK_FeesReceipt_User_LateFeesOffBy] FOREIGN KEY([LateFeesOffBy])
REFERENCES [dbo].[User] ([Id]);