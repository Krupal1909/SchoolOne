SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Step 1: Drop the foreign key constraint
ALTER TABLE [dbo].[BankAccount] 
DROP CONSTRAINT [FK_BankAccount_User_UserId];

-- Step 2: Drop the UserId column
ALTER TABLE [dbo].[BankAccount] 
DROP COLUMN [UserId];

ALTER TABLE [dbo].[BankAccount] ADD [UserId] [int] NULL;

ALTER TABLE [dbo].[BankAccount]  WITH CHECK ADD CONSTRAINT [FK_BankAccount_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);
