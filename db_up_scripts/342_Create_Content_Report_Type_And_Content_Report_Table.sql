SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Content Report type Table

CREATE TABLE [dbo].[ContentReportType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](300) NULL,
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

ALTER TABLE [dbo].[ContentReportType]  WITH CHECK ADD CONSTRAINT [FK_ContentReportType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[ContentReportType]  WITH CHECK ADD CONSTRAINT [FK_ContentReportType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


-- Content Report Table

CREATE TABLE [dbo].[ContentReport](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Message] [nvarchar](max) NULL,
	[BranchId] [int] NULL,
	[UserId] [int] NULL,
	[ContentReportTypeId] [int] NULL,
	[DiscussionForumId] [int] NULL,
	[ReactionsId] [int] NULL,
	[PostId] [int] NULL,
	[UserProfileId] [int] NULL,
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
ALTER TABLE [dbo].[ContentReport]  WITH CHECK ADD CONSTRAINT [FK_ContentReport_DiscussionForum_DiscussionForumId] FOREIGN KEY([DiscussionForumId])
REFERENCES [dbo].[DiscussionForum] ([Id]);

ALTER TABLE [dbo].[ContentReport]  WITH CHECK ADD CONSTRAINT [FK_ContentReport_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[ContentReport]  WITH CHECK ADD CONSTRAINT [FK_ContentReport_ContentReportType_ContentReportTypeId] FOREIGN KEY([ContentReportTypeId])
REFERENCES [dbo].[ContentReportType] ([Id]);

ALTER TABLE [dbo].[ContentReport]  WITH CHECK ADD CONSTRAINT [FK_ContentReport_Reactions_ReactionsId] FOREIGN KEY([ReactionsId])
REFERENCES [dbo].[Reactions] ([Id]);

ALTER TABLE [dbo].[ContentReport]  WITH CHECK ADD CONSTRAINT [FK_ContentReport_Post_PostId] FOREIGN KEY([PostId])
REFERENCES [dbo].[Post] ([Id]);

ALTER TABLE [dbo].[ContentReport]  WITH CHECK ADD CONSTRAINT [FK_ContentReport_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id]);

ALTER TABLE [dbo].[ContentReport]  WITH CHECK ADD CONSTRAINT [FK_ContentReport_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[ContentReport]  WITH CHECK ADD CONSTRAINT [FK_ContentReport_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[ContentReport]  WITH CHECK ADD CONSTRAINT [FK_ContentReport_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
