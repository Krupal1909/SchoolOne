SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[BankAccount](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BankAccountTypeId] [int] NOT NULL,
	[StudentAcademicYearMappingId] [int] NULL,
	[AccountHolderName] [nvarchar](300) NOT NULL,
	[AccountNumber] [bigint] NULL,
	[BankName] [nvarchar](300) NULL,
	[BranchName] [nvarchar](300) NULL,
	[IfscCode] [nvarchar](300) NULL,
	[SwiftCode] [nvarchar](300) NULL,
	[gstNumber] [nvarchar](300) NULL,
	[Attachment] [nvarchar](max) NULL,
	[Remarks] [nvarchar](max) NULL,
	[AcademicYearId] [int] NULL,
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

ALTER TABLE [dbo].[BankAccount]  WITH CHECK ADD CONSTRAINT [FK_BankAccount_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[BankAccount]  WITH CHECK ADD CONSTRAINT [FK_BankAccount_BankAccountType_BankAccountTypeId] FOREIGN KEY([BankAccountTypeId])
REFERENCES [dbo].[BankAccountType] ([Id]);

ALTER TABLE [dbo].[BankAccount]  WITH CHECK ADD  CONSTRAINT [FK_BankAccount_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[BankAccount]  WITH CHECK ADD CONSTRAINT [FK_BankAccount_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[BankAccount]  WITH CHECK ADD CONSTRAINT [FK_BankAccount_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[BankAccount]  WITH CHECK ADD CONSTRAINT [FK_BankAccount_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
