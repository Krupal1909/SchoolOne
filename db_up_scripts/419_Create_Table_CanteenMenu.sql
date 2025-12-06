SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CanteenMenu Table


CREATE TABLE [dbo].[CanteenMenu](
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [Name] [nvarchar](255) NOT NULL,
    [Details] [nvarchar](255) NULL,
    [Rate] [int] NOT NULL,
    [StartDate] [datetime2](7) NULL,
    [EndDate] [datetime2](7) NULL,
    [BranchId] [int] NULL,
    [AcademicYearId] [int] NULL,
    [IsDeleted] [bit]NOT NULL DEFAULT 0,
    [IsPublished] [bit]NOT NULL DEFAULT 0,
    [CreatedBy] [int] NULL,
    [CreatedOn] [datetime2](7) NULL,
    [UpdatedBy] [int] NULL,
    [UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
    [Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[CanteenMenu]  WITH CHECK ADD CONSTRAINT [FK_CanteenMenu_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[CanteenMenu]  WITH CHECK ADD CONSTRAINT [FK_CanteenMenu_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[CanteenMenu] WITH CHECK ADD CONSTRAINT [FK_CanteenMenu_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[CanteenMenu]  WITH CHECK ADD  CONSTRAINT [FK_CanteenMenu_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])