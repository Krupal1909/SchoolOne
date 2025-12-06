SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[ComplaintCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](300) NOT NULL,
	[Description] [nvarchar](max) NULL,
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

ALTER TABLE [dbo].[ComplaintCategory]  WITH CHECK ADD CONSTRAINT [FK_ComplaintCategory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[ComplaintCategory]  WITH CHECK ADD CONSTRAINT [FK_ComplaintCategory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[ComplaintCategory]  WITH CHECK ADD CONSTRAINT [FK_ComplaintCategory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


ALTER TABLE [dbo].[Complaint] ADD [ComplaintCategoryId] [int] NULL;

ALTER TABLE [dbo].[Complaint]  WITH CHECK ADD CONSTRAINT [FK_Complaint_ComplaintCategory_ComplaintCategoryId] FOREIGN KEY([ComplaintCategoryId])
REFERENCES [dbo].[ComplaintCategory] ([Id]);