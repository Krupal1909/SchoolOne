SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Update Column Type in HealthAndMedical
ALTER TABLE [dbo].[HealthAndMedical] ALTER COLUMN [TreatmentDate]  [date] NULL;
