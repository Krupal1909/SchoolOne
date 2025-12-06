
/****** Object:  Table [dbo].[ReportCardHistory]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ReportCardHistory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ReportCardConfigId] [int] NULL,
	[UserRoleId] [int] NULL,
	[Status] [int] NULL,
	[FileUrl] [nvarchar](500) NULL,
	[FileName] [nvarchar](250) NULL,
	[TemplateId] [int] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ReportCardHistory]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardHistory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ReportCardHistory]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardHistory_ReportCardConfig_ReportCardConfigId] FOREIGN KEY([ReportCardConfigId])
REFERENCES [dbo].[ReportCardConfig] ([Id])

ALTER TABLE [dbo].[ReportCardHistory]  WITH CHECK ADD  CONSTRAINT [FK_ReportCardHistory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

