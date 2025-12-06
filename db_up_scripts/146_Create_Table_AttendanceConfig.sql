SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- AttendanceConfig Table 

CREATE TABLE [dbo].[AttendanceConfig](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[IsNote] [bit] NOT NULL DEFAULT 0,
	[IsPoints] [bit] NOT NULL DEFAULT 0,
	[IsWhatsAppMessage] [bit] NOT NULL DEFAULT 0,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[BranchId] [int] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_AttendanceConfig] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[AttendanceConfig]  WITH CHECK ADD CONSTRAINT [FK_AttendanceConfig_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[AttendanceConfig]  WITH CHECK ADD CONSTRAINT [FK_AttendanceConfig_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[AttendanceConfig]  WITH CHECK ADD CONSTRAINT [FK_AttendanceConfig_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])