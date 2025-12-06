Drop Table NotificationConfiguration

/****** Object:  Table [dbo].[NotificationConfiguration]    Script Date: 3/10/2022 12:29:44 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[NotificationConfiguration](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[EventId] [int] NULL,
	[IsSystem] [bit] NOT NULL DEFAULT 0,
	[IsEmail] [bit] NOT NULL DEFAULT 0,
	[IsWhatsApp] [bit] NOT NULL DEFAULT 0,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[NotificationConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_NotificationConfiguration_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[NotificationConfiguration] WITH CHECK ADD CONSTRAINT [FK_NotificationConfiguration_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[NotificationConfiguration] WITH CHECK ADD CONSTRAINT [FK_NotificationConfiguration_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[NotificationConfiguration]  WITH CHECK ADD  CONSTRAINT [FK_NotificationConfiguration_ReferenceData_EventId] FOREIGN KEY([EventId])
REFERENCES [dbo].[ReferenceData] ([Id])


INSERT [dbo].[ReferenceData] ([EntityType], [EntityValue], [EntityPreference]) VALUES (N'notificationEvent', N'Timetable Updated', NULL)
INSERT [dbo].[ReferenceData] ([EntityType], [EntityValue], [EntityPreference]) VALUES (N'notificationEvent', N'Syllabus Created', NULL)
INSERT [dbo].[ReferenceData] ([EntityType], [EntityValue], [EntityPreference]) VALUES (N'notificationEvent', N'Study Material Uploaded', NULL)
INSERT [dbo].[ReferenceData] ([EntityType], [EntityValue], [EntityPreference]) VALUES (N'notificationEvent', N'Assignment Added', NULL)
INSERT [dbo].[ReferenceData] ([EntityType], [EntityValue], [EntityPreference]) VALUES (N'notificationEvent', N'Assignment Remarks Added', NULL)
INSERT [dbo].[ReferenceData] ([EntityType], [EntityValue], [EntityPreference]) VALUES (N'notificationEvent', N'Exam Scheduled', NULL)
INSERT [dbo].[ReferenceData] ([EntityType], [EntityValue], [EntityPreference]) VALUES (N'notificationEvent', N'Exam Cancelled', NULL)
INSERT [dbo].[ReferenceData] ([EntityType], [EntityValue], [EntityPreference]) VALUES (N'notificationEvent', N'Exam Mark Updated', NULL)
