SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Bus Stops Table

CREATE TABLE [dbo].[BusStops](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Name] [nvarchar](250) NOT NULL,
	[Amount] [int] NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_BusStops] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[BusStops]  WITH CHECK ADD CONSTRAINT [FK_BusStops_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BusStops]  WITH CHECK ADD CONSTRAINT [FK_BusStops_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[BusStops]  WITH CHECK ADD CONSTRAINT [FK_BusStops_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


-- Expense Buses Table

CREATE TABLE [dbo].[Buses](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BusNumber] [nvarchar](250) NOT NULL,
	[RCNumber] [nvarchar](250) NOT NULL,
	[BusDriverId] [int] NOT NULL,
	[BranchId] [int] NOT NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_Buses] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[Buses]  WITH CHECK ADD CONSTRAINT [FK_Buses_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[Buses]  WITH CHECK ADD CONSTRAINT [FK_Buses_Driver_BusDriverId] FOREIGN KEY([BusDriverId])
REFERENCES [dbo].[Driver] ([Id])

ALTER TABLE [dbo].[Buses]  WITH CHECK ADD CONSTRAINT [FK_Buses_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[Buses]  WITH CHECK ADD CONSTRAINT [FK_Buses_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])


-- Add Stops and Bus Mapping

CREATE TABLE [dbo].[BusStopMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BusId] [int] NOT NULL,
	[BusStopId] [int] NOT NULL,
 CONSTRAINT [PK_BusStopMapping] PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[BusStopMapping]  WITH CHECK ADD  CONSTRAINT [FK_BusStopMapping_Buses_BusId] FOREIGN KEY([BusId])
REFERENCES [dbo].[Buses] ([Id])

ALTER TABLE [dbo].[BusStopMapping]  WITH CHECK ADD  CONSTRAINT [FK_BusStopMapping_BusStops_BusStopId] FOREIGN KEY([BusStopId])
REFERENCES [dbo].[BusStops] ([Id])
