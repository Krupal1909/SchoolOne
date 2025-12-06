SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[NewEventDays](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[NewEventId] [int] NOT NULL,
	[Date] [date] NULL,
	[StartTime] [nvarchar](50) NULL,
	[Name] [nvarchar](max) NOT NULL,
	[Location] [nvarchar](max) NULL,
	[EventType] [int] NULL,
	[Adult] [int] NULL,
	[Child] [int] NULL,
	[Guest] [int] NULL,
	[AdultPrice] [decimal](18, 2) NULL,
	[ChildPrice] [decimal](18, 2) NULL,
	[GuestPrice] [decimal](18, 2) NULL,
	[BalanceSheetId] [int] NULL,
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

ALTER TABLE [dbo].[NewEventDays]  WITH CHECK ADD CONSTRAINT [FK_NewEventDays_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[NewEventDays]  WITH CHECK ADD CONSTRAINT [FK_NewEventDays_NewEvent_NewEventId] FOREIGN KEY([NewEventId])
REFERENCES [dbo].[NewEvent] ([Id]);

ALTER TABLE [dbo].[NewEventDays]  WITH CHECK ADD CONSTRAINT [FK_NewEventDays_BalanceSheet_BalanceSheetId] FOREIGN KEY([BalanceSheetId])
REFERENCES [dbo].[BalanceSheet] ([Id]);

ALTER TABLE [dbo].[NewEventDays]  WITH CHECK ADD CONSTRAINT [FK_NewEventDays_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[NewEventDays]  WITH CHECK ADD CONSTRAINT [FK_NewEventDays_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

