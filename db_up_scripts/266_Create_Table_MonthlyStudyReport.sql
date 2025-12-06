SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- MonthlyHealthReport Table

CREATE TABLE [dbo].[MonthlyHealthReport](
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


ALTER TABLE [dbo].[MonthlyHealthReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReport_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReport_AcademicYearId_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReport_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReport_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReport] WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReport_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReport]  WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReport_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReport]  WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReport_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

