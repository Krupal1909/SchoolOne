SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column Priority in CourseTopic
ALTER TABLE [dbo].[CourseTopic]
ADD Priority [int] NULL;

-- Add Column Priority in CourseSubtopic
ALTER TABLE [dbo].[CourseSubtopic]
ADD Priority [int] NULL;