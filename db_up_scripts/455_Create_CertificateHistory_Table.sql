SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CertificateAllHistory Table

CREATE TABLE [dbo].[CertificateAllHistory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentId] [int] NULL,
	[StudentAcademicYearMappingId] [int] NULL,
	[FileName] [nvarchar](max) NULL,
	[FileUrl] [nvarchar](max) NULL,
	[CertificateType] [int] NULL,
	[BranchId] [int] NULL,
	[Status] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[BonafideReference] [nvarchar](100) NULL,
	[HeaderDate] [nvarchar](100) NULL,
	[GenerateDate] [nvarchar](100) NULL,
	[Remarks] [nvarchar](250) NULL,
	[Qualification] [int] NULL,
	[RegistrationNo] [nvarchar](100) NULL,
	[SSCIndex] [nvarchar](100) NULL,
	[HSCIndex] [nvarchar](100) NULL,
	[SerialNo] [nvarchar](100) NULL,
	[Progress] [nvarchar](100) NULL,
	[Conduct] [nvarchar](100) NULL,
	[LeavingDate] [date] NULL,
	[LeavingReason] [nvarchar](100) NULL,
	[AttendanceDays] [int] NULL,
	[StdSinceWhen] [nvarchar](100) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
ALTER TABLE [dbo].[CertificateAllHistory]  WITH CHECK ADD CONSTRAINT [FK_CertificateAllHistory_Student_StudentId] FOREIGN KEY([StudentId])
REFERENCES [dbo].[Student] ([Id]);

ALTER TABLE [dbo].[CertificateAllHistory]  WITH CHECK ADD CONSTRAINT [FK_CertificateAllHistory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[CertificateAllHistory]  WITH CHECK ADD CONSTRAINT [FK_CertificateAllHistory_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);

ALTER TABLE [dbo].[CertificateAllHistory]  WITH CHECK ADD CONSTRAINT [FK_CertificateAllHistory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

