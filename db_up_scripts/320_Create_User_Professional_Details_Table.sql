SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- Gallery Category Table

CREATE TABLE [dbo].[UserProfessionalDetails](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BusinessTypeId] [int] NULL,
	[UserId] [int] NULL,
	[BranchId] [int] NULL,
	[CompanyLogo] [nvarchar](max) NULL,
	[CompanyBrochure] [nvarchar](max) NULL,
	[CompanyName] [nvarchar](max) NULL,
	[Designation] [nvarchar](max) NULL,
	[Email] [nvarchar](255) NULL,
	[CompanyWebsite] [nvarchar](max) NULL,
	[Address] [nvarchar](max) NULL,
	[ContactNumber] [nvarchar](255) NULL,
	[Latitude] [nvarchar](100) NULL,
	[Longitude] [nvarchar](100) NULL,
	[KeyWord] [nvarchar](max) NULL,
	[Description] [nvarchar](max) NULL,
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
ALTER TABLE [dbo].[UserProfessionalDetails]  WITH CHECK ADD CONSTRAINT [FK_UserProfessionalDetails_BusinessType_BusinessTypeId] FOREIGN KEY([BusinessTypeId])
REFERENCES [dbo].[BusinessType] ([Id]);

ALTER TABLE [dbo].[UserProfessionalDetails]  WITH CHECK ADD CONSTRAINT [FK_UserProfessionalDetails_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[UserProfessionalDetails]  WITH CHECK ADD CONSTRAINT [FK_UserProfessionalDetails_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[UserProfessionalDetails]  WITH CHECK ADD CONSTRAINT [FK_UserProfessionalDetails_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[UserProfessionalDetails]  WITH CHECK ADD CONSTRAINT [FK_UserProfessionalDetails_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
