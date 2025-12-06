SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- MonthlyHealthReportBoardMapping Table

CREATE TABLE [dbo].[MonthlyHealthReportBoardMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[MonthlyHealthReportId] [int] NOT NULL,
	[BoardId] [int] NOT NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) 
ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[MonthlyHealthReportBoardMapping] WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReportBoardMapping_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id]);

ALTER TABLE [dbo].[MonthlyHealthReportBoardMapping] WITH CHECK ADD CONSTRAINT [FK_MonthlyHealthReportBoardMapping_MonthlyHealthReport_MonthlyHealthReportId] 
FOREIGN KEY([MonthlyHealthReportId]) REFERENCES [dbo].[MonthlyHealthReport] ([Id]);
