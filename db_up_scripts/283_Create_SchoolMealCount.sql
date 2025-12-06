SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- SchoolMealCount Table

CREATE TABLE [dbo].[SchoolMealCount](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[LocationId] [int] NULL,
	[ClassId] [int] NOT NULL,
	[Count] [int] NOT NULL default 0,
	[Date] [date] NOT NULL,
	[BranchId] [int] NOT NULL,
	[AcademicYearId] [int] NOT NULL,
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


ALTER TABLE [dbo].[SchoolMealCount] WITH CHECK ADD CONSTRAINT [FK_SchoolMealCount_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id]);

ALTER TABLE [dbo].[SchoolMealCount] WITH CHECK ADD CONSTRAINT [FK_SchoolMealCount_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[SchoolMealCount] WITH CHECK ADD CONSTRAINT [FK_SchoolMealCount_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[SchoolMealCount] WITH CHECK ADD CONSTRAINT [FK_SchoolMealCount_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[SchoolMealCount]  WITH CHECK ADD CONSTRAINT [FK_SchoolMealCount_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[SchoolMealCount]  WITH CHECK ADD CONSTRAINT [FK_SchoolMealCount_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

