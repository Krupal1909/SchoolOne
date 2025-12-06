SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Parent Table

CREATE TABLE [dbo].[Parent](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ParentFirstName] [nvarchar](255) NULL,
	[ParentLastName] [nvarchar](255) NULL,
	[ParentGender] [int] NULL,
	[ParentEmail] [nvarchar](255) NULL,
	[ParentMobile] [nvarchar](255) NULL,
	[AlternateContactNumber] [nvarchar](255) NULL,
	[Image] [nvarchar](max) NULL,
	[RelationId] [int] NULL,
	[UserId] [int] NULL,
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

ALTER TABLE [dbo].[Parent]  WITH CHECK ADD CONSTRAINT [FK_Parent_Relation_RelationId] FOREIGN KEY([RelationId])
REFERENCES [dbo].[Relation] ([Id]);

ALTER TABLE [dbo].[Parent]  WITH CHECK ADD CONSTRAINT [FK_Parent_UserProfile_UserProfileId] FOREIGN KEY([UserProfileId])
REFERENCES [dbo].[UserProfile] ([Id]);

ALTER TABLE [dbo].[Parent]  WITH CHECK ADD CONSTRAINT [FK_Parent_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[Parent]  WITH CHECK ADD CONSTRAINT [FK_Parent_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[Parent]  WITH CHECK ADD CONSTRAINT [FK_Parent_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);



ALTER TABLE [dbo].[Student] ADD [ParentId] [int] NULL;

ALTER TABLE [dbo].[Student] WITH CHECK ADD CONSTRAINT [FK_Student_Parent_ParentId] FOREIGN KEY([ParentId])
REFERENCES [dbo].[Parent] ([Id]);