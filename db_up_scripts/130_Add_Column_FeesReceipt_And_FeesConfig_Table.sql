SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column ReceiptNumber in FeesReceipt
ALTER TABLE [dbo].[FeesReceipt]
ADD ReceiptNumber [int] NULL;


-- Create Table FeesConfig

CREATE TABLE [dbo].[FeesConfig](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ReceiptNumber] [int] NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_FeesConfig] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesConfig]  WITH CHECK ADD CONSTRAINT [FK_FeesConfig_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[FeesConfig]  WITH CHECK ADD CONSTRAINT [FK_FeesConfig_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[FeesConfig]  WITH CHECK ADD CONSTRAINT [FK_FeesConfig_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])
