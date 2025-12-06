ALTER TABLE
	[dbo].[FeesTransaction]
ADD
	[LateFeesCharge] [decimal](18, 2) NOT NULL DEFAULT 0;