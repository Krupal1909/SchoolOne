SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- MonthlyStudyReport Table

CREATE TABLE [dbo].[MonthlyStudyReport](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BranchId] [int] NOT NULL,
	[AcademicYearId] [int] NOT NULL,
	[LocationId] [int] NOT NULL,
	[Month] [int] NOT NULL,
	[ClassId] [int] NOT NULL,
	[SectionId] [int] NOT NULL,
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


ALTER TABLE [dbo].[MonthlyStudyReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyStudyReport_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[MonthlyStudyReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyStudyReport_AcademicYearId_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[MonthlyStudyReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyStudyReport_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id]);

ALTER TABLE [dbo].[MonthlyStudyReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyStudyReport_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[MonthlyStudyReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyStudyReport_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id]);

ALTER TABLE [dbo].[MonthlyStudyReport]  WITH CHECK ADD CONSTRAINT [FK_MonthlyStudyReport_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[MonthlyStudyReport]  WITH CHECK ADD CONSTRAINT [FK_MonthlyStudyReport_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

