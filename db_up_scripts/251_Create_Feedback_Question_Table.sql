SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Feedback Tablw

EXEC sp_rename 'dbo.Feedback.LastDate', 'StartDate', 'COLUMN';


-- FeedbackQuestion Table

CREATE TABLE [dbo].[FeedbackQuestion](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeedbackId] [int] NULL,
	[Question] [nvarchar](max) NOT NULL,
	[Attachment] [nvarchar](max) NULL,
	[NoOfOption] [nvarchar](max) NULL,
	[AcademicYearId] [int] NULL,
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

ALTER TABLE [dbo].[FeedbackQuestion]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestion_Feedback_FeedbackId] FOREIGN KEY([FeedbackId])
REFERENCES [dbo].[Feedback] ([Id]);

ALTER TABLE [dbo].[FeedbackQuestion]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestion_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[FeedbackQuestion]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestion_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[FeedbackQuestion]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestion_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[FeedbackQuestion]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestion_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

-- Feedback Question Options

CREATE TABLE [dbo].[FeedbackQuestionOption](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeedbackQuestionId] [int] NULL,
	[OptionName] [nvarchar](max) NOT NULL,
	[AcademicYearId] [int] NULL,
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

ALTER TABLE [dbo].[FeedbackQuestionOption]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestionOption_FeedbackQuestion_FeedbackQuestionId] FOREIGN KEY([FeedbackQuestionId])
REFERENCES [dbo].[FeedbackQuestion] ([Id]);

ALTER TABLE [dbo].[FeedbackQuestionOption]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestionOption_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[FeedbackQuestionOption]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestionOption_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[FeedbackQuestionOption]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestionOption_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[FeedbackQuestionOption]  WITH CHECK ADD CONSTRAINT [FK_FeedbackQuestionOption_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);


-- FeedbackAnswer


CREATE TABLE [dbo].[FeedbackAnswer](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[FeedbackQuestionId] [int] NULL,
	[FeedbackQuestionOptionId] [int] NULL,
	[UserId] [int] NULL,
	[Answer] [nvarchar](max) NOT NULL,
	[AcademicYearId] [int] NULL,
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

ALTER TABLE [dbo].[FeedbackAnswer]  WITH CHECK ADD CONSTRAINT [FK_FeedbackAnswer_FeedbackQuestionOption_FeedbackQuestionOptionId] FOREIGN KEY([FeedbackQuestionOptionId])
REFERENCES [dbo].[FeedbackQuestionOption] ([Id]);

ALTER TABLE [dbo].[FeedbackAnswer]  WITH CHECK ADD CONSTRAINT [FK_FeedbackAnswer_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[FeedbackAnswer]  WITH CHECK ADD CONSTRAINT [FK_FeedbackAnswer_FeedbackQuestion_FeedbackQuestionId] FOREIGN KEY([FeedbackQuestionId])
REFERENCES [dbo].[FeedbackQuestion] ([Id]);

ALTER TABLE [dbo].[FeedbackAnswer]  WITH CHECK ADD CONSTRAINT [FK_FeedbackAnswer_Branch_BranchId] FOREIGN KEY([BranchId])
REFERENCES [dbo].[Branch] ([Id]);

ALTER TABLE [dbo].[FeedbackAnswer]  WITH CHECK ADD CONSTRAINT [FK_FeedbackAnswer_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[FeedbackAnswer]  WITH CHECK ADD CONSTRAINT [FK_FeedbackAnswer_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[FeedbackAnswer]  WITH CHECK ADD CONSTRAINT [FK_FeedbackAnswer_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
