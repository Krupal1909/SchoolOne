SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- BookIssue Table 

CREATE TABLE [dbo].[BookIssue](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BookId] [int] NOT NULL,
	[UseRoleId] [int] NOT NULL,
	[UserId] [int] NOT NULL,
	[IssueDate] [date] NOT NULL,
	[DateToReturn] [date] NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_BookIssue] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[BookIssue]  WITH CHECK ADD CONSTRAINT [FK_BookIssue_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookIssue]  WITH CHECK ADD CONSTRAINT [FK_BookIssue_Book_BookId] FOREIGN KEY([BookId])
REFERENCES [dbo].[Book] ([Id])

ALTER TABLE [dbo].[BookIssue]  WITH CHECK ADD CONSTRAINT [FK_BookIssue_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BookIssue]  WITH CHECK ADD CONSTRAINT [FK_BookIssue_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BookIssue]  WITH CHECK ADD CONSTRAINT [FK_BookIssue_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])