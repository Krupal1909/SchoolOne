/****** Object:  Table [dbo].[ReportHistory]    Script Date: 3/10/2022 12:29:43 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ReportHistory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ReportName] [nvarchar](500) NULL,
	[StartDate] [date] NULL,
	[EndDate] [date] NULL,
	[TotalDownload] [int] NULL,
	[FileName] [nvarchar](500) NULL,
	[FileExtension] [nvarchar](500) NULL,
	[DownloadUrl] [nvarchar](500) NULL,
	[ValidUpTo] [date] NULL,
	[Status] [int] NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[BranchId] [int] NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[ReportHistory]  WITH CHECK ADD  CONSTRAINT [FK_ReportHistory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[ReportHistory] CHECK CONSTRAINT [FK_ReportHistory_Branch_BranchId]

ALTER TABLE [dbo].[ReportHistory]  WITH CHECK ADD  CONSTRAINT [FK_ReportHistory_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ReportHistory] CHECK CONSTRAINT [FK_ReportHistory_User_CreatedBy]
 
ALTER TABLE [dbo].[ReportHistory]  WITH CHECK ADD  CONSTRAINT [FK_ReportHistory_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[ReportHistory] CHECK CONSTRAINT [FK_ReportHistory_User_UpdatedBy]
