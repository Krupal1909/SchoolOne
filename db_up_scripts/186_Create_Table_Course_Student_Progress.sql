SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseStudentProgress Table

CREATE TABLE [dbo].[CourseStudentProgress](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[CourseSubtopicId] [int] NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[CourseStudentProgress] WITH CHECK ADD CONSTRAINT [FK_CourseStudentProgress_CourseSubtopic_CourseSubtopicId] FOREIGN KEY([CourseSubtopicId])
REFERENCES [dbo].[CourseSubtopic] ([Id]);

ALTER TABLE [dbo].[CourseStudentProgress] WITH CHECK ADD CONSTRAINT [FK_CourseStudentProgress_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);