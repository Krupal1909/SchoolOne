-- Guardian Detail
CREATE TABLE [dbo].[SiblingDetail](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FirstName] [nvarchar](255) NOT NULL,
	[LastName] [nvarchar](255) NULL,
	[Board] [nvarchar](255) NULL,
	[Class] [nvarchar](255) NULL,
	[School] [nvarchar](255) NULL,
	[Gender] [int] NULL,
	[ImageFile] [nvarchar](max) NULL,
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

ALTER TABLE [dbo].[SiblingDetail]  WITH CHECK ADD CONSTRAINT [FK_SiblingDetail_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[SiblingDetail]  WITH CHECK ADD CONSTRAINT [FK_SiblingDetail_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


-- StudentSiblingMapping Table

CREATE TABLE [dbo].[StudentSiblingMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[SiblingDetailId] [int] NOT NULL
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[StudentSiblingMapping]  WITH CHECK ADD CONSTRAINT [FK_StudentSiblingMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[StudentSiblingMapping]  WITH CHECK ADD CONSTRAINT [FK_StudentSiblingMapping_SiblingDetail_SiblingDetailId] FOREIGN KEY([SiblingDetailId])
REFERENCES [dbo].[SiblingDetail] ([Id]);