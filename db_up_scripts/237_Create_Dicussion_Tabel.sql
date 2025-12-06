SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[DiscussionForum](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](300) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Photo] [nvarchar](400) NULL,
	[Document] [nvarchar](400) NULL,
	[BranchId] [int] NULL,
	[Status] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[IsDeleted] [bit] NOT NULL default 0,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[DiscussionForum]  WITH CHECK ADD CONSTRAINT [FK_DiscussionForum_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[DiscussionForum]  WITH CHECK ADD CONSTRAINT [FK_DiscussionForum_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[DiscussionForum]  WITH CHECK ADD CONSTRAINT [FK_DiscussionForum_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


ALTER TABLE [dbo].[Reactions] ADD [DiscussionForumId] [int] NULL;
ALTER TABLE [dbo].[Reactions] ADD [Attachment] [nvarchar](400) NULL;

ALTER TABLE [dbo].[Reactions]  WITH CHECK ADD CONSTRAINT [FK_Reactions_DiscussionForum_DiscussionForumId] FOREIGN KEY([DiscussionForumId])
REFERENCES [dbo].[DiscussionForum] ([Id]);
