SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- MonthlyStudyReportBoardMapping Table

CREATE TABLE [dbo].[MonthlyStudyReportBoardMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[MonthlyStudyReportId] [int] NOT NULL,
	[BoardId] [int] NOT NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) 
ON [PRIMARY]
) ON [PRIMARY]


ALTER TABLE [dbo].[MonthlyStudyReportBoardMapping] WITH CHECK ADD CONSTRAINT [FK_MonthlyStudyReportBoardMapping_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id]);

ALTER TABLE [dbo].[MonthlyStudyReportBoardMapping] WITH CHECK ADD CONSTRAINT [FK_MonthlyStudyReportBoardMapping_MonthlyStudyReport_MonthlyStudyReportId] 
FOREIGN KEY([MonthlyStudyReportId]) REFERENCES [dbo].[MonthlyStudyReport] ([Id]);
