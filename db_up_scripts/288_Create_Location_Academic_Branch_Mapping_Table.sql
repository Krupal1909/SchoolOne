SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- CourseTopic Table

CREATE TABLE [dbo].[LocationAcademicBranchMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[LocationId] [int] NULL,
	[AcademicBranchId] [int] NULL,
	[AcademicYearId] [int] NOT NULL,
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

ALTER TABLE [dbo].[LocationAcademicBranchMapping]  WITH CHECK ADD  CONSTRAINT [FK_LocationAcademicBranchMapping_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id])

ALTER TABLE [dbo].[LocationAcademicBranchMapping] WITH CHECK ADD CONSTRAINT [FK_LocationAcademicBranchMapping_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[LocationAcademicBranchMapping]  WITH CHECK ADD  CONSTRAINT [FK_LocationAcademicBranchMapping_Location_AcademicBranchId] FOREIGN KEY([AcademicBranchId])
REFERENCES [dbo].[AcademicBranch] ([Id])

ALTER TABLE [dbo].[LocationAcademicBranchMapping]  WITH CHECK ADD CONSTRAINT [FK_LocationAcademicBranchMapping_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[LocationAcademicBranchMapping]  WITH CHECK ADD CONSTRAINT [FK_LocationAcademicBranchMapping_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[LocationAcademicBranchMapping]  WITH CHECK ADD CONSTRAINT [FK_LocationAcademicBranchMapping_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
