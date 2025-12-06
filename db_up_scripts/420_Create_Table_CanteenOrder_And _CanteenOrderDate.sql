SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CanteenOrder Table


CREATE TABLE [dbo].[CanteenOrder](
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [MenuId] [int] NOT NULL,
    [UserId] [int] NOT NULL,
    [Amount] [int] NOT NULL,
    [Status] [int] NOT NULL default 1,
    [StudentAcademicYearMappingId] [int] NOT NULL,
    [BranchId] [int] NOT NULL,
    [CreatedBy] [int] NULL,
    [CreatedOn] [datetime2](7) NULL,
    [UpdatedBy] [int] NULL,
    [UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
    [Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[CanteenOrder]  WITH CHECK ADD CONSTRAINT [FK_CanteenOrder_CanteenMenu_MenuId] FOREIGN KEY([MenuId])
REFERENCES [dbo].[CanteenMenu] ([Id]);

ALTER TABLE [dbo].[CanteenOrder] WITH CHECK ADD CONSTRAINT [FK_CanteenOrder_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[CanteenOrder] WITH CHECK ADD CONSTRAINT [FK_CanteenOrder_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);

ALTER TABLE [dbo].[CanteenOrder]  WITH CHECK ADD  CONSTRAINT [FK_CanteenOrder_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id])

ALTER TABLE [dbo].[CanteenOrder]  WITH CHECK ADD CONSTRAINT [FK_CanteenOrder_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[CanteenOrder]  WITH CHECK ADD CONSTRAINT [FK_CanteenOrder_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

-- CanteenOrderDate Table

CREATE TABLE [dbo].[CanteenOrderDate](
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [CanteenOrderId] [int] NOT NULL,
    [OrderDate] [date] NOT NULL,
    [Status] [int] NOT NULL default 1,
PRIMARY KEY CLUSTERED
(
    [Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[CanteenOrderDate]  WITH CHECK ADD CONSTRAINT [FK_CanteenOrderDate_CanteenOrder_CanteenOrderId] FOREIGN KEY([CanteenOrderId])
REFERENCES [dbo].[CanteenOrder] ([Id]);