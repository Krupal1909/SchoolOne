SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- DeviceDetail Table

CREATE TABLE [dbo].[DeviceDetail](
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [UserId] [int] NULL,
    [deviceId] [nvarchar](max) NULL,
    [deviceName] [nvarchar](max) NULL,
    [deviceProductName] [nvarchar](max) NULL,
    [deviceModelName] [nvarchar](max) NULL,
    [CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
    [IsDeleted] [bit] NOT NULL DEFAULT 0,
      
PRIMARY KEY CLUSTERED
(
    [Id] DESC
) WITH (
    PAD_INDEX = OFF, 
    STATISTICS_NORECOMPUTE = OFF, 
    IGNORE_DUP_KEY = OFF, 
    ALLOW_ROW_LOCKS = ON, 
    ALLOW_PAGE_LOCKS = ON, 
    OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF
) ON [PRIMARY]
) ON [PRIMARY]

-- Foreign key constraints

ALTER TABLE [dbo].[DeviceDetail] WITH CHECK ADD CONSTRAINT [FK_DeviceDetail_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[DeviceDetail] WITH CHECK ADD CONSTRAINT [FK_DeviceDetail_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[DeviceDetail] WITH CHECK ADD CONSTRAINT [FK_DeviceDetail_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
