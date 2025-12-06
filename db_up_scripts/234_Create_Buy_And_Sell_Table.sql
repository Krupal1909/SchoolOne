SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[BuyAndSell](
	[Id] [int] IDENTITY(1,1) NOT NULL,
    [Attachment1] [nvarchar](max) NULL,
    [Attachment2] [nvarchar](max) NULL,
    [Attachment3] [nvarchar](max) NULL,
    [Attachment4] [nvarchar](max) NULL,
    [Title] [nvarchar](300) NOT NULL,
	[City] [nvarchar](300) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[ExpectedPrice] [DECIMAL](10,2) NOT NULL,
	[BuyAndSellCategoryId] [int] NOT NULL,
	[BuyAndSellSubCategoryId] [int] NOT NULL,
	[BranchId] [int] NULL,
	[AcademicYearId] [int] NULL,
	[PurchaseYear] [int] NULL,
	[Condition] [int] NOT NULL,
	[UserId] [int] NOT NULL,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
	[IsDeleted] [bit] NOT NULL default 0,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[BuyAndSell] WITH CHECK ADD CONSTRAINT [FK_BuyAndSell_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[BuyAndSell] WITH CHECK ADD CONSTRAINT [FK_BuyAndSell_BuyAndSellCategory_BuyAndSellCategoryId] FOREIGN KEY([BuyAndSellCategoryId])
REFERENCES [dbo].[BuyAndSellCategory] ([Id]);

ALTER TABLE [dbo].[BuyAndSell] WITH CHECK ADD CONSTRAINT [FK_BuyAndSell_BuyAndSellSubCategory_BuyAndSellSubCategoryId] FOREIGN KEY([BuyAndSellSubCategoryId])
REFERENCES [dbo].[BuyAndSellSubCategory] ([Id]);

ALTER TABLE [dbo].[BuyAndSell]  WITH CHECK ADD CONSTRAINT [FK_BuyAndSell_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[BuyAndSell]  WITH CHECK ADD CONSTRAINT [FK_BuyAndSell_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[BuyAndSell]  WITH CHECK ADD CONSTRAINT [FK_BuyAndSell_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[BuyAndSell]  WITH CHECK ADD CONSTRAINT [FK_BuyAndSell_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
