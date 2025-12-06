/****** Object:  Table [dbo].[LeaveType]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[LeaveType](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](100) NOT NULL,
	[UserRoleJson] [nvarchar](250) NULL,
	[AllowedLeavePerYear] [float] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_LeaveType] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[LeaveType]  WITH CHECK ADD  CONSTRAINT [FK_LeaveType_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[LeaveType]  WITH CHECK ADD  CONSTRAINT [FK_LeaveType_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[LeaveType]  WITH CHECK ADD  CONSTRAINT [FK_LeaveType_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])



/****** Object:  Table [dbo].[Leave]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[Leave](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[SeekerUserId] [int] NULL,
	[ReporterUserId] [int] NULL,
	[LeaveTypeId] [int] NULL,
	[StartDate] [date] NULL,
	[EndDate] [date] NULL,
	[IsHalfDay] [bit] NULL DEFAULT 0,
	[IsFirstHalf] [bit] NULL DEFAULT 0,
	[Reason] [nvarchar](500) NULL,
	[WorkFlowStatusId] [int] NULL,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_Leave] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[Leave]  WITH CHECK ADD CONSTRAINT [FK_Leave_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Leave]  WITH CHECK ADD CONSTRAINT [FK_Leave_LeaveType_LeaveTypeId] FOREIGN KEY([LeaveTypeId])
REFERENCES [dbo].[LeaveType] ([Id])

ALTER TABLE [dbo].[Leave]  WITH CHECK ADD CONSTRAINT [FK_Leave_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[Leave]  WITH CHECK ADD CONSTRAINT [FK_Leave_WorkFlowStatus_WorkFlowStatusId] FOREIGN KEY([WorkFlowStatusId])
REFERENCES [dbo].[WorkFlowStatus] ([Id])

ALTER TABLE [dbo].[Leave]  WITH CHECK ADD CONSTRAINT [FK_Leave_User_SeekerUserId] FOREIGN KEY([SeekerUserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Leave]  WITH CHECK ADD CONSTRAINT [FK_Leave_User_ReporterUserId] FOREIGN KEY([ReporterUserId])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Leave]  WITH CHECK ADD CONSTRAINT [FK_Leave_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Leave]  WITH CHECK ADD CONSTRAINT [FK_Leave_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])




SET IDENTITY_INSERT [dbo].[WorkFlowEntity] ON 

INSERT [dbo].[WorkFlowEntity] ([Id], [Name]) VALUES (8, N'Leave')

SET IDENTITY_INSERT [dbo].[WorkFlowEntity] OFF


SET IDENTITY_INSERT [dbo].[WorkFlowStatus] ON 

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (19, N'Approved')

INSERT [dbo].[WorkFlowStatus] ([Id], [Name]) VALUES (20, N'Rejected')

SET IDENTITY_INSERT [dbo].[WorkFlowStatus] OFF


SET IDENTITY_INSERT [dbo].[WorkFlowEntityStatusMapping] ON 

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (24, 8, 12)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (25, 8, 13)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (26, 8, 19)

INSERT [dbo].[WorkFlowEntityStatusMapping] ([Id], [EntityId], [StatusId]) VALUES (27, 8, 20)

SET IDENTITY_INSERT [dbo].[WorkFlowEntityStatusMapping] OFF
