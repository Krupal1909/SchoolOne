SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Course Table

CREATE TABLE [dbo].[Course](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](100) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Overview] [nvarchar](max) NULL,
	[Skills] [nvarchar](max) NULL,
	[LocationId] [int] NOT NULL,
	[BoardId] [int] NOT NULL,
	[ClassId] [int] NOT NULL,
	[SubjectId] [int] NOT NULL,
	[BranchId] [int] NOT NULL,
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


ALTER TABLE [dbo].[Course] WITH CHECK ADD CONSTRAINT [FK_Course_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[Course] WITH CHECK ADD CONSTRAINT [FK_Course_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id]);

ALTER TABLE [dbo].[Course] WITH CHECK ADD CONSTRAINT [FK_Course_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id]);

ALTER TABLE [dbo].[Course] WITH CHECK ADD CONSTRAINT [FK_Course_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[Course] WITH CHECK ADD CONSTRAINT [FK_Course_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id]);

ALTER TABLE [dbo].[Course]  WITH CHECK ADD CONSTRAINT [FK_Course_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[Course]  WITH CHECK ADD CONSTRAINT [FK_Course_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


-- Course Section Mapping

CREATE TABLE [dbo].[CourseSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[CourseId] [int] NOT NULL,
	[SectionId] [int] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[CourseSectionMapping] WITH CHECK ADD CONSTRAINT [FK_CourseSectionMapping_Course_CourseId] FOREIGN KEY([CourseId])
REFERENCES [dbo].[Course] ([Id]);

ALTER TABLE [dbo].[CourseSectionMapping] WITH CHECK ADD CONSTRAINT [FK_CourseSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id]);



-- Course Section Mapping

CREATE TABLE [dbo].[CourseStudyMaterial](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](100) NOT NULL,
	[DocumentURL] [nvarchar](max) NOT NULL,
	[CourseId] [int] NOT NULL,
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

ALTER TABLE [dbo].[CourseStudyMaterial] WITH CHECK ADD CONSTRAINT [FK_CourseStudyMaterial_Course_CourseId] FOREIGN KEY([CourseId])
REFERENCES [dbo].[Course] ([Id]);

ALTER TABLE [dbo].[CourseStudyMaterial]  WITH CHECK ADD CONSTRAINT [FK_CourseStudyMaterial_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[CourseStudyMaterial]  WITH CHECK ADD CONSTRAINT [FK_CourseStudyMaterial_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);




