SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[NewEvent](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[Title] [nvarchar](max) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Days] [int] NULL,
	[Attachment] [nvarchar](max) NULL,
	[BillType] [int] NULL,
	[TaxAmountType] [int] NULL,
	[GstTypeId] [int] NULL,
	[TaxValueId] [int] NULL,
	[StartDate] [date] NULL,
	[EndDate] [date] NULL,
	[BranchId] [int] NULL,
	[IsDeleted] [bit] NOT NULL default 0,
	[CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED
(
	[Id] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[NewEvent]  WITH CHECK ADD CONSTRAINT [FK_NewEvent_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[NewEvent]  WITH CHECK ADD CONSTRAINT [FK_NewEvent_GstType_GstTypeId] FOREIGN KEY([GstTypeId])
REFERENCES [dbo].[GstType] ([Id]);

ALTER TABLE [dbo].[NewEvent]  WITH CHECK ADD CONSTRAINT [FK_NewEvent_TaxValue_TaxValueId] FOREIGN KEY([TaxValueId])
REFERENCES [dbo].[TaxValue] ([Id]);

ALTER TABLE [dbo].[NewEvent]  WITH CHECK ADD CONSTRAINT [FK_NewEvent_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[NewEvent]  WITH CHECK ADD CONSTRAINT [FK_NewEvent_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

