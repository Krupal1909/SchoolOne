SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column IsActive, IsDeleted in StudentAcademicYearMapping

ALTER TABLE [dbo].[StudentAcademicYearMapping]
ADD IsActive bit NOT NUll DEFAULT(1),
IsDeleted bit NOT NUll DEFAULT(0);

