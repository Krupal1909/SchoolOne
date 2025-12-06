SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- RazorPayPayment Table

CREATE TABLE [dbo].[RazorPayPayment](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Amount] [decimal](18, 2) NULL,
	[Currency] [nvarchar](255) NULL,
	[OrderId] [nvarchar](255) NULL,
	[PaymentId] [nvarchar](255) NULL,
	[Signature] [nvarchar](max) NULL,
	[Tax] [decimal](18, 2) NULL,
	[PaymentMethod] [nvarchar](255) NULL,
	[Status] [int] NULL,
	[IsCaptured] [bit] NOT NULL default 0,
	[ErrorCode] [nvarchar](100) NULL,
	[ErrorDescription] [nvarchar](255) NULL,
	[OrderType] [int] NULL,
	[ConfigId] [nvarchar](36) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL default 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[RazorPayPayment]  WITH CHECK ADD CONSTRAINT [FK_RazorPayPayment_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[RazorPayPayment]  WITH CHECK ADD CONSTRAINT [FK_RazorPayPayment_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[RazorPayPayment]  WITH CHECK ADD CONSTRAINT [FK_RazorPayPayment_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

