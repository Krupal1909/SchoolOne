SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- NewEventUserBooking Table

CREATE TABLE [dbo].[NewEventUserBooking](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL, 
	[AdultCount] [int] NULL,
	[ChildCount] [int] NULL,
	[GuestCount] [int] NULL,
	[Notes] [nvarchar](max) NULL,
	[NewEventDaysId] [int] NULL,
	[AmountPayable] [decimal](18, 2) NULL,
	[AmountPayableWithFees] [decimal](18, 2) NULL,
	[BookingStatus] [int] NULL,
	[RazorPayPaymentId] [int] NULL,
	[PaymentType] [int] NULL,
	[ReferenceNumber] [nvarchar](max) NULL,
	[BankName] [nvarchar](max) NULL,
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

ALTER TABLE [dbo].[NewEventUserBooking]  WITH CHECK ADD CONSTRAINT [FK_NewEventUserBooking_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[NewEventUserBooking]  WITH CHECK ADD CONSTRAINT [FK_NewEventUserBooking_NewEventDays_NewEventDaysId] FOREIGN KEY([NewEventDaysId])
REFERENCES [dbo].[NewEventDays] ([Id]);

ALTER TABLE [dbo].[NewEventUserBooking]  WITH CHECK ADD CONSTRAINT [FK_NewEventUserBooking_RazorPayPayment_RazorPayPaymentId] FOREIGN KEY([RazorPayPaymentId])
REFERENCES [dbo].[RazorPayPayment] ([Id]);

ALTER TABLE [dbo].[NewEventUserBooking]  WITH CHECK ADD CONSTRAINT [FK_NewEventUserBooking_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[NewEventUserBooking]  WITH CHECK ADD CONSTRAINT [FK_NewEventUserBooking_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[NewEventUserBooking]  WITH CHECK ADD CONSTRAINT [FK_NewEventUserBooking_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

