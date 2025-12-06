/****** Object:  Table [dbo].[Location]    Script Date: 07-06-2021 10:13:16 ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Location](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [Name] [nvarchar](250) NULL,
    [Code] [nvarchar](50) NULL,
    [IsDeleted] [bit] NOT NULL DEFAULT 0,
    [BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2] NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[Location]  WITH CHECK ADD  CONSTRAINT [FK_Location_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Location]  WITH CHECK ADD  CONSTRAINT [FK_Location_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Location]  WITH CHECK ADD  CONSTRAINT [FK_Location_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


ALTER TABLE [dbo].[StudentAcademicYearMapping]  WITH CHECK ADD  CONSTRAINT [FK_StudentAcademicYearMapping_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

UPDATE [dbo].[PermissionSet] set AccessJson = N'[{"index":1,"label":"Manage Buses","access":"r"}, {"index":2,"label":"Manage Complaint","access":"w"}, {"index":3,"label":"Manage Holidays","access":"r"}, {"index":4,"label":"Manage Activities","access":"r"}, {"index":5,"label":"Manage Location","access":"r"}]' where RoleId = 8

UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"index":3,"label":"Manage Attendance","access":"r"}, {"index":4,"label":"Manage Manual Attendance","access":"r"}, {"index":5,"label":"Manage Timetable","access":"r"}, {"index":6,"label":"Manage Meetings","access":"r"}, {"index":7,"label":"Manage Exam","access":"r"}, {"index":8,"label":"Manage Marks","access":"r"}, {"index":9,"label":"Manage Ptm","access":"r"}, {"index":10,"label":"Manage Books","access":"r"}, {"index":11,"label":"Manage Notes","access":"w"}, {"index":12,"label":"Manage Leave","access":"w"}, {"index":13,"label":"Manage Seminar And Workshops","access":"r"}, {"index":14,"label":"Manage Functions","access":"r"}, {"index":15,"label":"Manage Holidays","access":"r"}, {"index":16,"label":"Manage Task","access":"w"}, {"index":17,"label":"Upload Assignment","access":"w"}, {"index":18,"label":"Manage Complaint","access":"w"}, {"index":19,"label":"Manage Study Material","access":"w"}, {"index":20,"label":"Manage Syllabus","access":"r"}, {"index":21,"label":"Give Exam","access":"w"},{"index":22,"label":"Download Result","access":"w"},{"index":23,"label":"Upload User Document","access":"w"},{"index":24,"label":"Manage Calendar","access":"w"},{"index":25,"label":"Manage Notice Board","access":"r"},{"index":26,"label":"Download Study Material","access":"w"},{"index":27,"label":"Manage Fees Payment","access":"w"},{"index":28,"label":"Manage Event","access":"r"},{"index":29,"label":"Manage Mail","access":"w"},{"index":30,"label":"Can Issue Book","access":"r"},{"index":41,"label":"Can Review Book","access":"w"},{"index":42,"label":"Pay Fees","access":"w"}, {"index":43,"label":"Manage Activities","access":"r"}, {"index":44,"label":"Manage Location","access":"r"}]' where RoleId = 7

UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"index":1,"label":"Manage Sections","access":"r"}, {"index":2,"label":"Manage Student User","access":"w"}, {"index":3,"label":"Manage Classes","access":"r"}, {"index":4,"label":"Manage Subjects","access":"r"}, {"index":5,"label":"Manage Attendance","access":"w"}, {"index":6,"label":"Manage Manual Attendance","access":"w"}, {"index":7,"label":"Manage Timetable","access":"w"}, {"index":8,"label":"Manage Meetings","access":"r"}, {"index":9,"label":"Manage Mail","access":"w"}, {"index":10,"label":"Manage Exam","access":"w"}, {"index":11,"label":"Manage Marks","access":"w"}, {"index":12,"label":"Manage Ptm","access":"w"}, {"index":13,"label":"Manage Books","access":"r"}, {"index":14,"label":"Manage Notes","access":"w"}, {"index":15,"label":"Manage Leave","access":"w"}, {"index":16,"label":"Manage Seminar And Workshops","access":"w"}, {"index":17,"label":"Manage Observations","access":"w"}, {"index":18,"label":"Manage Functions","access":"r"}, {"index":19,"label":"Manage Holidays","access":"r"}, {"index":20,"label":"Manage Task","access":"w"}, {"index":22,"label":"Manage Assignment","access":"w"}, {"index":23,"label":"Manage Complaint","access":"w"}, {"index":24,"label":"Manage Study Material","access":"w"}, {"index":25,"label":"Manage Syllabus","access":"w"}, {"index":26,"label":"Manage Question Paper & Marks","access":"w"},{"index":27,"label":"Generate Result","access":"w"},{"index":28,"label":"Download Result","access":"w"},{"index":29,"label":"Manage Assignment","access":"w"},{"index":30,"label":"Upload User Document","access":"w"},{"index":31,"label":"Manage Inventory Request-Item","access":"w"},{"index":32,"label":"Manage Calendar","access":"w"},{"index":33,"label":"Manage Notice Board","access":"w"},{"index":34,"label":"Upload Study Material","access":"w"},{"index":35,"label":"Manage Fees Payment","access":"w"},{"index":36,"label":"View Payslip","access":"w"},{"index":37,"label":"Manage Event","access":"r"},{"index":38,"label":"Manage Opinion Poll","access":"n"},{"index":39,"label":"Manage Feedback","access":"n"},{"index":40,"label":"Can Issue Book","access":"r"},{"index":41,"label":"Can Review Book","access":"w"},{"index":42,"label":"Can View Confidential User Details","access":"n"},{"index":43,"label":"Manage Class Room","access":"r"},{"index":44,"label":"Pay Fees","access":"w"}, {"index":45,"label":"Manage Activities","access":"r"}, {"index":46,"label":"Manage Activity Types","access":"r"}, {"index":47,"label":"Manage Location","access":"r"}]' where RoleId = 6

UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"index":1,"label":"Manage Admission Test","access":"w"}, {"index":2,"label":"Manage Admission Inquiry","access":"w"}, {"index":3,"label":"Manage Staff Application","access":"w"}, {"index":4,"label":"Manage Staff Vacancy","access":"w"}, {"index":5,"label":"Manage Admin And Management User","access":"r"}, {"index":6,"label":"Manage Faculty User","access":"w"}, {"index":7,"label":"Manage Student User","access":"w"}, {"index":8,"label":"Manage Driver User","access":"w"}, {"index":9,"label":"Manage Classes","access":"w"}, {"index":10,"label":"Manage Subjects","access":"w"}, {"index":11,"label":"Manage Attendance","access":"w"}, {"index":12,"label":"Manage Manual Attendance","access":"w"}, {"index":13,"label":"Manage Timing Set","access":"w"},{"index":14,"label":"Manage Timeset Allocation","access":"w"},{"index":15,"label":"Manage Timetable","access":"w"}, {"index":16,"label":"Manage Meetings","access":"w"}, {"index":17,"label":"Manage Mail","access":"w"}, {"index":18,"label":"Manage Exam","access":"w"}, {"index":19,"label":"Manage Marks","access":"w"}, {"index":20,"label":"Manage Ptm","access":"w"}, {"index":21,"label":"Manage Books","access":"w"}, {"index":22,"label":"Manage Sections","access":"w"}, {"index":23,"label":"Manage Notes","access":"w"}, {"index":24,"label":"Manage Leave","access":"w"}, {"index":25,"label":"Manage Seminar And Workshops","access":"w"}, {"index":26,"label":"Manage Observations","access":"w"}, {"index":27,"label":"Manage Functions","access":"w"}, {"index":28,"label":"Manage Holidays","access":"w"}, {"index":29,"label":"Manage Task","access":"w"}, {"index":30,"label":"Manage Agents","access":"w"}, {"index":31,"label":"Manage Buses","access":"w"}, {"index":32,"label":"Manage Assignment","access":"w"}, {"index":33,"label":"Manage Hostel","access":"w"}, {"index":34,"label":"Manage Complaint","access":"w"}, {"index":35,"label":"Manage Study Material","access":"w"}, {"index":36,"label":"Manage Syllabus","access":"w"}, {"index":37,"label":"Manage Grades","access":"w"}, {"index":38,"label":"Manage Fees","access":"w"}, {"index":39,"label":"Manage Question Paper & Marks","access":"w"},{"index":40,"label":"Generate Result","access":"w"},{"index":41,"label":"Download Result","access":"w"},{"index":42,"label":"Manage Assignment","access":"w"},{"index":43,"label":"Manage Visitor Logs","access":"w"},{"index":44,"label":"Manage User Document","access":"w"},{"index":45,"label":"Manage Inventory Store","access":"w"},{"index":46,"label":"Manage Inventory Item","access":"w"},{"index":47,"label":"Manage Inventory Supplier","access":"w"},{"index":48,"label":"Manage Inventory Request-Item","access":"w"},{"index":49,"label":"Manage Inventory Purchase-Order","access":"w"},{"index":50,"label":"Manage Inventory GRN","access":"w"},{"index":51,"label":"Manage Inventory Billing-Invoice","access":"w"},{"index":52,"label":"Manage Calendar","access":"w"},{"index":53,"label":"Manage Notice Board","access":"w"},{"index":54,"label":"Upload Study Material","access":"w"},{"index":55,"label":"Manage Fees Payment","access":"w"},{"index":56,"label":"Manage Inventory Reports","access":"w"},{"index":57,"label":"Manage Addition Deduction","access":"r"},{"index":58,"label":"Run Payroll","access":"n"},{"index":59,"label":"View Payslip","access":"w"},{"index":60,"label":"Manage Daily Expense","access":"w"},{"index":61,"label":"Manage Event","access":"w"},{"index":62,"label":"Manage Opinion Poll","access":"w"},{"index":63,"label":"Generate I-Card","access":"w"},{"index":64,"label":"Generate Certificate","access":"w"},{"index":65,"label":"Manage Feedback","access":"w"},{"index":66,"label":"Can Move Students","access":"w"},{"index":67,"label":"Can Issue Book","access":"w"},{"index":68,"label":"Can Review Book","access":"w"},{"index":69,"label":"Can View Confidential User Details","access":"n"},{"index":70,"label":"Manage Academic Year","access":"w"},{"index":71,"label":"Manage Class Room","access":"w"},{"index":72,"label":"Approve Fees Payment","access":"w"},{"index":73,"label":"Pay Fees","access":"w"},{"index":74,"label":"Manage Query","access":"r"}, {"index":75,"label":"Manage Activities","access":"w"}, {"index":75,"label":"Manage Activity Types","access":"w"}, {"index":76,"label":"Manage Location","access":"w"}]' where RoleId = 5

UPDATE [dbo].[PermissionSet] set AccessJson =  N'[{"index":1,"label":"Manage Admission Test","access":"w"}, {"index":2,"label":"Manage Admission Inquiry","access":"w"}, {"index":3,"label":"Manage Staff Application","access":"w"}, {"index":4,"label":"Manage Staff Vacancy","access":"w"}, {"index":5,"label":"Manage Admin And Management User","access":"w"}, {"index":6,"label":"Manage Faculty User","access":"w"}, {"index":7,"label":"Manage Student User","access":"w"}, {"index":8,"label":"Manage Driver User","access":"w"}, {"index":9,"label":"Manage Classes","access":"w"}, {"index":10,"label":"Manage Subjects","access":"w"}, {"index":11,"label":"Manage Attendance","access":"w"}, {"index":12,"label":"Manage Manual Attendance","access":"w"}, {"index":13,"label":"Manage Timing Set","access":"w"},{"index":14,"label":"Manage Timeset Allocation","access":"w"},{"index":15,"label":"Manage Timetable","access":"w"}, {"index":16,"label":"Manage Meetings","access":"w"}, {"index":17,"label":"Manage Mail","access":"w"}, {"index":18,"label":"Manage Exam","access":"w"}, {"index":19,"label":"Manage Marks","access":"w"}, {"index":20,"label":"Manage Ptm","access":"w"}, {"index":21,"label":"Manage Books","access":"w"}, {"index":22,"label":"Manage Sections","access":"w"}, {"index":23,"label":"Manage Notes","access":"w"}, {"index":24,"label":"Manage Leave","access":"w"}, {"index":25,"label":"Manage Seminar And Workshops","access":"w"}, {"index":26,"label":"Manage Observations","access":"w"}, {"index":27,"label":"Manage Functions","access":"w"}, {"index":28,"label":"Manage Holidays","access":"w"}, {"index":29,"label":"Manage Task","access":"w"}, {"index":30,"label":"Manage Agents","access":"w"}, {"index":31,"label":"Manage Buses","access":"w"}, {"index":32,"label":"Manage Assignment","access":"w"}, {"index":33,"label":"Manage Hostel","access":"w"}, {"index":34,"label":"Manage Complaint","access":"w"}, {"index":35,"label":"Manage Study Material","access":"w"}, {"index":36,"label":"Manage Syllabus","access":"w"}, {"index":37,"label":"Manage Grades","access":"w"}, {"index":38,"label":"Manage Fees","access":"w"}, {"index":39,"label":"Manage Question Paper & Marks","access":"w"},{"index":40,"label":"Generate Result","access":"w"},{"index":41,"label":"Download Result","access":"w"},{"index":42,"label":"Manage Assignment","access":"w"},{"index":43,"label":"Manage Visitor Logs","access":"w"},{"index":44,"label":"Manage User Document","access":"w"},{"index":45,"label":"Manage Inventory Store","access":"r"},{"index":46,"label":"Manage Inventory Item","access":"r"},{"index":47,"label":"Manage Inventory Supplier","access":"r"},{"index":48,"label":"Manage Inventory Request-Item","access":"r"},{"index":49,"label":"Manage Inventory Purchase-Order","access":"r"},{"index":50,"label":"Manage Inventory GRN","access":"r"},{"index":51,"label":"Manage Inventory Billing-Invoice","access":"r"},{"index":52,"label":"Manage Calendar","access":"w"},{"index":53,"label":"Manage Notice Board","access":"w"},{"index":54,"label":"Upload Study Material","access":"w"},{"index":55,"label":"Approve Fees Payment","access":"w"},{"index":56,"label":"Manage Inventory Reports","access":"w"},{"index":57,"label":"Manage Addition Deduction","access":"w"},{"index":58,"label":"Run Payroll","access":"w"},{"index":59,"label":"View Payslip","access":"w"},{"index":60,"label":"Manage Daily Expense","access":"w"},{"index":61,"label":"Manage Event","access":"w"},{"index":62,"label":"Manage Opinion Poll","access":"w"},{"index":63,"label":"Generate I-Card","access":"w"},{"index":64,"label":"Generate Certificate","access":"w"},{"index":65,"label":"Manage Feedback","access":"w"},{"index":66,"label":"Can Move Students","access":"w"},{"index":67,"label":"Can Issue Book","access":"w"},{"index":68,"label":"Can Review Book","access":"w"},{"index":69,"label":"Can View Confidential User Details","access":"n"},{"index":70,"label":"Manage Academic Year","access":"w"},{"index":71,"label":"Manage Class Room","access":"w"},{"index":72,"label":"Pay Fees","access":"w"},{"index":73,"label":"Manage Setting","access":"w"},{"index":74,"label":"Manage Query","access":"w"}, {"index":75,"label":"Manage Activities","access":"w"}, {"index":75,"label":"Manage Activity Types","access":"w"}, {"index":76,"label":"Manage Location","access":"w"}]' where RoleId = 4



/****** Object:  Table [dbo].[FacultyLocationMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FacultyLocationMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FacultyId] [int] NULL,
	[LocationId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FacultyLocationMapping]  WITH CHECK ADD  CONSTRAINT [FK_FacultyLocationMapping_Faculty_FacultyId] FOREIGN KEY([FacultyId])
REFERENCES [dbo].[Faculty] ([Id])

ALTER TABLE [dbo].[FacultyLocationMapping]  WITH CHECK ADD  CONSTRAINT [FK_FacultyLocationMapping_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])


/****** Object:  Table [dbo].[AdminLocationMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AdminLocationMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AdminId] [int] NULL,
	[LocationId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[AdminLocationMapping]  WITH CHECK ADD  CONSTRAINT [FK_AdminLocationMapping_Admin_AdminId] FOREIGN KEY([AdminId])
REFERENCES [dbo].[Admin] ([Id])

ALTER TABLE [dbo].[AdminLocationMapping]  WITH CHECK ADD  CONSTRAINT [FK_AdminLocationMapping_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])



IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'UniqueId' AND OBJECT_ID = OBJECT_ID(N'Student'))
BEGIN
    Alter Table Student ADD UniqueId NVARCHAR(100) NULL
END



IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Topics' AND OBJECT_ID = OBJECT_ID(N'Exam'))
BEGIN
    Alter Table Exam ADD Topics NVARCHAR(MAX) NULL
END

IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE object_id = OBJECT_ID(N'[dbo].[FK_AssignmentSubmission_WorkFlowStatus_WorkFlowStatusId]') AND parent_object_id = OBJECT_ID(N'[dbo].[AssignmentSubmission]'))
ALTER TABLE [dbo].[AssignmentSubmission]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentSubmission_WorkFlowStatus_WorkFlowStatusId] FOREIGN KEY([WorkFlowStatusId])
REFERENCES [dbo].[WorkFlowStatus] ([Id])



ALTER TABLE [dbo].[ClassRoom]  WITH CHECK ADD  CONSTRAINT [FK_ClassRoom_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])



ALTER TABLE [dbo].[Attendance]  WITH CHECK ADD  CONSTRAINT [FK_Attendance_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

ALTER TABLE [dbo].[Assignment]  WITH CHECK ADD  CONSTRAINT [FK_Assignment_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

ALTER TABLE [dbo].[Exam]  WITH CHECK ADD  CONSTRAINT [FK_Exam_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

