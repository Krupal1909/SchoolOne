SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- SyllabusUpload Table

CREATE TABLE [dbo].[SyllabusUpload](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ClassId] [int] NOT NULL,
	[SubjectId] [int] NOT NULL,
	[File] [nvarchar](max) NULL,
	[BranchId] [int] NULL,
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
ALTER TABLE [dbo].[SyllabusUpload]  WITH CHECK ADD CONSTRAINT [FK_SyllabusUpload_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[SyllabusUpload]  WITH CHECK ADD CONSTRAINT [FK_SyllabusUpload_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[SyllabusUpload]  WITH CHECK ADD CONSTRAINT [FK_SyllabusUpload_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id]);

ALTER TABLE [dbo].[SyllabusUpload]  WITH CHECK ADD CONSTRAINT [FK_SyllabusUpload_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[SyllabusUpload]  WITH CHECK ADD CONSTRAINT [FK_SyllabusUpload_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
