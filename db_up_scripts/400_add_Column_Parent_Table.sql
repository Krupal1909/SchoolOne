SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[Parent] ADD [BranchId] [int] NULL;

ALTER TABLE [dbo].[Parent] WITH CHECK ADD CONSTRAINT [FK_Parent_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);