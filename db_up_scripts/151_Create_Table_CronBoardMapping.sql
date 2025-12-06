SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- CronBoardMapping Table 

CREATE TABLE [dbo].[CronBoardMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BranchCronConfigId] [int] NOT NULL,
	[BoardId] [int] NOT NULL,
 CONSTRAINT [PK_CronBoardMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[CronBoardMapping]  WITH CHECK ADD CONSTRAINT [FK_CronBoardMapping_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id])

ALTER TABLE [dbo].[CronBoardMapping]  WITH CHECK ADD CONSTRAINT [FK_CronBoardMapping_BranchCronConfig_BranchCronConfigId] FOREIGN KEY([BranchCronConfigId])
REFERENCES [dbo].[BranchCronConfig] ([Id])