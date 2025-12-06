SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


CREATE TABLE [dbo].[FeesTransaction](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesStudentMappingId] [int] NOT NULL,
	[FeesReceiptId] [int] NULL,
	[OrderId] [nvarchar](255) NOT NULL,
	[PaymentId] [nvarchar](255) NULL,
	[Signature] [nvarchar](255) NULL,
	[Currency] [nvarchar](20) NOT NULL,
	[Amount] [int] NOT NULL,
	[Fees] [int] NULL,
	[Tax] [int] NULL,
	[IsCaptured] [bit] NOT NULL DEFAULT 0,
	[PaymentMethod] [nvarchar](20) NULL,
	[ErrorCode] [nvarchar](100) NULL,
	[ErrorDescription] [nvarchar](255) NULL,
	[Status] int not null default 1,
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


ALTER TABLE [dbo].[FeesTransaction] WITH CHECK ADD CONSTRAINT [FK_FeesTransaction_FeesStudentMapping_FeesStudentMappingId] FOREIGN KEY([FeesStudentMappingId])
REFERENCES [dbo].[FeesStudentMapping] ([Id]);

ALTER TABLE [dbo].[FeesTransaction] WITH CHECK ADD CONSTRAINT [FK_FeesTransaction_FeesReceipt_FeesReceiptId] FOREIGN KEY([FeesReceiptId])
REFERENCES [dbo].[FeesReceipt] ([Id]);

ALTER TABLE [dbo].[FeesTransaction] WITH CHECK ADD CONSTRAINT [FK_FeesTransaction_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[FeesTransaction] WITH CHECK ADD CONSTRAINT [FK_FeesTransaction_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

EXEC sys.sp_addextendedproperty @name=N'MS_Description', @value=N'Razorpay Payment fees' , @level0type=N'SCHEMA',@level0name=N'dbo', 
@level1type=N'TABLE',@level1name=N'FeesTransaction', @level2type=N'COLUMN',@level2name=N'Fees';