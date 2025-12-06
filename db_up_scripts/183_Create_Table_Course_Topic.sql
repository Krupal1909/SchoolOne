SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[CourseTopic](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](100) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[CourseId] [int] NOT NULL,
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


ALTER TABLE [dbo].[CourseTopic] WITH CHECK ADD CONSTRAINT [FK_CourseTopic_Course_CourseId] FOREIGN KEY([CourseId])
REFERENCES [dbo].[Course] ([Id]);

ALTER TABLE [dbo].[CourseTopic]  WITH CHECK ADD CONSTRAINT [FK_CourseTopic_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[CourseTopic]  WITH CHECK ADD CONSTRAINT [FK_CourseTopic_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
