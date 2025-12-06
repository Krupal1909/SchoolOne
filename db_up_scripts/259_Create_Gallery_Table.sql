SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Gallery Table

CREATE TABLE [dbo].[Gallery](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[GalleryCategoryId] [int] NOT NULL,
	[Image] [nvarchar](max) NULL,
	[Date] [datetime2](7) NULL,
    [AcademicYearId] [int] NULL,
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
ALTER TABLE [dbo].[Gallery]  WITH CHECK ADD CONSTRAINT [FK_Gallery_GalleryCategory_GalleryCategoryId] FOREIGN KEY([GalleryCategoryId])
REFERENCES [dbo].[GalleryCategory] ([Id]);

ALTER TABLE [dbo].[Gallery]  WITH CHECK ADD CONSTRAINT [FK_Gallery_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[Gallery]  WITH CHECK ADD CONSTRAINT [FK_Gallery_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[Gallery]  WITH CHECK ADD CONSTRAINT [FK_Gallery_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[Gallery]  WITH CHECK ADD CONSTRAINT [FK_Gallery_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
