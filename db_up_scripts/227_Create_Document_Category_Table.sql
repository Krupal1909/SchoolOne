SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[DocumentCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](300) NOT NULL,
	[Description] [nvarchar](max) NULL,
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

ALTER TABLE [dbo].[DocumentCategory]  WITH CHECK ADD CONSTRAINT [FK_DocumentCategory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[DocumentCategory]  WITH CHECK ADD CONSTRAINT [FK_DocumentCategory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


ALTER TABLE [dbo].[UserDocument] ADD [DocumentCategoryId] [int] NULL;

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD CONSTRAINT [FK_UserDocument_UserDocument_DocumentCategoryId] FOREIGN KEY([DocumentCategoryId])
REFERENCES [dbo].[DocumentCategory] ([Id]);