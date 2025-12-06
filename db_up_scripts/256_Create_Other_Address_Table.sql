SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[OtherAddress](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NULL,
	[Title] [nvarchar](300) NOT NULL,
	[Address] [nvarchar](max) NULL,
	[Contact] [bigint] NULL,
	[Longitude] [nvarchar](300) NULL,
	[Latitude] [nvarchar](300) NULL,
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

ALTER TABLE [dbo].[OtherAddress]  WITH CHECK ADD CONSTRAINT [FK_OtherAddress_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[OtherAddress]  WITH CHECK ADD CONSTRAINT [FK_OtherAddress_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[OtherAddress]  WITH CHECK ADD CONSTRAINT [FK_OtherAddress_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[OtherAddress]  WITH CHECK ADD CONSTRAINT [FK_OtherAddress_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[OtherAddress]  WITH CHECK ADD CONSTRAINT [FK_OtherAddress_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[BankAccount] ADD [UserId] [int] NULL;

ALTER TABLE [dbo].[BankAccount]  WITH CHECK ADD CONSTRAINT [FK_BankAccount_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[BankAccount] ([Id]);