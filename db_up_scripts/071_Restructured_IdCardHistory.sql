IF (EXISTS (SELECT * 
                 FROM INFORMATION_SCHEMA.TABLES 
                 WHERE TABLE_SCHEMA = 'dbo' 
                 AND  TABLE_NAME = 'IcardHistory'))
BEGIN
    DELETE FROM IcardHistory
    DROP TABLE [dbo].[IcardHistory];  
END


/****** Object:  Table [dbo].[IdCardHistory]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[IdCardHistory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserRoleId] [int] NULL,
	[Status] [int] NULL,
	[FileUrl] [nvarchar](500) NULL,
	[FileName] [nvarchar](250) NULL,
	[TemplateId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[IdCardHistory]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[IdCardHistory]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])


/****** Object:  Table [dbo].[IdCardHistoryClassMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[IdCardHistoryClassMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ClassId] [int] NULL,
	[IdCardHistoryId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[IdCardHistoryClassMapping]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistoryClassMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[IdCardHistoryClassMapping]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistoryClassMapping_IdCardHistory_IdCardHistoryId] FOREIGN KEY([IdCardHistoryId])
REFERENCES [dbo].[IdCardHistory] ([Id])


/****** Object:  Table [dbo].[IdCardHistorySectionMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[IdCardHistorySectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[SectionId] [int] NULL,
	[IdCardHistoryId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[IdCardHistorySectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistorySectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[IdCardHistorySectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistorySectionMapping_IdCardHistory_IdCardHistoryId] FOREIGN KEY([IdCardHistoryId])
REFERENCES [dbo].[IdCardHistory] ([Id])


/****** Object:  Table [dbo].[IdCardHistoryLocationMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[IdCardHistoryLocationMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[LocationId] [int] NULL,
	[IdCardHistoryId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[IdCardHistoryLocationMapping]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistoryLocationMapping_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

ALTER TABLE [dbo].[IdCardHistoryLocationMapping]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistoryLocationMapping_IdCardHistory_IdCardHistoryId] FOREIGN KEY([IdCardHistoryId])
REFERENCES [dbo].[IdCardHistory] ([Id])


/****** Object:  Table [dbo].[IdCardHistoryUserMapping]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[IdCardHistoryUserMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[IdCardHistoryId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[IdCardHistoryUserMapping]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistoryUserMapping_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[IdCardHistoryUserMapping]  WITH CHECK ADD  CONSTRAINT [FK_IdCardHistoryUserMapping_IdCardHistory_IdCardHistoryId] FOREIGN KEY([IdCardHistoryId])
REFERENCES [dbo].[IdCardHistory] ([Id])