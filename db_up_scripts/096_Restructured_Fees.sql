IF EXISTS(SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'FeesPayment' AND TABLE_SCHEMA = 'dbo')
DROP TABLE [dbo].[FeesPayment];
IF EXISTS(SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'FeesStudentMapping' AND TABLE_SCHEMA = 'dbo')
DROP TABLE [dbo].[FeesStudentMapping];
IF EXISTS(SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'FeesSubjectMapping' AND TABLE_SCHEMA = 'dbo')
DROP TABLE [dbo].[FeesSubjectMapping];
IF EXISTS(SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'FeesSectionMapping' AND TABLE_SCHEMA = 'dbo')
DROP TABLE [dbo].[FeesSectionMapping];
IF EXISTS(SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'FeesStudentAcademicYearMapping' AND TABLE_SCHEMA = 'dbo')
DROP TABLE [dbo].[FeesStudentAcademicYearMapping];
IF EXISTS(SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'FeesStructure' AND TABLE_SCHEMA = 'dbo')
DROP TABLE [dbo].[FeesStructure];
IF EXISTS(SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'FeesPaymentMethod' AND TABLE_SCHEMA = 'dbo')
DROP TABLE [dbo].[FeesPaymentMethod];
IF EXISTS(SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'FeesStudentMapping' AND TABLE_SCHEMA = 'dbo')
DROP TABLE [dbo].[FeesStudentMapping];


IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'IsPartPayment' AND OBJECT_ID = OBJECT_ID(N'Fees'))
BEGIN
    Alter Table Fees ADD [IsPartPayment] [bit] NOT NULL DEFAULT 0
END

IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'TotalParts' AND OBJECT_ID = OBJECT_ID(N'Fees'))
BEGIN
    Alter Table Fees ADD [TotalParts] [int] NULL
END


/****** Object:  Table [dbo].[FeesStructure]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesStructure](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesId] [int] NULL,
	[IsPartPayment] [bit] NOT NULL DEFAULT 0,
	[PartNo] [int] NULL,
	[Amount] [int] NULL,
	[DueDate] [date] NULL,
 PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesStructure]  WITH CHECK ADD  CONSTRAINT [FK_FeesStructure_Fees_FeesId] FOREIGN KEY([FeesId])
REFERENCES [dbo].[Fees] ([Id])



/****** Object:  Table [dbo].[FeesStudentMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesStudentMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesId] [int] NULL,
	[FeesStructureId] [int] NULL,
	[StudentAcademicYearMappingId] [int] NULL,
	[IsPartPayment] [bit] NOT NULL DEFAULT 0,
	[TotalParts] [int] NULL,
	[PartNo] [int] NULL,
    [TotalAmount] [int] NULL,
	[DiscountAmount] [int] NULL,
	[PayableAmount] [int] NULL,
	[AmountPaid] [int] NULL,
	[Status] [int] NULL,
	[DueDate] [date] NULL,
	[Note] [nvarchar](500) NULL,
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

ALTER TABLE [dbo].[FeesStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentMapping_Fees_FeesId] FOREIGN KEY([FeesId])
REFERENCES [dbo].[Fees] ([Id])

ALTER TABLE [dbo].[FeesStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentMapping_FeesStructure_FeesStructureId] FOREIGN KEY([FeesStructureId])
REFERENCES [dbo].[FeesStructure] ([Id])

ALTER TABLE [dbo].[FeesStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentMapping_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[FeesStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentMapping_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[FeesStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentMapping_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[FeesStudentMapping]  WITH CHECK ADD  CONSTRAINT [FK_FeesStudentMapping_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])



/****** Object:  Table [dbo].[FeesPaymentMethod]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[FeesPaymentMethod](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesStudentMappingId] [INT] NULL,
	[AmountPaid] [int] NULL,
	[PaymentMethod] [int] NULL,
	[BankName] [nvarchar](500) NULL,
	[ChequeNo] [nvarchar](50) NULL,
	[ChequeDate] [date] NULL,
	[TransactionDate] [date] NULL,
	[TransactionNo] [nvarchar](250) NULL,
	[TransactionType] [int] NULL,
 PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesPaymentMethod]  WITH CHECK ADD  CONSTRAINT [FK_FeesPaymentMethod_FeesStudentMapping_FeesStudentMappingId] FOREIGN KEY([FeesStudentMappingId])
REFERENCES [dbo].[FeesStudentMapping] ([Id])
