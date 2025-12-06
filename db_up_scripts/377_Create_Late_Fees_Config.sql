SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- LateFeesConfig Table

CREATE TABLE [dbo].[LateFeesConfig](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ChargeType] [int] NULL,
	[Charge] [decimal](18, 2) NULL,
	[IsPerDay] [bit] NOT NULL default 0,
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

ALTER TABLE [dbo].[LateFeesConfig]  WITH CHECK ADD CONSTRAINT [FK_LateFeesConfig_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[LateFeesConfig]  WITH CHECK ADD CONSTRAINT [FK_LateFeesConfig_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
