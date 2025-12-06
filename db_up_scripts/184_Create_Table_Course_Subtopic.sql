SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseSubtopic Table

CREATE TABLE [dbo].[CourseSubtopic](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](100) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Duration] [int] NOT NULL,
	[Type] [int] NOT NULL,
	[ContentURL] [nvarchar](max) NULL,
	[VideoURL] [nvarchar](max) NULL,
	[Content] [nvarchar](max) NULL,
	[CourseTopicId] [int] NOT NULL,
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


ALTER TABLE [dbo].[CourseSubtopic] WITH CHECK ADD CONSTRAINT [FK_CourseSubtopic_CourseTopic_CourseTopicId] FOREIGN KEY([CourseTopicId])
REFERENCES [dbo].[CourseTopic] ([Id]);

ALTER TABLE [dbo].[CourseSubtopic]  WITH CHECK ADD CONSTRAINT [FK_CourseSubtopic_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[CourseSubtopic]  WITH CHECK ADD CONSTRAINT [FK_CourseSubtopic_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
