SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- BusStopFeesMapping Table 
CREATE TABLE [dbo].[BusStopFeesMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Amount] [int] NOT NULL,
	[StopId] [int] NOT NULL,
	[AcademicYearId] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_BusStopFeesMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[BusStopFeesMapping]  WITH CHECK ADD CONSTRAINT [FK_BusStopFeesMapping_BusStops_StopId] FOREIGN KEY([StopId])
REFERENCES [dbo].[BusStops] ([Id])

ALTER TABLE [dbo].[BusStopFeesMapping]  WITH CHECK ADD CONSTRAINT [FK_BusStopFeesMapping_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id])


-- Allow null in amount column BusStops
ALTER TABLE [dbo].[BusStops] ALTER COLUMN Amount [int] NULL
