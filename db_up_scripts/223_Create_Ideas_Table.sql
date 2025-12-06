SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[Ideas](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](300) NOT NULL,
    [IdeaCategoryId] [int] NULL,
	[Date] [datetime2](7) NULL,
	[Attachment] [nvarchar](max) NULL,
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

ALTER TABLE [dbo].[Ideas]  WITH CHECK ADD CONSTRAINT [FK_Ideas_IdeaCategory_IdeaCategoryId] FOREIGN KEY([IdeaCategoryId])
REFERENCES [dbo].[IdeaCategory] ([Id]);

ALTER TABLE [dbo].[Ideas]  WITH CHECK ADD CONSTRAINT [FK_Ideas_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[Ideas]  WITH CHECK ADD CONSTRAINT [FK_Ideas_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
