SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[IncomeExpenseCategory] ADD [IsDeleted] [bit] NOT NULL default 0;