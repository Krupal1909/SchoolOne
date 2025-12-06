ALTER TABLE
	[dbo].[FeesReceipt]
ADD
	[LateFeesCharge] [decimal](18, 2) NOT NULL DEFAULT 0;



ALTER TABLE
	[dbo].[FeesStudentMapping]
ADD
	[LateFeesCharge] [decimal](18, 2) NOT NULL DEFAULT 0;