SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

-- Add Column Address, Retirement and JobTitle in Faculty
ALTER TABLE [dbo].[Faculty] 
ADD [Address] [nvarchar](max) NULL,
[RetirementDate] [date] NULL,
[JobTitle] [nvarchar](max) NULL;

	
