SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- FeesParticular Table

CREATE TABLE [dbo].[FeesParticular](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeesId] [int] NULL,
    [Title] [nvarchar](255) NULL,
	[Amount] [int] NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesParticular]  WITH CHECK ADD  CONSTRAINT [FK_FeesParticular_Fees_FeesId] FOREIGN KEY([FeesId])
REFERENCES [dbo].[Fees] ([Id])


-- Add Column HasMultiple in Fees

ALTER TABLE [dbo].[Fees] ADD HasMultiple [bit] NOT NULL default 0;
