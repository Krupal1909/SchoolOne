SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- CronLocationMapping Table 

CREATE TABLE [dbo].[CronLocationMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BranchCronConfigId] [int] NOT NULL,
	[LocationId] [int] NOT NULL,
 CONSTRAINT [PK_CronLocationMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[CronLocationMapping]  WITH CHECK ADD CONSTRAINT [FK_CronLocationMapping_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

ALTER TABLE [dbo].[CronLocationMapping]  WITH CHECK ADD CONSTRAINT [FK_CronLocationMapping_BranchCronConfig_BranchCronConfigId] FOREIGN KEY([BranchCronConfigId])
REFERENCES [dbo].[BranchCronConfig] ([Id])