SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

/****** Object:  Table [dbo].[TransportFeesReceipt]    Script Date: 20-04-2023 5.09.41 PM ******/

CREATE TABLE [dbo].[TransportFeesReceipt](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentAcademicYearMappingId] [int] NULL,
	[FeesData] [nvarchar](max) NULL,
	[ReceiptDate] [date] NULL,
	[TotalAmount] [int] NULL,
	[DiscountAmount] [int] NULL,
	[PayableAmount] [int] NULL,
	[AmountPaid] [int] NULL,
	[Note] [nvarchar](500) NULL,
	[AcademicYearId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[ReceiptNumber] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]

ALTER TABLE [dbo].[TransportFeesReceipt] ADD  DEFAULT ((0)) FOR [IsDeleted]

ALTER TABLE [dbo].[TransportFeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_TransportFeesReceipt_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[TransportFeesReceipt] CHECK CONSTRAINT [FK_TransportFeesReceipt_AcademicYear_AcademicYearId]

ALTER TABLE [dbo].[TransportFeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_TransportFeesReceipt_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[TransportFeesReceipt] CHECK CONSTRAINT [FK_TransportFeesReceipt_Branch_BranchId]

ALTER TABLE [dbo].[TransportFeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_TransportFeesReceipt_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[TransportFeesReceipt] CHECK CONSTRAINT [FK_TransportFeesReceipt_StudentAcademicYearMapping_StudentAcademicYearMappingId]

ALTER TABLE [dbo].[TransportFeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_TransportFeesReceipt_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TransportFeesReceipt] CHECK CONSTRAINT [FK_TransportFeesReceipt_User_CreatedBy]

ALTER TABLE [dbo].[TransportFeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_TransportFeesReceipt_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TransportFeesReceipt] CHECK CONSTRAINT [FK_TransportFeesReceipt_User_UpdatedBy]


/****** Object:  Table [dbo].[TransportFeesPaymentMethod]    Script Date: 20-04-2023 5.12.57 PM ******/

CREATE TABLE [dbo].[TransportFeesPaymentMethod](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AmountPaid] [int] NULL,
	[PaymentMethod] [int] NULL,
	[BankName] [nvarchar](500) NULL,
	[ChequeNo] [nvarchar](50) NULL,
	[ChequeDate] [date] NULL,
	[TransactionDate] [date] NULL,
	[TransactionNo] [nvarchar](250) NULL,
	[TransactionType] [int] NULL,
	[TransportFeesReceiptId] [int] NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[TransportFeesPaymentMethod]  WITH CHECK ADD  CONSTRAINT [FK_TransportFeesPaymentMethod_FeesReceipt_TransportFeesReceiptId] FOREIGN KEY([TransportFeesReceiptId])
REFERENCES [dbo].[TransportFeesReceipt] ([Id])

ALTER TABLE [dbo].[TransportFeesPaymentMethod] CHECK CONSTRAINT [FK_TransportFeesPaymentMethod_FeesReceipt_TransportFeesReceiptId]