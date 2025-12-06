SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[SchoolAuthorities](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[InstituteId] [int] NOT NULL,
	[Salutation] [nvarchar](300) NULL,
	[FirstName] [nvarchar](max) NOT NULL,
	[LastName] [nvarchar](max) NOT NULL,
	[Role] [nvarchar](300) NULL,
	[Designation] [nvarchar](300) NULL,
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

ALTER TABLE [dbo].[SchoolAuthorities]  WITH CHECK ADD CONSTRAINT [FK_SchoolAuthorities_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[SchoolAuthorities]  WITH CHECK ADD  CONSTRAINT [FK_SchoolAuthorities_Institute_InstituteId] FOREIGN KEY([InstituteId])
REFERENCES [dbo].[Institute] ([Id])

ALTER TABLE [dbo].[SchoolAuthorities]  WITH CHECK ADD CONSTRAINT [FK_SchoolAuthorities_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[SchoolAuthorities]  WITH CHECK ADD CONSTRAINT [FK_SchoolAuthorities_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[SchoolAuthorities]  WITH CHECK ADD CONSTRAINT [FK_SchoolAuthorities_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);