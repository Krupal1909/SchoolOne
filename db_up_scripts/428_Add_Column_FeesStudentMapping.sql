SET ANSI_NULLS ON

SET QUOTED_IDENTIFIER ON

ALTER TABLE [dbo].[FeesStudentMapping]
ADD [AdditionalDiscountAmount] [decimal](18, 2) NULL,
[Remarks] [nvarchar](max) NULL;
