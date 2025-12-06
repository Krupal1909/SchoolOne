SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Expense Category Table

CREATE TABLE [dbo].[ExpenseCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](250) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_ExpenseCategory] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ExpenseCategory]  WITH CHECK ADD  CONSTRAINT [FK_ExpenseCategory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ExpenseCategory]  WITH CHECK ADD  CONSTRAINT [FK_ExpenseCategory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ExpenseCategory]  WITH CHECK ADD  CONSTRAINT [FK_ExpenseCategory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


-- Add Expense Category Mapping

CREATE TABLE [dbo].[ExpenseCategoryMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ExpenseCategoryId] [int] NULL,
	[ExpenseId] [int] NULL,
 CONSTRAINT [PK_ExpenseCategoryMapping] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ExpenseCategoryMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExpenseCategoryMapping_ExpenseCategory_ExpenseCategoryId] FOREIGN KEY([ExpenseCategoryId])
REFERENCES [dbo].[ExpenseCategory] ([Id])

ALTER TABLE [dbo].[ExpenseCategoryMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExpenseCategoryMapping_DailyExpense_ExpenseId] FOREIGN KEY([ExpenseId])
REFERENCES [dbo].[DailyExpense] ([Id])


-- Add Column OtherDetails in DailyExpense

ALTER TABLE [dbo].[DailyExpense] ADD OtherDetails nvarchar(max) NUll;