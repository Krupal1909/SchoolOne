SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Transport Fees Table Create

CREATE TABLE [dbo].[TransportFees](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[StudentAcademicYearMappingId] [int] NULL,
	[BranchId] [int] NULL,
	[BusId] [int] NULL,
	[StopId] [int] NULL,
	[TotalAmount] [int]  NULL,
	[Discount] [int] NULL,
	[PayableAmount] [int] NULL,
	[AmountPaid] [int] NULL,
	[DueDate] [date] NULL,
	[Status] [int] NULL,
	[Remark] [nvarchar](500) NULL,
	[IsDeleted] [bit] NOT NULL DEFAULT 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_TransportFees] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[TransportFees]  WITH CHECK ADD  CONSTRAINT [FK_TransportFees_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id])

ALTER TABLE [dbo].[TransportFees]  WITH CHECK ADD CONSTRAINT [FK_TransportFees_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[TransportFees]  WITH CHECK ADD CONSTRAINT [FK_TransportFeesUser_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TransportFees]  WITH CHECK ADD CONSTRAINT [FK_TransportFees_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id])

ALTER TABLE [dbo].[TransportFees]  WITH CHECK ADD CONSTRAINT [FK_TransportFees_Buses_BusId] FOREIGN KEY([BusId])
REFERENCES [dbo].[Buses] ([Id])

ALTER TABLE [dbo].[TransportFees]  WITH CHECK ADD CONSTRAINT [FK_TransportFees_BusStops_StopId] FOREIGN KEY([StopId])
REFERENCES [dbo].[BusStops] ([Id])
