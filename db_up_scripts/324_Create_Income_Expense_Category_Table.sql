SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Gallery Category Table

CREATE TABLE [dbo].[IncomeExpenseCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](300) NULL,
	[Type] [int] NULL,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
ALTER TABLE [dbo].[IncomeExpenseCategory]  WITH CHECK ADD CONSTRAINT [FK_IncomeExpenseCategory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[IncomeExpenseCategory]  WITH CHECK ADD CONSTRAINT [FK_IncomeExpenseCategory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[IncomeExpenseCategory]  WITH CHECK ADD CONSTRAINT [FK_IncomeExpenseCategory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
