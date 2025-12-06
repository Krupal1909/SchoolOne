SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- MonthlyHealthReportStudentMapping Table

CREATE TABLE [dbo].[MonthlyHealthReportStudentMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[MonthlyHealthReportId] [int] NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[Remarks] [nvarchar](max) NULL,
	[Height] [nvarchar](max) NULL,
	[Weight] [nvarchar](max) NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) 
ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[MonthlyHealthReportStudentMapping] WITH CHECK 
ADD CONSTRAINT [FK_MonthlyHealthReportStudentMapping_MonthlyHealthReport_MonthlyHealthReportId] 
FOREIGN KEY([MonthlyHealthReportId]) REFERENCES [dbo].[MonthlyHealthReport] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReportStudentMapping] WITH CHECK 
ADD CONSTRAINT [FK_MonthlyHealthReportStudentMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] 
FOREIGN KEY([StudentAcademicYearMappingId]) REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReportStudentMapping] WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReportStudentMapping_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReportStudentMapping] WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReportStudentMapping_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
