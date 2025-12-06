SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseStudentEnrollment Table

CREATE TABLE [dbo].[CourseStudentEnrollment](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[CourseId] [int] NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[StartDate] [date] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[CourseStudentEnrollment] WITH CHECK ADD CONSTRAINT [FK_CourseStudentEnrollment_Course_CourseId] FOREIGN KEY([CourseId])
REFERENCES [dbo].[Course] ([Id]);

ALTER TABLE [dbo].[CourseStudentEnrollment] WITH CHECK ADD CONSTRAINT [FK_CourseStudentEnrollment_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);