SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column TotalDays and PresentDays in StudentAcademicYearMapping


ALTER TABLE [dbo].[StudentAcademicYearMapping]
ADD TotalDays int NULL,PresentDays int NULL;