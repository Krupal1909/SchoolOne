/****** Object:  Table [dbo].[ChatGroup]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ChatGroup](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
	[Icon] [nvarchar](MAX) NULL,
	[IsDefault] [bit] NOT NULL DEFAULT 0,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[CreatedBy] [int] NULL,
	[UpdatedBy] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY] 

ALTER TABLE [dbo].[ChatGroup]  WITH CHECK ADD  CONSTRAINT [FK_ChatGroup_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ChatGroup]  WITH CHECK ADD  CONSTRAINT [FK_ChatGroup_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[ChatGroup]  WITH CHECK ADD  CONSTRAINT [FK_ChatGroup_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ChatGroup]  WITH CHECK ADD  CONSTRAINT [FK_ChatGroup_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


/****** Object:  Table [dbo].[ChatGroupMember]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ChatGroupMember](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ChatGroupId] [int] NULL,
	[UserId] [int] NULL,
	[IsAdmin] [bit] NOT NULL DEFAULT 0,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] 

ALTER TABLE [dbo].[ChatGroupMember]  WITH CHECK ADD  CONSTRAINT [FK_ChatGroupMember_ChatGroup_ChatGroupId] FOREIGN KEY([ChatGroupId])
REFERENCES [dbo].[ChatGroup] ([Id])

ALTER TABLE [dbo].[ChatGroupMember]  WITH CHECK ADD  CONSTRAINT [FK_ChatGroupMember_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ChatGroupMember]  WITH CHECK ADD  CONSTRAINT [FK_ChatGroupMember_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ChatGroupMember]  WITH CHECK ADD  CONSTRAINT [FK_ChatGroupMember_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])
