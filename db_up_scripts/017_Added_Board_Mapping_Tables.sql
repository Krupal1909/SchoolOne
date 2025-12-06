/****** Object:  Table [dbo].[ExamBoardMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[ExamBoardMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[ExamId] [int] NULL,
	[BoardId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[ExamBoardMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamBoardMapping_Exam_ExamId] FOREIGN KEY([ExamId])
REFERENCES [dbo].[Exam] ([Id])

ALTER TABLE [dbo].[ExamBoardMapping]  WITH CHECK ADD  CONSTRAINT [FK_ExamBoardMapping_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id])



/****** Object:  Table [dbo].[AssignmentBoardMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AssignmentBoardMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AssignmentId] [int] NULL,
	[BoardId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[AssignmentBoardMapping]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentBoardMapping_Assignment_AssignmentId] FOREIGN KEY([AssignmentId])
REFERENCES [dbo].[Assignment] ([Id])

ALTER TABLE [dbo].[AssignmentBoardMapping]  WITH CHECK ADD  CONSTRAINT [FK_AssignmentBoardMapping_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id])



/****** Object:  Table [dbo].[AttendanceBoardMapping]    Script Date: 1/25/2021 2:17:16 PM ******/
SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

CREATE TABLE [dbo].[AttendanceBoardMapping](
	[Id] [int] IDENTITY(1,1) NOT NULL,
	[AttendanceId] [int] NULL,
	[BoardId] [int] NULL
PRIMARY KEY CLUSTERED 
(
	[Id] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]

ALTER TABLE [dbo].[AttendanceBoardMapping]  WITH CHECK ADD  CONSTRAINT [FK_AttendanceBoardMapping_Attendance_AttendanceId] FOREIGN KEY([AttendanceId])
REFERENCES [dbo].[Attendance] ([Id])

ALTER TABLE [dbo].[AttendanceBoardMapping]  WITH CHECK ADD  CONSTRAINT [FK_AttendanceBoardMapping_Board_BoardId] FOREIGN KEY([BoardId])
REFERENCES [dbo].[Board] ([Id])



IF (OBJECT_ID('dbo.FK_Exam_Board_BoardId', 'F') IS NOT NULL)
BEGIN
    ALTER TABLE dbo.Exam DROP CONSTRAINT FK_Exam_Board_BoardId
END

IF (OBJECT_ID('dbo.FK_Assignment_Board_BoardId', 'F') IS NOT NULL)
BEGIN
    ALTER TABLE dbo.Assignment DROP CONSTRAINT FK_Assignment_Board_BoardId
END

IF (OBJECT_ID('dbo.FK_Attendance_Board_BoardId', 'F') IS NOT NULL)
BEGIN
    ALTER TABLE dbo.Attendance DROP CONSTRAINT FK_Attendance_Board_BoardId
END

ALTER TABLE Exam DROP COLUMN IF EXISTS BoardId
ALTER TABLE Assignment DROP COLUMN IF EXISTS BoardId
ALTER TABLE Attendance DROP COLUMN IF EXISTS BoardId