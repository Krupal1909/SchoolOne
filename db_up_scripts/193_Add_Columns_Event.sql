SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Table Event - Add Column IsApproved, IsCompleted, DocumentJson2, PublishDate, AcademicYearId, ClassRoomId 
ALTER TABLE [dbo].[Event] ADD [DocumentJson] [nvarchar](max) NULL,
    [DocumentJson2] [nvarchar](max) NULL,
    [IsApproved] [bit] NOT NULL DEFAULT 0,
    [IsCompleted] [bit] NOT NULL DEFAULT 0,
    [PublishDate] [date] NULL,
    [Status] [int] NOT NULL DEFAULT 1,
    [AcademicYearId] [int] NULL,
    [ClassRoomId] [int] NULL, CONSTRAINT CHECK_Event_Status CHECK (Status IN (1,2,3));

ALTER TABLE [dbo].[Event] WITH CHECK ADD CONSTRAINT [FK_Event_AcademicYear_AcademicYearId] FOREIGN KEY([AcademicYearId])
REFERENCES [dbo].[AcademicYear] ([Id]);

ALTER TABLE [dbo].[Event] WITH CHECK ADD CONSTRAINT [FK_Event_ClassRoom_ClassRoomId] FOREIGN KEY([ClassRoomId])
REFERENCES [dbo].[ClassRoom] ([Id]);



