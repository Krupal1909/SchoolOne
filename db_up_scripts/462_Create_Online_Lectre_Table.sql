SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- OnlineLecture Table

CREATE TABLE [dbo].[OnlineLecture](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](255) NULL,
	[StartTime] [nvarchar](50) NOT NULL,
	[EndTime] [nvarchar](50) NOT NULL,
    [Date] [date] NOT NULL,
 	[Link] [text] NULL,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[LocationId] [int] NULL,
	[BoardId] [int] NULL,
	[ClassId] [int] NULL,
	[SectionId] [int] NULL,
	[SubjectId] [int] NOT NULL,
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

ALTER TABLE [dbo].[OnlineLecture]  WITH CHECK ADD CONSTRAINT [FK_OnlineLecture_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[OnlineLecture]  WITH CHECK ADD CONSTRAINT [FK_OnlineLecture_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[OnlineLecture]  WITH CHECK ADD CONSTRAINT [FK_OnlineLecture_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id]);

ALTER TABLE [dbo].[OnlineLecture]  WITH CHECK ADD CONSTRAINT [FK_OnlineLecture_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id]);

ALTER TABLE [dbo].[OnlineLecture]  WITH CHECK ADD CONSTRAINT [FK_OnlineLecture_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[OnlineLecture]  WITH CHECK ADD CONSTRAINT [FK_OnlineLecture_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id]);

ALTER TABLE [dbo].[OnlineLecture]  WITH CHECK ADD CONSTRAINT [FK_OnlineLecture_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id]);

ALTER TABLE [dbo].[OnlineLecture]  WITH CHECK ADD CONSTRAINT [FK_OnlineLecture_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[OnlineLecture]  WITH CHECK ADD CONSTRAINT [FK_OnlineLecture_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);