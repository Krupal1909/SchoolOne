SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- TransporterSetting Table 

CREATE TABLE [dbo].[TransporterSetting](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[CompanyName] [nvarchar](100) NOT NULL,
	[CompanyAddress] [nvarchar](max) NULL,
	[CompanyEmail] [nvarchar](100) NULL,
	[CompanyContact] [nvarchar](100) NULL,
	[CompanyRegistration] [nvarchar](100) NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_TransporterSetting] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[TransporterSetting]  WITH CHECK ADD CONSTRAINT [FK_TransporterSetting_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[TransporterSetting]  WITH CHECK ADD CONSTRAINT [FK_TransporterSetting_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TransporterSetting]  WITH CHECK ADD CONSTRAINT [FK_TransporterSetting_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])