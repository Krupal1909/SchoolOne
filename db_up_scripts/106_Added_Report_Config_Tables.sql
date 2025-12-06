IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'IsOptional' AND OBJECT_ID = OBJECT_ID(N'Subject'))
BEGIN
    Alter Table [Subject] ADD [IsOptional] [BIT] NOT NULL DEFAULT 0
END


/****** Object:  Table [dbo].[ReportCardConfig]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ReportCardConfig](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [Title] [nvarchar](50) NULL,
    [LocationId] [int] NULL,
    [BoardId] [int] NULL,
    [ClassId] [int] NULL,
    [InternalCount] [int] NULL,
    [IsPracticalOfInternal] [bit] NOT NULL DEFAULT 0,
    [IsHalfYearly] [bit] NOT NULL DEFAULT 0,
    [IsPracticalOfHalfYearly] [bit] NOT NULL DEFAULT 0,
    [IsYearlyExam] [bit] NOT NULL DEFAULT 0,
    [IsPracticalOfYearly] [bit] NOT NULL DEFAULT 0,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
    [IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ReportCardConfig]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfig_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

ALTER TABLE [dbo].[ReportCardConfig]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfig_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[ReportCardConfig]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfig_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id])

ALTER TABLE [dbo].[ReportCardConfig]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfig_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[ReportCardConfig]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfig_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ReportCardConfig]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfig_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ReportCardConfig]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfig_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


/****** Object:  Table [dbo].[ReportCardConfigSection]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ReportCardConfigSection](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [ReportCardConfigId] [int] NULL,
    [SectionId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ReportCardConfigSection]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfigSection_ReportCardConfig_ReportCardConfigId] FOREIGN KEY([ReportCardConfigId])
REFERENCES [dbo].[ReportCardConfig] ([Id])

ALTER TABLE [dbo].[ReportCardConfigSection]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfigSection_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])


/****** Object:  Table [dbo].[ReportCardConfigExamType]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ReportCardConfigExamType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [ReportCardConfigId] [int] NULL,
    [ExamType] [int] NULL,
    [ExamNo] [int] NULL,
    [CustomColumnName] [nvarchar](50) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ReportCardConfigExamType]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfigExamType_ReportCardConfig_ReportCardConfigId] FOREIGN KEY([ReportCardConfigId])
REFERENCES [dbo].[ReportCardConfig] ([Id])


/****** Object:  Table [dbo].[ReportCardConfigExam]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ReportCardConfigExam](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [ReportCardConfigExamTypeId] [int] NULL,
    [SubjectId] [int] NULL,
    [ExamId] [int] NULL,
    [TotalMarks] [int] NULL,
    [IsPractical] [bit] NOT NULL DEFAULT 0,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ReportCardConfigExam]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfigExam_ReportCardConfigExamType_ReportCardConfigExamTypeId] FOREIGN KEY([ReportCardConfigExamTypeId])
REFERENCES [dbo].[ReportCardConfigExamType] ([Id])

ALTER TABLE [dbo].[ReportCardConfigExam]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfigExam_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])

ALTER TABLE [dbo].[ReportCardConfigExam]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardConfigExam_Exam_ExamId] FOREIGN KEY([ExamId])
REFERENCES [dbo].[Exam] ([Id])


/****** Object:  Table [dbo].[ReportCardConfigExamPercentage]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ReportCardConfigExamPercentage](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [ReportCardConfigExamIds] [nvarchar](250) NULL,
    [CalculationType] [int] NULL,
    [Percentage] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"label":"Manage Dashboard","access":"w","module":"General"},{"label":"Manage Calendar","access":"w","module":"General"},{"label":"Manage Location","access":"w","module":"Master Data"},{"label":"Manage Board","access":"w","module":"Master Data"},{"label":"Manage School","access":"w","module":"Master Data"},{"label":"Manage Section","access":"w","module":"Master Data"},{"label":"Manage Subject","access":"w","module":"Master Data"},{"label":"Manage Class","access":"w","module":"Master Data"},{"label":"Manage Class Room","access":"w","module":"Master Data"},{"label":"Manage Timing Set","access":"w","module":"Academic"},{"label":"Manage Timetable","access":"w","module":"Academic"},{"label":"Manage Syllabus","access":"w","module":"Academic"},{"label":"Manage Study Material","access":"w","module":"Academic"},{"label":"Manage Assignment","access":"w","module":"Academic"},{"label":"Manage Assignment Remark","access":"w","module":"Academic"},{"label":"Manage Grade Set","access":"w","module":"Academic"},{"label":"Manage Exam","access":"w","module":"Academic"},{"label":"Manage Exam Mark","access":"w","module":"Academic"},{"label":"Manage Student Assessment","access":"w","module":"Report"},{"label":"Manage Result Configuration","access":"w","module":"Academic"},{"label":"Generate Result","access":"w","module":"Academic"},{"label":"Download Result","access":"w","module":"Academic"},{"label":"Can Move Student","access":"w","module":"Academic"},{"label":"Manage Principal","access":"w","module":"User"},{"label":"Manage Admin","access":"w","module":"User"},{"label":"Manage Faculty","access":"w","module":"User"},{"label":"Manage Student","access":"w","module":"User"},{"label":"Manage Driver","access":"w","module":"User"},{"label":"Manage Agent","access":"w","module":"User"},{"label":"Manage User Document","access":"w","module":"User"},{"label":"Manage Manual Attendance","access":"w","module":"Attendance"},{"label":"Apply Leave","access":"w","module":"Attendance"},{"label":"Approve Leave","access":"w","module":"Attendance"},{"label":"Manage Holiday","access":"w","module":"Attendance"},{"label":"Manage Discount","access":"w","module":"Fees"},{"label":"Manage Fees","access":"w","module":"Fees"},{"label":"Manage Fees Payment","access":"w","module":"Fees"},{"label":"Manage Bank","access":"w","module":"Fees"},{"label":"Manage PTM","access":"w","module":"Activity"},{"label":"Manage Book","access":"w","module":"Library"},{"label":"Issue Book","access":"w","module":"Library"},{"label":"Manage Book Author","access":"w","module":"Library"},{"label":"Manage Book Publication","access":"w","module":"Library"},{"label":"Manage Book Category","access":"w","module":"Library"},{"label":"Manage Task","access":"w","module":"Task"},{"label":"Manage Addition Deduction","access":"w","module":"Payroll"},{"label":"Generate Payslip","access":"w","module":"Payroll"},{"label":"Download Payslip","access":"w","module":"Payroll"},{"label":"Manage Store Category","access":"w","module":"Inventory"},{"label":"Manage Store Type","access":"w","module":"Inventory"},{"label":"Manage Item Category","access":"w","module":"Inventory"},{"label":"Manage Store Item","access":"w","module":"Inventory"},{"label":"Manage Supplier Type","access":"w","module":"Inventory"},{"label":"Manage Supplier","access":"w","module":"Inventory"},{"label":"Manage Item Request","access":"w","module":"Inventory"},{"label":"Manage Purchase Order","access":"w","module":"Inventory"},{"label":"Manage GRN","access":"w","module":"Inventory"},{"label":"Manage Billing and Invoice","access":"w","module":"Inventory"},{"label":"Generate Inventory Report","access":"w","module":"Report"},{"label":"Generate ID Card","access":"w","module":"User"},{"label":"Manage Notes","access":"w","module":"Other"},{"label":"Manage Complaint","access":"w","module":"Other"},{"label":"Manage Meeting","access":"w","module":"Other"},{"label":"Manage Hostel","access":"w","module":"Other"},{"label":"Manage Notice Board","access":"w","module":"Other"},{"label":"Manage Daily Expense","access":"w","module":"Other"},{"label":"Manage Daily Income","access":"w","module":"Other"},{"label":"Manage Visitor Log","access":"w","module":"Other"},{"label":"Manage Audit Log","access":"r","module":"Other"},{"label":"Manage Opinion Poll","access":"w","module":"Other"},{"label":"Answer Opinion Poll","access":"w","module":"Other"},{"label":"Manage Feedback","access":"w","module":"Other"},{"label":"Fill Feedback","access":"w","module":"Other"},{"label":"Manage Attendance Weekly Report","access":"w","module":"Report"},{"label":"Manage Assignment Weekly Report","access":"w","module":"Report"},{"label":"Manage Assignment Report","access":"w","module":"Report"},{"label":"Manage Exam Report","access":"w","module":"Report"},{"label":"Manage Student Individual Report","access":"w","module":"Report"},{"label":"Manage Fees Report","access":"w","module":"Report"},{"label":"Manage Notification Setting","access":"w","module":"Setting"},{"label":"Manage General Setting","access":"w","module":"Setting"},{"label":"Manage Academic Year","access":"w","module":"Setting"},{"label":"Manage Permission Set","access":"w","module":"Setting"},{"label":"Manage Beacon Gateway","access":"w","module":"Setting"},{"label":"Manage Report History","access":"w","module":"Report"}, {"label":"Generate Hall Ticket","access":"w","module":"Exam"}, {"label":"Manage Report Card","access":"w","module":"Report"}]' where  RoleId= 4
UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"label":"Manage Dashboard","access":"w","module":"General"},{"label":"Manage Calendar","access":"w","module":"General"},{"label":"Manage Location","access":"w","module":"Master Data"},{"label":"Manage Board","access":"w","module":"Master Data"},{"label":"Manage School","access":"w","module":"Master Data"},{"label":"Manage Section","access":"w","module":"Master Data"},{"label":"Manage Subject","access":"w","module":"Master Data"},{"label":"Manage Class","access":"w","module":"Master Data"},{"label":"Manage Class Room","access":"w","module":"Master Data"},{"label":"Manage Timing Set","access":"w","module":"Academic"},{"label":"Manage Timetable","access":"w","module":"Academic"},{"label":"Manage Syllabus","access":"w","module":"Academic"},{"label":"Manage Study Material","access":"w","module":"Academic"},{"label":"Manage Assignment","access":"w","module":"Academic"},{"label":"Manage Assignment Remark","access":"w","module":"Academic"},{"label":"Manage Grade Set","access":"w","module":"Academic"},{"label":"Manage Exam","access":"w","module":"Academic"},{"label":"Manage Exam Mark","access":"w","module":"Academic"},{"label":"Manage Student Assessment","access":"w","module":"Report"},{"label":"Manage Result Configuration","access":"w","module":"Academic"},{"label":"Generate Result","access":"w","module":"Academic"},{"label":"Download Result","access":"w","module":"Academic"},{"label":"Can Move Student","access":"w","module":"Academic"},{"label":"Manage Principal","access":"r","module":"User"},{"label":"Manage Admin","access":"r","module":"User"},{"label":"Manage Faculty","access":"w","module":"User"},{"label":"Manage Student","access":"w","module":"User"},{"label":"Manage Driver","access":"w","module":"User"},{"label":"Manage Agent","access":"w","module":"User"},{"label":"Manage User Document","access":"w","module":"User"},{"label":"Manage Manual Attendance","access":"w","module":"Attendance"},{"label":"Apply Leave","access":"w","module":"Attendance"},{"label":"Approve Leave","access":"w","module":"Attendance"},{"label":"Manage Holiday","access":"w","module":"Attendance"},{"label":"Manage Discount","access":"w","module":"Fees"},{"label":"Manage Fees","access":"w","module":"Fees"},{"label":"Manage Fees Payment","access":"w","module":"Fees"},{"label":"Manage Bank","access":"w","module":"Fees"},{"label":"Manage PTM","access":"w","module":"Activity"},{"label":"Manage Book","access":"w","module":"Library"},{"label":"Issue Book","access":"w","module":"Library"},{"label":"Manage Book Author","access":"w","module":"Library"},{"label":"Manage Book Publication","access":"w","module":"Library"},{"label":"Manage Book Category","access":"w","module":"Library"},{"label":"Manage Task","access":"w","module":"Task"},{"label":"Manage Addition Deduction","access":"w","module":"Payroll"},{"label":"Generate Payslip","access":"w","module":"Payroll"},{"label":"Download Payslip","access":"w","module":"Payroll"},{"label":"Manage Store Category","access":"w","module":"Inventory"},{"label":"Manage Store Type","access":"w","module":"Inventory"},{"label":"Manage Item Category","access":"w","module":"Inventory"},{"label":"Manage Store Item","access":"w","module":"Inventory"},{"label":"Manage Supplier Type","access":"w","module":"Inventory"},{"label":"Manage Supplier","access":"w","module":"Inventory"},{"label":"Manage Item Request","access":"w","module":"Inventory"},{"label":"Manage Purchase Order","access":"w","module":"Inventory"},{"label":"Manage GRN","access":"w","module":"Inventory"},{"label":"Manage Billing and Invoice","access":"w","module":"Inventory"},{"label":"Generate Inventory Report","access":"w","module":"Report"},{"label":"Generate ID Card","access":"w","module":"User"},{"label":"Manage Notes","access":"w","module":"Other"},{"label":"Manage Complaint","access":"w","module":"Other"},{"label":"Manage Meeting","access":"w","module":"Other"},{"label":"Manage Hostel","access":"w","module":"Other"},{"label":"Manage Notice Board","access":"w","module":"Other"},{"label":"Manage Daily Expense","access":"w","module":"Other"},{"label":"Manage Daily Income","access":"w","module":"Other"},{"label":"Manage Visitor Log","access":"w","module":"Other"},{"label":"Manage Audit Log","access":"r","module":"Other"},{"label":"Manage Opinion Poll","access":"w","module":"Other"},{"label":"Answer Opinion Poll","access":"w","module":"Other"},{"label":"Manage Feedback","access":"w","module":"Other"},{"label":"Fill Feedback","access":"w","module":"Other"},{"label":"Manage Attendance Weekly Report","access":"w","module":"Report"},{"label":"Manage Assignment Weekly Report","access":"w","module":"Report"},{"label":"Manage Assignment Report","access":"w","module":"Report"},{"label":"Manage Exam Report","access":"w","module":"Report"},{"label":"Manage Student Individual Report","access":"w","module":"Report"},{"label":"Manage Fees Report","access":"w","module":"Report"},{"label":"Manage Notification Setting","access":"r","module":"Setting"},{"label":"Manage General Setting","access":"r","module":"Setting"},{"label":"Manage Academic Year","access":"r","module":"Setting"},{"label":"Manage Permission Set","access":"r","module":"Setting"},{"label":"Manage Beacon Gateway","access":"r","module":"Setting"},{"label":"Manage Report History","access":"w","module":"Report"}, {"label":"Generate Hall Ticket","access":"w","module":"Exam"}, {"label":"Manage Report Card","access":"w","module":"Report"}]' where RoleId = 5