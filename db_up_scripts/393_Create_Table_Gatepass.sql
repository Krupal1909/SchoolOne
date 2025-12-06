SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- GatePass Table

CREATE TABLE [dbo].[GatePass](
    [Id] [int] IDENTITY(1,1) NOT NULL,
    [LocationId] [int] NULL,
    [BoardId] [int] NULL,
    [ClassId] [int] NULL,
    [SectionId] [int] NULL,
    [StudentAcademicYearMappingId] [int] NOT NULL,
    [Remarks] [nvarchar](max) NOT NULL,
    [GatePassDate] [date] NOT NULL,
    [CreatedBy] [int] NULL,
	[CreatedOn] [datetime2](7) NULL,
	[UpdatedBy] [int] NULL,
	[UpdatedOn] [datetime2](7) NULL,
    [IsDeleted] [bit] NOT NULL DEFAULT 0,
    [InTime] [datetime2](7) NULL,
    [OutTime] [datetime2](7) NULL,
    [InCode] [nvarchar](max) NULL,
    [OutCode] [nvarchar](max) NULL,  
      
PRIMARY KEY CLUSTERED
(
    [Id] DESC
) WITH (
    PAD_INDEX = OFF, 
    STATISTICS_NORECOMPUTE = OFF, 
    IGNORE_DUP_KEY = OFF, 
    ALLOW_ROW_LOCKS = ON, 
    ALLOW_PAGE_LOCKS = ON, 
    OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF
) ON [PRIMARY]
) ON [PRIMARY]

-- Foreign key constraints

ALTER TABLE [dbo].[GatePass] WITH CHECK ADD CONSTRAINT [FK_GatePass_Location_LocationId] FOREIGN KEY([LocationId])
REFERENCES [dbo].[Location] ([Id]);

ALTER TABLE [dbo].[GatePass] WITH CHECK ADD CONSTRAINT [FK_GatePass_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id]);

ALTER TABLE [dbo].[GatePass] WITH CHECK ADD CONSTRAINT [FK_GatePass_Class_ClassId] FOREIGN KEY([ClassId])
REFERENCES [dbo].[Class] ([Id]);

ALTER TABLE [dbo].[GatePass] WITH CHECK ADD CONSTRAINT [FK_GatePass_Section_SectionId] FOREIGN KEY([SectionId])
REFERENCES [dbo].[Section] ([Id]);

ALTER TABLE [dbo].[GatePass] WITH CHECK ADD CONSTRAINT [FK_GatePass_StudentAcademicYearMapping_StudentAcademicYearMappingId] FOREIGN KEY([StudentAcademicYearMappingId])
REFERENCES [dbo].[StudentAcademicYearMapping] ([Id]);

ALTER TABLE [dbo].[GatePass] WITH CHECK ADD CONSTRAINT [FK_GatePass_User_CreatedBy] FOREIGN KEY([CreatedBy])
REFERENCES [dbo].[User] ([Id]);

ALTER TABLE [dbo].[GatePass] WITH CHECK ADD CONSTRAINT [FK_GatePass_User_UpdatedBy] FOREIGN KEY([UpdatedBy])
REFERENCES [dbo].[User] ([Id]);
