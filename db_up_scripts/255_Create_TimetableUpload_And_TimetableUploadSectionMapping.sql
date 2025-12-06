SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON
-- TimetableUpload
CREATE TABLE [dbo].[TimetableUpload](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ClassId] [int] NOT NULL,
	[ImageFile] [nvarchar](max) NULL,
	[BranchId] [int] NOT NULL,
	[AcademicYearId] [int] NOT NULL,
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

ALTER TABLE [dbo].[TimetableUpload]  WITH CHECK ADD CONSTRAINT [FK_TimetableUpload_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[TimetableUpload]  WITH CHECK ADD CONSTRAINT [FK_TimetableUpload_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[TimetableUpload]  WITH CHECK ADD CONSTRAINT [FK_TimetableUpload_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[TimetableUpload]  WITH CHECK ADD CONSTRAINT [FK_TimetableUpload_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[TimetableUpload]  WITH CHECK ADD CONSTRAINT [FK_TimetableUpload_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);


-- TimetableUploadSectionMapping Table

CREATE TABLE [dbo].[TimetableUploadSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[SectionId] [int] NOT NULL,
	[TimetableUploadId] [int] NOT NULL
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[TimetableUploadSectionMapping]  WITH CHECK ADD CONSTRAINT [FK_TimetableUploadSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])

ALTER TABLE [dbo].[TimetableUploadSectionMapping]  WITH CHECK ADD CONSTRAINT [FK_TimetableUploadSectionMapping_TimetableUpload_TimetableUploadId] FOREIGN KEY([TimetableUploadId])
REFERENCES [dbo].[TimetableUpload] ([Id]);