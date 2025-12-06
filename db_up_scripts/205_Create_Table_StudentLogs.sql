SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON


-- StudentLogs Table

CREATE TABLE [dbo].[StudentLogs](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[UserId] [int] NOT NULL,
	[StudentAcademicYearMappingId] [int] NOT NULL,
	[Note] [nvarchar](max) NULL,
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


ALTER TABLE [dbo].[StudentLogs] WITH CHECK ADD CONSTRAINT [FK_StudentLogs_User_UserId] FOREIGN KEY([UserId])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[StudentLogs] WITH CHECK ADD CONSTRAINT [FK_StudentLogs_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);

ALTER TABLE [dbo].[StudentLogs]  WITH CHECK ADD CONSTRAINT [FK_StudentLogs_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[StudentLogs]  WITH CHECK ADD CONSTRAINT [FK_StudentLogs_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);

