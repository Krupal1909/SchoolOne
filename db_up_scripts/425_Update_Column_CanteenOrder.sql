SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Update Column Type in CanteenOrder

ALTER TABLE [dbo].[CanteenOrder] ALTER COLUMN [StudentAcademicYearMappingId] [int] NULL;

