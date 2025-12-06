SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[ComplaintReply](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ComplaintId] [int] NULL,
	[Status] [int] NULL,
	[Description] [nvarchar](max) NULL,
	[Technician] [nvarchar](max) NULL,
	[Attachment] [nvarchar](max) NULL,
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

ALTER TABLE [dbo].[ComplaintReply]  WITH CHECK ADD CONSTRAINT [FK_ComplaintReply_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[ComplaintReply]  WITH CHECK ADD CONSTRAINT [FK_ComplaintReply_Complaint_ComplaintId] FOREIGN KEY([ComplaintId])
REFERENCES [dbo].[Complaint] ([Id]);

ALTER TABLE [dbo].[ComplaintReply]  WITH CHECK ADD CONSTRAINT [FK_ComplaintReply_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[ComplaintReply]  WITH CHECK ADD CONSTRAINT [FK_ComplaintReply_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


---- Complaint Table Add Column

ALTER TABLE [dbo].[Complaint] ADD [Status] [int] NULL;
