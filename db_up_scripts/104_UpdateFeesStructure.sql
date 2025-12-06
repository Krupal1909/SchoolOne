
/****** Object:  Table [dbo].[FeesReceipt]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesReceipt](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [StudentAcademicYearMappingId] [int] NULL,
	[FeesData] [nvarchar](MAX) NULL,
	[ReceiptDate] [date] NULL,
    [TotalAmount] [int] NULL,
	[DiscountAmount] [int] NULL,
	[PayableAmount] [int] NULL,
	[AmountPaid] [int] NULL,
	[Note] [nvarchar](500) NULL,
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

ALTER TABLE [dbo].[FeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_FeesReceipt_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[FeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_FeesReceipt_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])

ALTER TABLE [dbo].[FeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_FeesReceipt_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[FeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_FeesReceipt_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[FeesReceipt]  WITH CHECK ADD  CONSTRAINT [FK_FeesReceipt_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'FeesReceiptId' AND OBJECT_ID = OBJECT_ID(N'FeesPaymentMethod'))
BEGIN
    Alter Table FeesPaymentMethod ADD [FeesReceiptId] INT NULL
    ALTER TABLE [dbo].[FeesPaymentMethod]  WITH CHECK ADD  CONSTRAINT [FK_FeesPaymentMethod_FeesReceipt_FeesReceiptId] FOREIGN KEY([FeesReceiptId])
REFERENCES [dbo].[FeesReceipt] ([Id])
END
