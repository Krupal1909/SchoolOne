DROP TABLE FeesPayment
DROP TABLE FeesFeesTypeMapping
DROP TABLE Fees
DROP TABLE FeesType

/****** Object:  Table [dbo].[Fees]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Fees](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](250) NULL,
	[Amount] [int] NULL,
	[LocationId] [int] NULL,
	[BoardId] [int] NULL,
	[ClassId] [int] NULL,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id])

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Fees]  WITH CHECK ADD  CONSTRAINT [FK_Fees_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


/****** Object:  Table [dbo].[FeesSectionMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesSectionMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesId] [int] NULL,
	[SectionId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesSectionMapping_Fees_FeesId] FOREIGN KEY([FeesId])
REFERENCES [dbo].[Fees] ([Id])

ALTER TABLE [dbo].[FeesSectionMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesSectionMapping_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id])


/****** Object:  Table [dbo].[FeesSubjectMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesSubjectMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesId] [int] NULL,
	[SubjectId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesSubjectMapping_Fees_FeesId] FOREIGN KEY([FeesId])
REFERENCES [dbo].[Fees] ([Id])

ALTER TABLE [dbo].[FeesSubjectMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesSubjectMapping_Subject_SubjectId] FOREIGN KEY([SubjectId])
REFERENCES [dbo].[Subject] ([Id])



/****** Object:  Table [dbo].[FeesStudentAcademicYearMappingMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesStudentAcademicYearMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Fees1Id] [int] NULL,
	[Fees2Id] [int] NULL,
	[Fees3Id] [int] NULL,
	[StudentAcademicYearMappingId] [int] NULL,
    [TotalAmount] [int] NULL,
    [AlreadyPaid] [int] NULL,
	[AdminDiscount] [int] NULL,
	[Note] [nvarchar](500) NULL,
	[CD1] [int] NULL,
	[CD2] [int] NULL,
	[SD] [int] NULL,
	[FeesDiscountId] [int] NULL,
	[DiscountAmount] [int] NULL,
	[PayableAmount] [int] NULL,
	[IsPartPayment] [bit] NOT NULL DEFAULT 0,
	[TotalParts] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesStudentAcademicYearMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentAcademicYearMapping_Fees_Fees1Id] FOREIGN KEY([Fees1Id])
REFERENCES [dbo].[Fees] ([Id])

ALTER TABLE [dbo].[FeesStudentAcademicYearMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentAcademicYearMapping_Fees_Fees2Id] FOREIGN KEY([Fees2Id])
REFERENCES [dbo].[Fees] ([Id])

ALTER TABLE [dbo].[FeesStudentAcademicYearMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentAcademicYearMapping_Fees_Fees3Id] FOREIGN KEY([Fees3Id])
REFERENCES [dbo].[Fees] ([Id])

ALTER TABLE [dbo].[FeesStudentAcademicYearMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentAcademicYearMapping_Discount_FeesDiscountId] FOREIGN KEY([FeesDiscountId])
REFERENCES [dbo].[Discount] ([Id])

ALTER TABLE [dbo].[FeesStudentAcademicYearMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentAcademicYearMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])



/****** Object:  Table [dbo].[FeesPayment]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesPayment](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesStudentAcademicYearMappingId] [INT] NULL,
	[IsPartPayment] [bit] NOT NULL DEFAULT 0,
	[PartNo] [int] NULL,
	[PayableAmount] [int] NULL,
	[AmountPaid] [int] NULL,
	[DueDate] [date] NULL,
	[PaymentStatus] [int] NULL,
	[Status] [int] NULL,
	[PaymentMethod] [int] NULL,
	[BankName] [nvarchar](500) NULL,
	[ChequeNo] [nvarchar](50) NULL,
	[ChequeDate] [date] NULL,
	[TransactionDate] [date] NULL,
	[TransactionNo] [nvarchar](250) NULL,
	[TransactionType] [int] NULL,
	[OrderId] [nvarchar](100) NULL,
	[Receipt] [nvarchar](100) NULL,
	[PaymentId] [nvarchar](100) NULL,
	[PaymentSignature] [nvarchar](100) NULL,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_FeesStudentAcademicYearMapping_FeesStudentAcademicYearMappingId] FOREIGN KEY([FeesStudentAcademicYearMappingId])
REFERENCES [dbo].[FeesStudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[FeesPayment]  WITH CHECK ADD  CONSTRAINT [FK_FeesPayment_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])



UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"index":3,"label":"Manage Attendance","access":"r"}, {"index":4,"label":"Manage Manual Attendance","access":"r"}, {"index":5,"label":"Manage Timetable","access":"r"}, {"index":6,"label":"Manage Meetings","access":"r"}, {"index":7,"label":"Manage Exam","access":"r"}, {"index":8,"label":"Manage Marks","access":"r"}, {"index":9,"label":"Manage Ptm","access":"r"}, {"index":10,"label":"Manage Books","access":"r"}, {"index":11,"label":"Manage Notes","access":"w"}, {"index":12,"label":"Manage Leave","access":"w"}, {"index":13,"label":"Manage Seminar And Workshops","access":"r"}, {"index":14,"label":"Manage Functions","access":"r"}, {"index":15,"label":"Manage Holidays","access":"r"}, {"index":16,"label":"Manage Task","access":"w"}, {"index":17,"label":"Upload Assignment","access":"w"}, {"index":18,"label":"Manage Complaint","access":"w"}, {"index":19,"label":"Manage Study Material","access":"w"}, {"index":20,"label":"Manage Syllabus","access":"r"}, {"index":21,"label":"Give Exam","access":"w"},{"index":22,"label":"Download Result","access":"w"},{"index":23,"label":"Upload User Document","access":"w"},{"index":24,"label":"Manage Calendar","access":"w"},{"index":25,"label":"Manage Notice Board","access":"r"},{"index":26,"label":"Download Study Material","access":"w"},{"index":27,"label":"Manage Fees Payment","access":"r"},{"index":28,"label":"Manage Event","access":"r"},{"index":29,"label":"Manage Mail","access":"w"},{"index":30,"label":"Can Issue Book","access":"r"},{"index":41,"label":"Can Review Book","access":"w"},{"index":42,"label":"Pay Fees","access":"w"}, {"index":43,"label":"Manage Activities","access":"r"}, {"index":44,"label":"Manage Location","access":"r"}]' where RoleId = 7

UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"index":1,"label":"Manage Sections","access":"r"}, {"index":2,"label":"Manage Student User","access":"w"}, {"index":3,"label":"Manage Classes","access":"r"}, {"index":4,"label":"Manage Subjects","access":"r"}, {"index":5,"label":"Manage Attendance","access":"w"}, {"index":6,"label":"Manage Manual Attendance","access":"w"}, {"index":7,"label":"Manage Timetable","access":"w"}, {"index":8,"label":"Manage Meetings","access":"r"}, {"index":9,"label":"Manage Mail","access":"w"}, {"index":10,"label":"Manage Exam","access":"w"}, {"index":11,"label":"Manage Marks","access":"w"}, {"index":12,"label":"Manage Ptm","access":"w"}, {"index":13,"label":"Manage Books","access":"r"}, {"index":14,"label":"Manage Notes","access":"w"}, {"index":15,"label":"Manage Leave","access":"w"}, {"index":16,"label":"Manage Seminar And Workshops","access":"w"}, {"index":17,"label":"Manage Observations","access":"w"}, {"index":18,"label":"Manage Functions","access":"r"}, {"index":19,"label":"Manage Holidays","access":"r"}, {"index":20,"label":"Manage Task","access":"w"}, {"index":22,"label":"Manage Assignment","access":"w"}, {"index":23,"label":"Manage Complaint","access":"w"}, {"index":24,"label":"Manage Study Material","access":"w"}, {"index":25,"label":"Manage Syllabus","access":"w"}, {"index":26,"label":"Manage Question Paper & Marks","access":"w"},{"index":27,"label":"Generate Result","access":"w"},{"index":28,"label":"Download Result","access":"w"},{"index":29,"label":"Manage Assignment","access":"w"},{"index":30,"label":"Upload User Document","access":"w"},{"index":31,"label":"Manage Inventory Request-Item","access":"w"},{"index":32,"label":"Manage Calendar","access":"w"},{"index":33,"label":"Manage Notice Board","access":"w"},{"index":34,"label":"Upload Study Material","access":"w"},{"index":35,"label":"Manage Fees Payment","access":"r"},{"index":36,"label":"View Payslip","access":"w"},{"index":37,"label":"Manage Event","access":"r"},{"index":38,"label":"Manage Opinion Poll","access":"n"},{"index":39,"label":"Manage Feedback","access":"n"},{"index":40,"label":"Can Issue Book","access":"r"},{"index":41,"label":"Can Review Book","access":"w"},{"index":42,"label":"Can View Confidential User Details","access":"n"},{"index":43,"label":"Manage Class Room","access":"r"}, {"index":45,"label":"Manage Activities","access":"r"}, {"index":46,"label":"Manage Activity Types","access":"r"}, {"index":47,"label":"Manage Location","access":"r"}, {"index":48,"label":"Manage Board","access":"r"}, {"index":49,"label":"Manage School","access":"r"}]' where RoleId = 6

UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"index":1,"label":"Manage Admission Test","access":"w"}, {"index":2,"label":"Manage Admission Inquiry","access":"w"}, {"index":3,"label":"Manage Staff Application","access":"w"}, {"index":4,"label":"Manage Staff Vacancy","access":"w"}, {"index":5,"label":"Manage Admin And Management User","access":"r"}, {"index":6,"label":"Manage Faculty User","access":"w"}, {"index":7,"label":"Manage Student User","access":"w"}, {"index":8,"label":"Manage Driver User","access":"w"}, {"index":9,"label":"Manage Classes","access":"w"}, {"index":10,"label":"Manage Subjects","access":"w"}, {"index":11,"label":"Manage Attendance","access":"w"}, {"index":12,"label":"Manage Manual Attendance","access":"w"}, {"index":13,"label":"Manage Timing Set","access":"w"},{"index":14,"label":"Manage Timeset Allocation","access":"w"},{"index":15,"label":"Manage Timetable","access":"w"}, {"index":16,"label":"Manage Meetings","access":"w"}, {"index":17,"label":"Manage Mail","access":"w"}, {"index":18,"label":"Manage Exam","access":"w"}, {"index":19,"label":"Manage Marks","access":"w"}, {"index":20,"label":"Manage Ptm","access":"w"}, {"index":21,"label":"Manage Books","access":"w"}, {"index":22,"label":"Manage Sections","access":"w"}, {"index":23,"label":"Manage Notes","access":"w"}, {"index":24,"label":"Manage Leave","access":"w"}, {"index":25,"label":"Manage Seminar And Workshops","access":"w"}, {"index":26,"label":"Manage Observations","access":"w"}, {"index":27,"label":"Manage Functions","access":"w"}, {"index":28,"label":"Manage Holidays","access":"w"}, {"index":29,"label":"Manage Task","access":"w"}, {"index":30,"label":"Manage Agents","access":"w"}, {"index":31,"label":"Manage Buses","access":"w"}, {"index":32,"label":"Manage Assignment","access":"w"}, {"index":33,"label":"Manage Hostel","access":"w"}, {"index":34,"label":"Manage Complaint","access":"w"}, {"index":35,"label":"Manage Study Material","access":"w"}, {"index":36,"label":"Manage Syllabus","access":"w"}, {"index":37,"label":"Manage Grades","access":"w"}, {"index":38,"label":"Manage Fees","access":"w"}, {"index":39,"label":"Manage Question Paper & Marks","access":"w"},{"index":40,"label":"Generate Result","access":"w"},{"index":41,"label":"Download Result","access":"w"},{"index":42,"label":"Manage Assignment","access":"w"},{"index":43,"label":"Manage Visitor Logs","access":"w"},{"index":44,"label":"Manage User Document","access":"w"},{"index":45,"label":"Manage Inventory Store","access":"w"},{"index":46,"label":"Manage Inventory Item","access":"w"},{"index":47,"label":"Manage Inventory Supplier","access":"w"},{"index":48,"label":"Manage Inventory Request-Item","access":"w"},{"index":49,"label":"Manage Inventory Purchase-Order","access":"w"},{"index":50,"label":"Manage Inventory GRN","access":"w"},{"index":51,"label":"Manage Inventory Billing-Invoice","access":"w"},{"index":52,"label":"Manage Calendar","access":"w"},{"index":53,"label":"Manage Notice Board","access":"w"},{"index":54,"label":"Upload Study Material","access":"w"},{"index":55,"label":"Manage Fees Payment","access":"w"},{"index":56,"label":"Manage Inventory Reports","access":"w"},{"index":57,"label":"Manage Addition Deduction","access":"r"},{"index":58,"label":"Run Payroll","access":"n"},{"index":59,"label":"View Payslip","access":"w"},{"index":60,"label":"Manage Daily Expense","access":"w"},{"index":61,"label":"Manage Event","access":"w"},{"index":62,"label":"Manage Opinion Poll","access":"w"},{"index":63,"label":"Generate I-Card","access":"w"},{"index":64,"label":"Generate Certificate","access":"w"},{"index":65,"label":"Manage Feedback","access":"w"},{"index":66,"label":"Can Move Students","access":"w"},{"index":67,"label":"Can Issue Book","access":"w"},{"index":68,"label":"Can Review Book","access":"w"},{"index":69,"label":"Can View Confidential User Details","access":"n"},{"index":70,"label":"Manage Academic Year","access":"w"},{"index":71,"label":"Manage Class Room","access":"w"},{"index":72,"label":"Approve Fees Payment","access":"w"},{"index":74,"label":"Manage Query","access":"r"}, {"index":75,"label":"Manage Activities","access":"w"}, {"index":75,"label":"Manage Activity Types","access":"w"}, {"index":76,"label":"Manage Location","access":"w"}, {"index":77,"label":"Manage Board","access":"w"}, {"index":78,"label":"Manage School","access":"w"}]' where RoleId = 5

UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"index":1,"label":"Manage Admission Test","access":"w"}, {"index":2,"label":"Manage Admission Inquiry","access":"w"}, {"index":3,"label":"Manage Staff Application","access":"w"}, {"index":4,"label":"Manage Staff Vacancy","access":"w"}, {"index":5,"label":"Manage Admin And Management User","access":"w"}, {"index":6,"label":"Manage Faculty User","access":"w"}, {"index":7,"label":"Manage Student User","access":"w"}, {"index":8,"label":"Manage Driver User","access":"w"}, {"index":9,"label":"Manage Classes","access":"w"}, {"index":10,"label":"Manage Subjects","access":"w"}, {"index":11,"label":"Manage Attendance","access":"w"}, {"index":12,"label":"Manage Manual Attendance","access":"w"}, {"index":13,"label":"Manage Timing Set","access":"w"},{"index":14,"label":"Manage Timeset Allocation","access":"w"},{"index":15,"label":"Manage Timetable","access":"w"}, {"index":16,"label":"Manage Meetings","access":"w"}, {"index":17,"label":"Manage Mail","access":"w"}, {"index":18,"label":"Manage Exam","access":"w"}, {"index":19,"label":"Manage Marks","access":"w"}, {"index":20,"label":"Manage Ptm","access":"w"}, {"index":21,"label":"Manage Books","access":"w"}, {"index":22,"label":"Manage Sections","access":"w"}, {"index":23,"label":"Manage Notes","access":"w"}, {"index":24,"label":"Manage Leave","access":"w"}, {"index":25,"label":"Manage Seminar And Workshops","access":"w"}, {"index":26,"label":"Manage Observations","access":"w"}, {"index":27,"label":"Manage Functions","access":"w"}, {"index":28,"label":"Manage Holidays","access":"w"}, {"index":29,"label":"Manage Task","access":"w"}, {"index":30,"label":"Manage Agents","access":"w"}, {"index":31,"label":"Manage Buses","access":"w"}, {"index":32,"label":"Manage Assignment","access":"w"}, {"index":33,"label":"Manage Hostel","access":"w"}, {"index":34,"label":"Manage Complaint","access":"w"}, {"index":35,"label":"Manage Study Material","access":"w"}, {"index":36,"label":"Manage Syllabus","access":"w"}, {"index":37,"label":"Manage Grades","access":"w"}, {"index":38,"label":"Manage Fees","access":"w"}, {"index":39,"label":"Manage Question Paper & Marks","access":"w"},{"index":40,"label":"Generate Result","access":"w"},{"index":41,"label":"Download Result","access":"w"},{"index":42,"label":"Manage Assignment","access":"w"},{"index":43,"label":"Manage Visitor Logs","access":"w"},{"index":44,"label":"Manage User Document","access":"w"},{"index":45,"label":"Manage Inventory Store","access":"r"},{"index":46,"label":"Manage Inventory Item","access":"r"},{"index":47,"label":"Manage Inventory Supplier","access":"r"},{"index":48,"label":"Manage Inventory Request-Item","access":"r"},{"index":49,"label":"Manage Inventory Purchase-Order","access":"r"},{"index":50,"label":"Manage Inventory GRN","access":"r"},{"index":51,"label":"Manage Inventory Billing-Invoice","access":"r"},{"index":52,"label":"Manage Calendar","access":"w"},{"index":53,"label":"Manage Notice Board","access":"w"},{"index":54,"label":"Upload Study Material","access":"w"},{"index":55,"label":"Approve Fees Payment","access":"w"},{"index":56,"label":"Manage Inventory Reports","access":"w"},{"index":57,"label":"Manage Addition Deduction","access":"w"},{"index":58,"label":"Run Payroll","access":"w"},{"index":59,"label":"View Payslip","access":"w"},{"index":60,"label":"Manage Daily Expense","access":"w"},{"index":61,"label":"Manage Event","access":"w"},{"index":62,"label":"Manage Opinion Poll","access":"w"},{"index":63,"label":"Generate I-Card","access":"w"},{"index":64,"label":"Generate Certificate","access":"w"},{"index":65,"label":"Manage Feedback","access":"w"},{"index":66,"label":"Can Move Students","access":"w"},{"index":67,"label":"Can Issue Book","access":"w"},{"index":68,"label":"Can Review Book","access":"w"},{"index":69,"label":"Can View Confidential User Details","access":"n"},{"index":70,"label":"Manage Academic Year","access":"w"},{"index":71,"label":"Manage Class Room","access":"w"},{"index":73,"label":"Manage Setting","access":"w"},{"index":74,"label":"Manage Query","access":"w"}, {"index":75,"label":"Manage Activities","access":"w"}, {"index":75,"label":"Manage Activity Types","access":"w"}, {"index":76,"label":"Manage Location","access":"w"}, {"index":77,"label":"Manage Board","access":"w"}, {"index":78,"label":"Manage School","access":"w"},{"index":79,"label":"Manage Fees Payment","access":"w"}]' where RoleId = 4
