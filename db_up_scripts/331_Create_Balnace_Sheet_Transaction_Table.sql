SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[BalanceSheetTransaction](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Type] [int] NULL,
	[BalanceSheetId] [int] NULL,
	[Title] [nvarchar](max) NULL,
	[Amount] [int] NULL,
	[FinalAmount] [int] NULL,
	[Date] [date] NULL,
	[BranchId] [int] NULL,
	[Attachment] [nvarchar](max) NULL,
	[IncomeExpenseCategoryId] [int] NULL,
	[BillType] [int] NULL,
	[TaxAmountType] [int] NULL,
	[GstTypeId] [int] NULL,
	[TaxValueId] [int] NULL,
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

ALTER TABLE [dbo].[BalanceSheetTransaction]  WITH CHECK ADD CONSTRAINT [FK_BalanceSheetTransaction_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[BalanceSheetTransaction]  WITH CHECK ADD CONSTRAINT [FK_BalanceSheetTransaction_BalanceSheet_BalanceSheetId] FOREIGN KEY([BalanceSheetId])
REFERENCES [dbo].[BalanceSheet] ([Id]);

ALTER TABLE [dbo].[BalanceSheetTransaction]  WITH CHECK ADD CONSTRAINT [FK_BalanceSheetTransaction_IncomeExpenseCategory_IncomeExpenseCategoryId] FOREIGN KEY([IncomeExpenseCategoryId])
REFERENCES [dbo].[IncomeExpenseCategory] ([Id]);

ALTER TABLE [dbo].[BalanceSheetTransaction]  WITH CHECK ADD CONSTRAINT [FK_BalanceSheetTransaction_GstType_GstTypeId] FOREIGN KEY([GstTypeId])
REFERENCES [dbo].[GstType] ([Id]);

ALTER TABLE [dbo].[BalanceSheetTransaction]  WITH CHECK ADD CONSTRAINT [FK_BalanceSheetTransaction_TaxValue_TaxValueId] FOREIGN KEY([TaxValueId])
REFERENCES [dbo].[TaxValue] ([Id]);

ALTER TABLE [dbo].[BalanceSheetTransaction]  WITH CHECK ADD CONSTRAINT [FK_BalanceSheetTransaction_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[BalanceSheetTransaction]  WITH CHECK ADD CONSTRAINT [FK_BalanceSheetTransaction_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

