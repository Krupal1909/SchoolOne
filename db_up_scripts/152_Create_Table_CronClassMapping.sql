SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- ClassCronConfig Table 

CREATE TABLE [dbo].[CronClassMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BranchCronConfigId] [int] NOT NULL,
	[ClassId] [int] NOT NULL,
 CONSTRAINT [PK_CronClassMapping] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[CronClassMapping]  WITH CHECK ADD CONSTRAINT [FK_CronClassMapping_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id])

ALTER TABLE [dbo].[CronClassMapping]  WITH CHECK ADD CONSTRAINT [FK_CronClassMapping_BranchCronConfig_BranchCronConfigId] FOREIGN KEY([BranchCronConfigId])
REFERENCES [dbo].[BranchCronConfig] ([Id])