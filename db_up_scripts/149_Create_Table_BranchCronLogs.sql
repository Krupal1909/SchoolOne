SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- BranchCronLogs Table 

CREATE TABLE [dbo].[BranchCronLogs](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[BranchCronConfigId] [int] NULL,
	[BranchId] [int] NOT NULL,
	[IsFailed] [bit] NOT NULL DEFAULT 0,
	[Date] [date] NOT NULL,
	[CreatedOn] [datetime2](7) NULL,
 CONSTRAINT [PK_BranchCronLogs] PRIMARY KEY CLUSTERED 
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[BranchCronLogs]  WITH CHECK ADD CONSTRAINT [FK_BranchCronLogs_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[BranchCronLogs]  WITH CHECK ADD CONSTRAINT [FK_BranchCronLogs_BranchCronConfig_BranchCronConfigId] FOREIGN KEY([BranchCronConfigId])
REFERENCES [dbo].[BranchCronConfig] ([Id])