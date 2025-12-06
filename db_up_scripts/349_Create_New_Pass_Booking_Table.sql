SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- NewPassBooking Table

CREATE TABLE [dbo].[NewPassBooking](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[PassType] [int] NULL,
	[PassNumber] [nvarchar](max) NULL,
	[NewEventUserBookingId] [int] NULL,
	[UserId] [int] NULL,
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

ALTER TABLE [dbo].[NewPassBooking]  WITH CHECK ADD CONSTRAINT [FK_NewPassBooking_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[NewPassBooking]  WITH CHECK ADD CONSTRAINT [FK_NewPassBooking_NewEventUserBooking_NewEventUserBookingId] FOREIGN KEY([NewEventUserBookingId])
REFERENCES [dbo].[NewEventUserBooking] ([Id]);

ALTER TABLE [dbo].[NewPassBooking]  WITH CHECK ADD CONSTRAINT [FK_NewPassBooking_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[NewPassBooking]  WITH CHECK ADD CONSTRAINT [FK_NewPassBooking_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[NewPassBooking]  WITH CHECK ADD CONSTRAINT [FK_NewPassBooking_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

