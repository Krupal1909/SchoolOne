SET ANSI_NULLS ON


SET QUOTED_IDENTIFIER ON


CREATE TABLE [dbo].[Admission](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[NamePrefix] [nvarchar](255) NULL,
	[FirstName] [nvarchar](100) NOT NULL,
	[LastName] [nvarchar](100) NULL,
	[Email] [nvarchar](255) NULL,
	[ContactNumber] [nvarchar](255) NULL,
	[Gender] [int] NULL,
	[FatherName] [nvarchar](250) NULL,
	[MotherName] [nvarchar](250) NULL,
	[BirthDate] [date] NULL,
	[DateOfInquiry] [date] NULL,
	[BranchId] [int] NULL,
	[InquiryStatus] [int] NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT(0),
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] 

ALTER TABLE [dbo].[Admission] ADD  DEFAULT ((0)) FOR [InquiryStatus]


ALTER TABLE [dbo].[Admission]  WITH CHECK ADD  CONSTRAINT [FK_Admission_Branch] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])


ALTER TABLE [dbo].[Admission] CHECK CONSTRAINT [FK_Admission_Branch]


ALTER TABLE [dbo].[Admission]  WITH CHECK ADD  CONSTRAINT [FK_Admission_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])


ALTER TABLE [dbo].[Admission] CHECK CONSTRAINT [FK_Admission_User_CreatedBy]


ALTER TABLE [dbo].[Admission]  WITH CHECK ADD  CONSTRAINT [FK_Admission_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


ALTER TABLE [dbo].[Admission] CHECK CONSTRAINT [FK_Admission_User_UpdatedBy]
