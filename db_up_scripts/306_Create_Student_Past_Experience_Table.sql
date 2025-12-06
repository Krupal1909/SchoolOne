SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[StudentPastExperience](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Designation] [nvarchar](max) NULL,
	[CompanyName] [nvarchar](max) NULL,
	[StartDate] [date] NULL,
	[EndDate] [date] NULL,
	[Location] [nvarchar](max) NULL,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[StudentId] [int] NULL,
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

ALTER TABLE [dbo].[StudentPastExperience]  WITH CHECK ADD CONSTRAINT [FK_StudentPastExperience_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[StudentPastExperience]  WITH CHECK ADD CONSTRAINT [FK_StudentPastExperience_Student_StudentId] FOREIGN KEY([StudentId])
REFERENCES [dbo].[Student] ([Id]);

ALTER TABLE [dbo].[StudentPastExperience]  WITH CHECK ADD CONSTRAINT [FK_StudentPastExperience_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[StudentPastExperience]  WITH CHECK ADD CONSTRAINT [FK_StudentPastExperience_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[StudentPastExperience]  WITH CHECK ADD CONSTRAINT [FK_StudentPastExperience_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
