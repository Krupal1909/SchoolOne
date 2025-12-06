IF OBJECT_ID(N'dbo.UserDocument', N'U') IS NOT NULL  
BEGIN
   DROP TABLE [dbo].[UserDocument];  
END

IF OBJECT_ID(N'dbo.UserDocumentType', N'U') IS NOT NULL  
BEGIN
   DROP TABLE [dbo].[UserDocumentType];  
END


/****** Object:  Table [dbo].[UserDocumentType]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[UserDocumentType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](255) NULL,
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
) ON [PRIMARY]

ALTER TABLE [dbo].[UserDocumentType]  WITH CHECK ADD  CONSTRAINT [FK_UserDocumentType_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[UserDocumentType]  WITH CHECK ADD  CONSTRAINT [FK_UserDocumentType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserDocumentType]  WITH CHECK ADD  CONSTRAINT [FK_UserDocumentType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


/****** Object:  Table [dbo].[UserDocument]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[UserDocument](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[UserDocumentTypeId] [int] NULL,
	[DocumentJson] [nvarchar](max) NULL,
	[Remarks] [nvarchar](250) NULL,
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


ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_UserDocumentType_UserDocumentTypeId] FOREIGN KEY([UserDocumentTypeId])
REFERENCES [dbo].[UserDocumentType] ([Id])

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[UserDocument]  WITH CHECK ADD  CONSTRAINT [FK_UserDocument_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])
