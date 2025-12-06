SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Alter Table CourseStudentEnrollment - Add Column EndDate
ALTER TABLE [dbo].[CourseStudentEnrollment] 
ADD [EndDate] [date] NULL;
