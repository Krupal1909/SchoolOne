SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- FeesCategory Table

CREATE TABLE [dbo].[FeesCategory](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [Name] [nvarchar](255) NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit]NOT NULL DEFAULT 0,
    [CreatedBy] [int] NULL,
    [CreatedOn] [datetime2](7) NULL,
    [UpdatedBy] [int] NULL,
    [UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[FeesCategory]  WITH CHECK ADD  CONSTRAINT [FK_FeesCategory_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

--  Add Column FeesCategoryId in Fees

ALTER TABLE [dbo].[Fees] ADD [FeesCategoryId] [int] NULL;

ALTER TABLE [dbo].[Fees] WITH CHECK ADD CONSTRAINT [FK_Fees_FeesCategory_FeesCategoryId] FOREIGN KEY([FeesCategoryId])
REFERENCES [dbo].[FeesCategory] ([Id]);